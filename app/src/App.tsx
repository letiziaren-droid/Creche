import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import { HashRouter, Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import {
  Archive, ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronUp,
  FileText, Leaf, LockKeyhole, LogIn, LogOut, Palette, Plus, Search, Settings2, SlidersHorizontal,
  Upload, X, RotateCcw,
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { fetchAdminFiles, fetchAdminItems, fetchCategories, fetchFiles, fetchPublicFiles, fetchPublicItems, fetchThemes, getFileUrl } from './lib/repository';
import { DEFAULT_THEMES, categoryName, localized } from './types';
import type { Category, ContentFile, ContentItem, Language, Space, ThemeSettings } from './types';

const UI_COPY: Record<Language, Record<string, string>> = {
  zh: { navMorrowind: '晨风', navUniversity: '大学', studio: '视觉编辑', admin: '管理后台', homeKicker: '我的小小收藏世界', heroLine1: '收藏万物。', heroLine2: '连接想法。', heroDescription: '一个关于自然、游戏、历史与研究的个人档案。', searchPlaceholder: '搜索整个档案……', results: '条结果', recently: '最近收藏', fresh: '新近加入', records: '条档案', explore: '探索收藏', searchCollection: '搜索当前收藏', allCollections: '全部分类', collectedRecords: '已收藏档案', backArchive: '返回档案馆', backCollection: '返回所属空间', attachments: '附件', openSource: '打开来源', footer: '一个持续生长的私人数字收藏空间', noRecords: '这里还没有资料。你可以从管理后台添加第一条记录。', livingLeading: '晨风的', livingTrailing: '活体世界', studyLeading: '我的', studyTrailing: '学习空间', items: '个条目', fieldNote: '自然观察', readingFile: '阅读档案', detailMissing: '正在加载，或这条记录属于私人档案。', openLegacy: '打开旧附件', signIn: '登录', welcome: '欢迎回来。', signInDescription: '登录以管理你的个人档案。' },
  en: { navMorrowind: 'Morrowind', navUniversity: 'University', studio: 'Studio', admin: 'Admin', homeKicker: 'A LITTLE WORLD OF MY OWN', heroLine1: 'Collect things.', heroLine2: 'Connect ideas.', heroDescription: 'A personal archive of nature, games, history and research.', searchPlaceholder: 'Search the archive…', results: 'RESULTS', recently: 'Recently added', fresh: 'FRESHLY COLLECTED', records: 'RECORDS', explore: 'Explore collection', searchCollection: 'Search this collection', allCollections: 'All collections', collectedRecords: 'COLLECTED RECORDS', backArchive: 'Back to archive', backCollection: 'Back to collection', attachments: 'Attachments', openSource: 'Open source', footer: 'A living personal digital archive', noRecords: 'No records in this collection yet. Add the first item from Admin.', livingLeading: 'The living', livingTrailing: 'world.', studyLeading: 'The study', studyTrailing: 'room.', items: 'ITEMS', fieldNote: 'FIELD NOTE', readingFile: 'READING FILE', detailMissing: 'Loading record, or this record is private.', openLegacy: 'Open existing attachment', signIn: 'Sign in', welcome: 'Welcome back.', signInDescription: 'Sign in to manage your personal archive.' },
  it: { navMorrowind: 'Morrowind', navUniversity: 'Università', studio: 'Editor', admin: 'Gestione', homeKicker: 'IL MIO PICCOLO MONDO', heroLine1: 'Raccogli cose.', heroLine2: 'Collega idee.', heroDescription: 'Un archivio personale di natura, giochi, storia e ricerca.', searchPlaceholder: 'Cerca nell’archivio…', results: 'RISULTATI', recently: 'Aggiunti di recente', fresh: 'APPENA ARCHIVIATI', records: 'VOCI', explore: 'Esplora la raccolta', searchCollection: 'Cerca in questa raccolta', allCollections: 'Tutte le categorie', collectedRecords: 'ELEMENTI ARCHIVIATI', backArchive: 'Torna all’archivio', backCollection: 'Torna alla raccolta', attachments: 'Allegati', openSource: 'Apri la fonte', footer: 'Un archivio digitale personale in continua crescita', noRecords: 'Non ci sono ancora contenuti. Aggiungi la prima voce da Gestione.', livingLeading: 'Il mondo', livingTrailing: 'vivente.', studyLeading: 'Lo spazio', studyTrailing: 'di studio.', items: 'ELEMENTI', fieldNote: 'SCHEDA NATURALISTICA', readingFile: 'SCHEDA DI LETTURA', detailMissing: 'Caricamento in corso oppure voce privata.', openLegacy: 'Apri allegato esistente', signIn: 'Accedi', welcome: 'Bentornata.', signInDescription: 'Accedi per gestire il tuo archivio personale.' },
};
const ui = (language: Language, key: string) => UI_COPY[language][key] || UI_COPY.en[key] || key;

const SPACE_LABELS: Record<string, Record<Language, { title: string; subtitle: string; description: string }>> = {
  morrowind: {
    zh: { title: '晨风档案馆', subtitle: '活体世界档案', description: '记录瓦登费尔的植物、动物、神话、地点与遗物。' },
    en: { title: 'Morrowind Archive', subtitle: 'THE LIVING WORLD', description: 'A field archive of flora, fauna, mythology, places and artifacts from Vvardenfell.' },
    it: { title: 'Archivio di Morrowind', subtitle: 'IL MONDO VIVENTE', description: 'Un archivio di flora, fauna, mitologia, luoghi e manufatti di Vvardenfell.' },
  },
  university: {
    zh: { title: '大学学习档案馆', subtitle: '学习与研究空间', description: '整理课程、参考文献、阅读笔记、研究项目和学术成果。' },
    en: { title: 'University Archive', subtitle: 'THE STUDY ROOM', description: 'A personal academic library for courses, bibliography, reading notes and research.' },
    it: { title: 'Archivio universitario', subtitle: 'LO SPAZIO DI STUDIO', description: 'Una biblioteca personale per corsi, bibliografia, appunti e progetti di ricerca.' },
  },
};

async function buildCoverMap(): Promise<Record<string, string>> {
  try {
    const files = await fetchPublicFiles();
    const covers: Record<string, string> = {};
    for (const file of files) {
      if (!file.mime_type?.startsWith('image/') || covers[file.content_id]) continue;
      try { covers[file.content_id] = await getFileUrl(file); } catch { /* a missing image should not block archive browsing */ }
    }
    return covers;
  } catch {
    return {};
  }
}

const THEME_PRESETS: Record<string, Partial<ThemeSettings>> = {
  botanical: { background: '#E9EEE5', surface: '#FFFFFF', accent: '#557D59', accentSoft: '#DDE9D9', text: '#2E4436', muted: '#718373' },
  lavender: { background: '#F0EDF5', surface: '#FFFFFF', accent: '#806C9D', accentSoft: '#E7DFF0', text: '#3F354C', muted: '#81778E' },
  sunshine: { background: '#F7F1E4', surface: '#FFFFFF', accent: '#B18445', accentSoft: '#F3E5C8', text: '#51422F', muted: '#887963' },
  ocean: { background: '#EAF1F4', surface: '#FFFFFF', accent: '#56849A', accentSoft: '#DCEAF0', text: '#2F4650', muted: '#71868E' },
  candy: { background: '#F5EDF0', surface: '#FFFFFF', accent: '#B86F88', accentSoft: '#F0DDE4', text: '#523B45', muted: '#8C7580' },
};

type ThemeScope = 'global' | 'morrowind' | 'university';
type SiteConfig = ThemeSettings & { homeModules?: string[] };
type ThemeMap = Record<ThemeScope, SiteConfig>;

function themeStyle(theme: ThemeSettings): CSSProperties {
  return {
    '--page-bg': theme.background,
    '--surface': theme.surface,
    '--accent': theme.accent,
    '--accent-soft': theme.accentSoft,
    '--ink': theme.text,
    '--muted': theme.muted,
    '--glass-alpha': theme.glassOpacity / 100,
    '--glass-blur': `${theme.blur}px`,
    '--card-radius': `${theme.radius}px`,
  } as CSSProperties & Record<`--${string}`, string | number>;
}

function useThemes() {
  const [themes, setThemes] = useState<ThemeMap>({
    global: { ...DEFAULT_THEMES.global, homeModules: ['morrowind', 'university', 'recent'] },
    morrowind: { ...DEFAULT_THEMES.morrowind },
    university: { ...DEFAULT_THEMES.university },
  });
  useEffect(() => {
    let alive = true;
    fetchThemes().then((rows) => {
      if (!alive) return;
      setThemes((current) => {
        const next = { ...current };
        rows.forEach((row) => {
          if (row.scope in next && row.settings_json) {
            next[row.scope as ThemeScope] = { ...next[row.scope as ThemeScope], ...row.settings_json };
          }
        });
        return next;
      });
    }).catch(() => {
      // Default themes keep the public site usable while setup is being completed.
    });
    return () => { alive = false; };
  }, []);
  return { themes, setThemes };
}

function Header({ language, setLanguage }: { language: Language; setLanguage: (language: Language) => void }) {
  return <header className="site-header">
    <Link className="brand" to="/">CRECHE<span>.</span></Link>
    <nav className="main-nav">
      <NavLink to="/morrowind">{ui(language, 'navMorrowind')}</NavLink>
      <NavLink to="/university">{ui(language, 'navUniversity')}</NavLink>
      <NavLink to="/studio" className="studio-link"><SlidersHorizontal size={15}/> {ui(language, 'studio')}</NavLink>
      <NavLink to="/admin" className="admin-link">{ui(language, 'admin')}</NavLink>
      <div className="language-switcher" aria-label="Language">
        {(['zh', 'en', 'it'] as Language[]).map((lang) => <button key={lang} className={language === lang ? 'active' : ''} onClick={() => setLanguage(lang)}>{lang.toUpperCase()}</button>)}
      </div>
    </nav>
  </header>;
}

function Footer({ language }: { language: Language }) {
  return <footer className="site-footer"><span>CRECHE — {ui(language, 'footer')}</span><span>COLLECT THINGS · CONNECT IDEAS</span></footer>;
}

function HomePage({ theme, language }: { theme: SiteConfig; language: Language }) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    fetchPublicItems().then((records) => { setItems(records); return buildCoverMap(); }).then(setCovers).catch((err: Error) => setError(err.message));
  }, []);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items.filter((item) => [localized(item, 'title', language), localized(item, 'summary', language), localized(item, 'body', language), item.date, ...(item.keywords_zh || []), ...(item.keywords_en || []), ...(item.keywords_it || [])].join(' ').toLowerCase().includes(q));
  }, [items, query, language]);
  const modules = theme.homeModules || ['morrowind', 'university', 'recent'];
  return <main className="page-wrap home-page">
    <section className="home-hero">
      <div className="hero-kicker"><span className="kicker-dot"/> {ui(language, 'homeKicker')}</div>
      <h1>{ui(language, 'heroLine1')}<br/><em>{ui(language, 'heroLine2')}</em></h1>
      <p>{ui(language, 'heroDescription')}</p>
      <div className="hero-search"><Search size={19}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={ui(language, 'searchPlaceholder')}/><span>↵</span></div>
      {query.trim() && <div className="search-popover">
        <div className="search-popover-head">{results.length} {ui(language, 'results')} <button onClick={() => setQuery('')}><X size={15}/></button></div>
        {results.slice(0, 7).map((item) => <Link key={item.id} to={`/item/${item.id}`} className="search-result"><span>{localized(item, 'title', language) || 'Untitled'}</span><small>{item.space || 'Unsorted'}</small></Link>)}
        {!results.length && <p className="empty-note">No matching records yet.</p>}
      </div>}
      {error && <p className="inline-error">Archive connection: {error}</p>}
      <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
    </section>

    {modules.includes('morrowind') && <SpaceFeature space="morrowind" count={items.filter((x) => x.space === 'morrowind').length} language={language}/>}
    {modules.includes('university') && <SpaceFeature space="university" count={items.filter((x) => x.space === 'university').length} language={language}/>}
    {modules.includes('recent') && <section className="recent-section">
      <div className="section-heading"><div><span className="eyebrow">{ui(language, 'fresh')}</span><h2>{ui(language, 'recently')}</h2></div><span className="section-count">{items.length.toString().padStart(2, '0')} {ui(language, 'records')}</span></div>
      <div className="recent-grid">{items.slice(0, 4).map((item) => <ItemCard item={item} key={item.id} language={language} coverUrl={covers[item.id]}/>)}
        {!items.length && <div className="empty-card">Your collection will appear here as you add records.</div>}
      </div>
    </section>}
  </main>;
}

function SpaceFeature({ space, count, language }: { space: 'morrowind' | 'university'; count: number; language: Language }) {
  const config = SPACE_LABELS[space][language];
  const isGame = space === 'morrowind';
  const Icon = isGame ? Leaf : BookOpen;
  return <section className={`space-feature ${space}-feature`}>
    <div className="feature-art" aria-hidden="true">
      {isGame ? <div className="art-mushroom"><i/><b/><span/></div> : <div className="art-books"><i/><b/><span/></div>}
      <div className="art-sparkle sparkle-a">✳</div><div className="art-sparkle sparkle-b">✦</div>
    </div>
    <div className="feature-copy">
      <span className="eyebrow">{config.subtitle} · {count.toString().padStart(2, '0')} ITEMS</span>
      <h2>{config.title}</h2><p>{config.description}</p>
      <Link to={`/${space}`} className="round-link"><span>{ui(language, 'explore')}</span><ArrowRight size={17}/></Link>
      <div className="feature-icon"><Icon size={20}/></div>
    </div>
  </section>;
}

function ItemCard({ item, language, coverUrl }: { item: ContentItem; language: Language; coverUrl?: string }) {
  const isMorrowind = item.space === 'morrowind';
  return <Link to={`/item/${item.id}`} className={`item-card ${isMorrowind ? 'game-card' : 'study-card'}`}>
    <div className="item-card-art">{coverUrl ? <img src={coverUrl} alt={localized(item, 'title', language)} loading="lazy"/> : <i>{isMorrowind ? '✳' : '✧'}</i>}<span>{ui(language, isMorrowind ? 'fieldNote' : 'readingFile')}</span></div>
    <div className="item-card-copy"><span className="item-card-meta">{item.space || 'UNSORTED'} · {item.date || 'UNDATED'}</span><h3>{localized(item, 'title', language) || 'Untitled record'}</h3><p>{localized(item, 'summary', language)}</p></div>
  </Link>;
}

function SpacePage({ space, language, theme }: { space: 'morrowind' | 'university'; language: Language; theme: ThemeSettings }) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [covers, setCovers] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([fetchPublicItems(space), fetchCategories(space)]).then(async ([records, cats]) => { setItems(records); setCategories(cats); setCovers(await buildCoverMap()); }).catch((err: Error) => setError(err.message));
  }, [space]);
  const filtered = items.filter((item) => {
    const text = [localized(item, 'title', language), localized(item, 'summary', language), localized(item, 'body', language), item.date, ...(item.keywords_zh || []), ...(item.keywords_en || []), ...(item.keywords_it || [])].join(' ').toLowerCase();
    return (!category || item.category_id === category) && (!query || text.includes(query.toLowerCase()));
  });
  const config = SPACE_LABELS[space][language];
  return <main className="page-wrap archive-page" style={themeStyle(theme)} data-motion={theme.motion} data-background-style={theme.backgroundStyle}>
    <div className="archive-breadcrumb"><Link to="/">CRECHE</Link><span>/</span><span>{config.title}</span></div>
    <section className="archive-hero"><span className="eyebrow">{config.subtitle}</span><h1>{space === 'morrowind' ? <>{ui(language, 'livingLeading')}<br/><em>{ui(language, 'livingTrailing')}</em></> : <>{ui(language, 'studyLeading')}<br/><em>{ui(language, 'studyTrailing')}</em></>}</h1><p>{config.description}</p><div className="archive-stats"><strong>{items.length.toString().padStart(2, '0')}</strong><span>{ui(language, 'collectedRecords')}</span></div></section>
    <section className="archive-browser">
      <div className="browser-toolbar"><div className="browser-search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={ui(language, 'searchCollection')}/></div><span>{filtered.length} {ui(language, 'items')}</span></div>
      <div className="category-pills"><button className={!category ? 'selected' : ''} onClick={() => setCategory('')}>{ui(language, 'allCollections')}</button>{categories.map((cat) => <button key={cat.id} className={category === cat.id ? 'selected' : ''} onClick={() => setCategory(category === cat.id ? '' : cat.id)}>{categoryName(cat, language)}</button>)}</div>
      <div className={`archive-grid layout-${theme.layout}`}>{filtered.map((item) => <ItemCard item={item} language={language} key={item.id} coverUrl={covers[item.id]}/>)}{!filtered.length && <div className="empty-card">{error || ui(language, 'noRecords')}</div>}</div>
    </section>
  </main>;
}

function ItemDetailPage({ language }: { language: Language }) {
  const { id = '' } = useParams();
  const [item, setItem] = useState<ContentItem | null>(null);
  const [files, setFiles] = useState<ContentFile[]>([]);
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    async function loadRecord() {
      try {
        const { data, error: lookupError } = await supabase.from('content_items').select('*').eq('id', id).eq('status', 'published')
          .is('deleted_at', null).in('visibility', ['public', 'unlisted']).maybeSingle();
        if (lookupError) throw lookupError;
        const found = data as ContentItem | null;
        if (!alive) return;
        setItem(found);
        if (!found) return;
        const attachments = await fetchFiles(found.id);
        if (!alive) return;
        setFiles(attachments);
        const urls: Record<string, string> = {};
        for (const file of attachments) { try { urls[file.id] = await getFileUrl(file); } catch { /* inaccessible private files are intentionally omitted */ } }
        if (alive) setFileUrls(urls);
      } catch (err) {
        if (alive) setError((err as Error).message);
      }
    }
    loadRecord();
    return () => { alive = false; };
  }, [id]);
  if (!item) return <main className="page-wrap detail-page"><Link to="/" className="back-link"><ArrowLeft size={16}/> {ui(language, 'backArchive')}</Link><p>{error || ui(language, 'detailMissing')}</p></main>;
  const heading = localized(item, 'title', language) || localized(item, 'title', 'en') || 'Untitled record';
  return <main className="page-wrap detail-page">
    <Link to={item.space === 'morrowind' ? '/morrowind' : item.space === 'university' ? '/university' : '/'} className="back-link"><ArrowLeft size={16}/> {ui(language, 'backCollection')}</Link>
    <article className="detail-sheet"><span className="eyebrow">{(item.space || 'UNSORTED').toUpperCase()} · {(item.kind || 'RECORD').toUpperCase()}</span><h1>{heading}</h1>{item.date && <div className="detail-date">{item.date}</div>}{localized(item, 'summary', language) && <p className="detail-summary">{localized(item, 'summary', language)}</p>}{localized(item, 'body', language) && <div className="detail-body">{localized(item, 'body', language)}</div>}
      {item.metadata && Object.entries(item.metadata).some(([, value]) => value !== null && value !== undefined && String(value).trim()) && <dl className="metadata-display">{Object.entries(item.metadata).filter(([, value]) => value !== null && value !== undefined && String(value).trim()).map(([key,value]) => <div key={key}><dt>{key.replaceAll('_',' ')}</dt><dd>{String(value)}</dd></div>)}</dl>}
      {item.source_url && <a className="text-link" href={item.source_url} target="_blank" rel="noreferrer">{ui(language, 'openSource')} <ArrowRight size={15}/></a>}
      {item.file_url && <a className="text-link" href={item.file_url} target="_blank" rel="noreferrer">{ui(language, 'openLegacy')} <ArrowRight size={15}/></a>}
      {files.length > 0 && <section className="attachments"><h2>{ui(language, 'attachments')}</h2>{files.map((file) => <a key={file.id} href={fileUrls[file.id] || '#'} target="_blank" rel="noreferrer" className="attachment-row"><FileText size={17}/><span>{file.file_name}</span><ArrowRight size={15}/></a>)}</section>}
    </article>
  </main>;
}

function AuthGate({ children, language }: { children: ReactNode; language: Language }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');

  async function verifyAdministrator(userId: string, userEmail?: string | null) {
    const { data, error: roleError } = await supabase.from('creche_admins')
      .select('user_id').eq('user_id', userId).maybeSingle();
    if (roleError) throw roleError;
    if (!data) throw new Error('This Supabase account is not allowlisted as a CRECHE administrator. Run supabase/ADD-ADMIN.sql with your existing login email first.');
    setUser(userEmail || 'CRECHE administrator');
  }

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (sessionError) throw sessionError;
      if (data.session?.user) await verifyAdministrator(data.session.user.id, data.session.user.email);
    }).catch(async (err: Error) => {
      await supabase.auth.signOut();
      if (alive) setError(err.message);
    }).finally(() => { if (alive) setChecking(false); });
    return () => { alive = false; };
  }, []);

  async function signIn(event: FormEvent) {
    event.preventDefault(); setError(''); setChecking(true);
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError(authError.message); setChecking(false); return;
    }
    try {
      await verifyAdministrator(data.user.id, data.user.email || email);
    } catch (err) {
      await supabase.auth.signOut();
      setUser(null); setError((err as Error).message);
    } finally { setChecking(false); }
  }

  if (checking) return <main className="page-wrap admin-page"><p>Checking administrator access…</p></main>;
  if (!user) return <main className="page-wrap login-page"><div className="login-panel"><LockKeyhole size={28}/><span className="eyebrow">PRIVATE WORKSPACE</span><h1>{ui(language, 'welcome')}</h1><p>{ui(language, 'signInDescription')}</p><form onSubmit={signIn}><label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username"/></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password"/></label>{error && <p className="inline-error">{error}</p>}<button className="primary-button" type="submit"><LogIn size={16}/> {ui(language, 'signIn')}</button></form></div></main>;
  return <>{children}</>;
}

function AdminPage({ language }: { language: Language }) {
  return <AuthGate language={language}><AdminDashboard/></AuthGate>;
}

const emptyForm = {
  space: 'morrowind' as Space, kind: 'resource', category_id: '', visibility: 'private', status: 'draft', original_language: 'zh', date: '',
  title_zh: '', title_en: '', title_it: '', summary_zh: '', summary_en: '', summary_it: '', body_zh: '', body_en: '', body_it: '',
  source_url: '', pinned: false,
};

function AdminDashboard() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allFiles, setAllFiles] = useState<ContentFile[]>([]);
  const [adminFileUrls, setAdminFileUrls] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ ...emptyForm });
  const [metadata, setMetadata] = useState<Record<string, string>>({});
  const [keywords, setKeywords] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newCategory, setNewCategory] = useState({ space: 'morrowind', slug: '', name_zh: '', name_en: '', parent_id: '' });
  const [categoryMessage, setCategoryMessage] = useState('');
  const navigate = useNavigate();
  async function refresh() {
    const [records, cats, attachments] = await Promise.all([fetchAdminItems(), fetchCategories(), fetchAdminFiles()]);
    setItems(records); setCategories(cats); setAllFiles(attachments);
  }
  useEffect(() => { refresh().catch((err: Error) => setMessage(err.message)); }, []);
  useEffect(() => {
    let alive = true;
    Promise.all(allFiles.map(async (file) => {
      try { return [file.id, await getFileUrl(file)] as const; }
      catch { return [file.id, ''] as const; }
    })).then((rows) => { if (alive) setAdminFileUrls(Object.fromEntries(rows)); });
    return () => { alive = false; };
  }, [allFiles]);
  function update<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  function edit(item: ContentItem) {
    setSelectedId(item.id);
    setMetadata(Object.fromEntries(Object.entries(item.metadata || {}).map(([key, value]) => [key, String(value ?? '')])));
    setKeywords((item.keywords_zh || item.keywords_en || []).join(', '));
    setForm({
      space: item.space || 'unassigned', kind: item.kind || 'resource', category_id: item.category_id || '',
      visibility: item.visibility || 'public', status: item.status || 'published', original_language: item.original_language || 'zh', date: item.date || '',
      title_zh: item.title_zh || '', title_en: item.title_en || '', title_it: item.title_it || '',
      summary_zh: item.summary_zh || '', summary_en: item.summary_en || '', summary_it: item.summary_it || '',
      body_zh: item.body_zh || '', body_en: item.body_en || '', body_it: item.body_it || '',
      source_url: item.source_url || '', pinned: Boolean(item.pinned),
    });
    setFiles(null); setMessage('Editing existing record.');
  }
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('Saving record…');
    try {
      const previousRecord = selectedId ? items.find((item) => item.id === selectedId) : undefined;
      const existingAttachments = selectedId ? allFiles.filter((file) => file.content_id === selectedId) : [];
      const misplacedFiles = form.visibility === 'private'
        ? existingAttachments.filter((file) => file.bucket_id !== 'creche-private')
        : existingAttachments.filter((file) => file.bucket_id === 'creche-private');
      if (misplacedFiles.length) throw new Error(`Before saving this visibility change, move ${misplacedFiles.length} existing attachment(s) using the storage migration control below.`);
      if (form.visibility === 'private' && previousRecord?.file_url && /storage\/v1\/object\/public\/(creche-files|creche-public)\//i.test(previousRecord.file_url)) {
        throw new Error('This record still has a legacy public Storage URL. Migrate or remove that legacy object before making the record private.');
      }
      const payload = { ...form, space: form.space, category_id: form.category_id || null,
        visibility: form.visibility, status: form.status, original_language: form.original_language, metadata,
        keywords_zh: keywords.split(',').map((x) => x.trim()).filter(Boolean) };
      let record: ContentItem;
      if (selectedId) {
        const { data, error } = await supabase.from('content_items').update(payload).eq('id', selectedId).select().single();
        if (error) throw error; record = data as ContentItem;
      } else {
        const { data, error } = await supabase.from('content_items').insert(payload).select().single();
        if (error) throw error; record = data as ContentItem;
      }
      if (files?.length) {
        for (const file of Array.from(files)) {
          const bucket = form.visibility === 'private' ? 'creche-private' : 'creche-public';
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
          const path = `${record.id}/${crypto.randomUUID()}-${safeName}`;
          const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type || undefined });
          if (uploadError) throw uploadError;
          const { error: rowError } = await supabase.from('content_files').insert({ content_id: record.id, bucket_id: bucket, storage_path: path, file_name: file.name, mime_type: file.type, size_bytes: file.size });
          if (rowError) throw rowError;
        }
      }
      setSelectedId(record.id); setMessage('Saved.'); await refresh();
    } catch (err) { setMessage((err as Error).message); }
    finally { setBusy(false); }
  }
  async function createCategory(event: FormEvent) {
    event.preventDefault(); setCategoryMessage('Saving category…');
    const { error } = await supabase.from('categories').insert({
      space: newCategory.space, slug: newCategory.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      name_zh: newCategory.name_zh.trim(), name_en: newCategory.name_en.trim() || newCategory.name_zh.trim(),
      parent_id: newCategory.parent_id || null, sort_order: categories.length + 10, is_active: true,
    });
    if (error) setCategoryMessage(error.message);
    else { setCategoryMessage('Category created.'); setNewCategory({ space: newCategory.space, slug: '', name_zh: '', name_en: '', parent_id: '' }); await refresh(); }
  }
  async function moveToTrash(item: ContentItem) {
    if (!window.confirm(`Move “${localized(item, 'title', 'zh') || 'Untitled'}” to trash?`)) return;
    const { error } = await supabase.from('content_items').update({ deleted_at: new Date().toISOString() }).eq('id', item.id);
    if (error) setMessage(error.message); else { setMessage('Moved to trash.'); await refresh(); }
  }
  async function restoreItem(item: ContentItem) {
    const { error } = await supabase.from('content_items').update({ deleted_at: null }).eq('id', item.id);
    if (error) setMessage(error.message); else { setMessage('Record restored.'); await refresh(); }
  }
  async function deleteAttachment(file: ContentFile) {
    if (!window.confirm(`Permanently delete “${file.file_name}”?`)) return;
    const { error: storageError } = await supabase.storage.from(file.bucket_id).remove([file.storage_path]);
    if (storageError) { setMessage(storageError.message); return; }
    const { error } = await supabase.from('content_files').delete().eq('id', file.id);
    if (error) setMessage(error.message); else { setMessage('Attachment deleted.'); await refresh(); }
  }
  async function migrateAttachmentsForVisibility() {
    if (!selectedId) { setMessage('Save the record before moving its attachments.'); return; }
    const targetPrivate = form.visibility === 'private';
    const pending = allFiles.filter((file) => file.content_id === selectedId && (targetPrivate
      ? file.bucket_id !== 'creche-private'
      : file.bucket_id === 'creche-private'));
    if (!pending.length) { setMessage('No attachments need to move for the selected visibility.'); return; }
    const destination = targetPrivate ? 'creche-private' : 'creche-public';
    const exposureText = targetPrivate
      ? 'Move attachments into private storage and remove their old public objects?'
      : 'Move attachments into the public bucket? Anyone with access to the public site may retrieve these files.';
    if (!window.confirm(`${exposureText} (${pending.length} file(s))`)) return;
    setBusy(true); let migrated = 0;
    try {
      for (const file of pending) {
        const { data: blob, error: downloadError } = await supabase.storage.from(file.bucket_id).download(file.storage_path);
        if (downloadError || !blob) throw downloadError || new Error(`Could not download ${file.file_name}`);
        const safeName = file.file_name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const newPath = `${file.content_id}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from(destination).upload(newPath, blob, { upsert: false, contentType: file.mime_type || undefined });
        if (uploadError) throw uploadError;
        const { error: rowError } = await supabase.from('content_files').update({ bucket_id: destination, storage_path: newPath }).eq('id', file.id);
        if (rowError) {
          await supabase.storage.from(destination).remove([newPath]);
          throw rowError;
        }
        const { error: removeError } = await supabase.storage.from(file.bucket_id).remove([file.storage_path]);
        if (removeError) {
          const { error: rollbackError } = await supabase.from('content_files')
            .update({ bucket_id: file.bucket_id, storage_path: file.storage_path }).eq('id', file.id);
          if (rollbackError) {
            throw new Error(`The old object could not be removed (${removeError.message}) and the metadata rollback also failed (${rollbackError.message}). Keep both objects; inspect this file record before retrying.`);
          }
          const { error: cleanupError } = await supabase.storage.from(destination).remove([newPath]);
          if (cleanupError) throw new Error(`The old object remains in place. The metadata was restored, but the duplicate private/public copy could not be removed: ${cleanupError.message}`);
          throw new Error(`The transfer was rolled back because the old object could not be removed: ${removeError.message}`);
        }
        migrated += 1;
      }
      setMessage(`Moved ${migrated} attachment(s) to ${destination}. Review any legacy file_url/file_path separately.`);
      await refresh();
    } catch (err) {
      setMessage(`Moved ${migrated} of ${pending.length} attachment(s). ${(err as Error).message}`);
      await refresh();
    } finally { setBusy(false); }
  }
  async function signOut() { await supabase.auth.signOut(); navigate('/'); }
  const visibleItems = items.filter((item) => {
    if (filter === 'trash') return Boolean(item.deleted_at);
    if (item.deleted_at) return false;
    if (filter === 'all') return true;
    if (filter === 'unassigned') return !item.space || item.space === 'unassigned';
    return item.space === filter;
  });
  const categoryChoices = categories.filter((cat) => cat.space === form.space);
  return <main className="page-wrap admin-page">
    <div className="admin-topline"><div><span className="eyebrow">CRECHE STUDIO / ADMIN</span><h1>Archive manager</h1></div><div className="admin-actions"><Link to="/studio" className="secondary-button"><Palette size={16}/> Site Designer</Link><button className="quiet-button" onClick={signOut}><LogOut size={16}/> Sign out</button></div></div>
    <div className="admin-layout">
      <section className="admin-form-panel">
        <div className="panel-heading"><div><span className="eyebrow">COLLECTION RECORD</span><h2>{selectedId ? 'Edit record' : 'Add a record'}</h2></div><button className="icon-button" onClick={() => { setSelectedId(''); setForm({ ...emptyForm }); setMetadata({}); setKeywords(''); setFiles(null); setMessage('New record.'); }} title="New record"><Plus size={19}/></button></div>
        <form className="record-form" onSubmit={save}>
          <div className="form-two"><label>Space<select value={form.space} onChange={(e) => { update('space', e.target.value as Space); update('category_id', ''); setMetadata({}); }}><option value="morrowind">Morrowind</option><option value="university">University</option><option value="personal">Personal</option><option value="unassigned">Unsorted</option></select></label><label>Category<select value={form.category_id} onChange={(e) => update('category_id', e.target.value)}><option value="">No category</option>{categoryChoices.map((cat) => <option value={cat.id} key={cat.id}>{cat.name_zh} / {cat.name_en}</option>)}</select></label></div>
          <div className="form-two"><label>Original language<select value={form.original_language} onChange={(e) => update('original_language', e.target.value as Language)}><option value="zh">中文</option><option value="en">English</option><option value="it">Italiano</option></select></label><label>Date or year<input value={form.date} onChange={(e) => update('date', e.target.value)} placeholder="2026 or 2026-12-28"/></label></div>
          <label>Keywords / tags<input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="Separate tags with commas"/></label>
          <div className="form-three"><label>Record type<select value={form.kind} onChange={(e) => update('kind', e.target.value)}><option value="resource">Resource</option><option value="bibliography">Bibliography</option><option value="output">Output / Essay</option></select></label><label>Visibility<select value={form.visibility} onChange={(e) => update('visibility', e.target.value)}><option value="private">Private</option><option value="public">Public</option><option value="unlisted">Unlisted</option></select></label><label>Status<select value={form.status} onChange={(e) => update('status', e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></label></div>
          <div className="language-fieldset"><h3>Titles</h3><label>中文<input value={form.title_zh} onChange={(e) => update('title_zh', e.target.value)}/></label><label>English<input value={form.title_en} onChange={(e) => update('title_en', e.target.value)}/></label><label>Italiano<input value={form.title_it} onChange={(e) => update('title_it', e.target.value)}/></label></div>
          <div className="language-fieldset"><h3>Summary</h3><label>中文<textarea rows={2} value={form.summary_zh} onChange={(e) => update('summary_zh', e.target.value)}/></label><label>English<textarea rows={2} value={form.summary_en} onChange={(e) => update('summary_en', e.target.value)}/></label><label>Italiano<textarea rows={2} value={form.summary_it} onChange={(e) => update('summary_it', e.target.value)}/></label></div>
          <div className="language-fieldset"><h3>Notes / Body</h3><label>中文<textarea rows={4} value={form.body_zh} onChange={(e) => update('body_zh', e.target.value)}/></label><label>English<textarea rows={4} value={form.body_en} onChange={(e) => update('body_en', e.target.value)}/></label><label>Italiano<textarea rows={4} value={form.body_it} onChange={(e) => update('body_it', e.target.value)}/></label></div>
          <div className="language-fieldset metadata-fieldset"><h3>{form.space === 'morrowind' ? 'Morrowind field data' : form.space === 'university' ? 'Academic metadata' : 'Additional metadata'}</h3>{(form.space === 'morrowind' ? [['game_version','Game version'],['location','Region / location'],['entity_type','Plant / animal / artifact type'],['asset_type','Asset type'],['original_path','Original game file path']] : form.space === 'university' ? [['author','Author'],['year','Publication year'],['publication','Journal / publisher'],['doi','DOI'],['course','Related course']] : [['source','Source'],['notes','Additional notes']]).map(([key,label]) => <label key={key}>{label}<input value={metadata[key] || ''} onChange={(e) => setMetadata((current) => ({ ...current, [key]: e.target.value }))}/></label>)}</div>
          <label>Source URL<input type="url" value={form.source_url} onChange={(e) => update('source_url', e.target.value)} placeholder="https://"/></label>
          <label className="upload-zone"><Upload size={19}/> Add attachments<input type="file" multiple onChange={(e) => setFiles(e.target.files)}/><small>{files?.length ? `${files.length} file(s) selected` : 'Multiple files supported. Private records use the private bucket.'}</small></label>
          {selectedId && <div className="privacy-tools"><button type="button" className="secondary-button" onClick={migrateAttachmentsForVisibility} disabled={busy}>Move attachments to match the selected visibility</button><small>Private records use private storage. Public and unlisted records use public storage. Legacy file_url / file_path links must be reviewed separately; a public URL stays accessible until its source object is moved or removed.</small></div>}
          {form.visibility === 'private' && <p className="privacy-warning">Before saving a visibility change to Private, move existing attachments above. Legacy file_url / file_path objects are not automatically made private.</p>}
          <label className="checkbox-row"><input type="checkbox" checked={form.pinned} onChange={(e) => update('pinned', e.target.checked)}/> Pin this record</label>
          <div className="form-actions"><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Saving…' : selectedId ? 'Save changes' : 'Create record'}</button>{selectedId && <button className="secondary-button" type="button" onClick={() => { setSelectedId(''); setForm({ ...emptyForm }); setMetadata({}); setKeywords(''); }}>Cancel edit</button>}</div>
          {message && <p className="form-message">{message}</p>}
        </form>
      </section>
      <section className="admin-list-panel">
        <div className="panel-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h2>All records <small>{visibleItems.length}</small></h2></div></div>
        <div className="filter-tabs">{[['all','All'],['morrowind','Morrowind'],['university','University'],['unassigned','Unsorted'],['trash','Trash']].map(([value,label]) => <button className={filter === value ? 'selected' : ''} key={value} onClick={() => setFilter(value)}>{label}</button>)}</div>
        <div className="admin-record-list">{visibleItems.map((item) => <div className="admin-record" key={item.id}><button className="record-main" onClick={() => edit(item)}><strong>{localized(item, 'title', 'zh') || localized(item, 'title', 'en') || 'Untitled'}</strong><span>{item.space || 'Unsorted'} · {item.status || 'published'} · {item.visibility || 'public'}{item.deleted_at ? ' · in trash' : ''}</span></button>{item.deleted_at ? <button className="restore-button" onClick={() => restoreItem(item)} title="Restore record"><RotateCcw size={15}/></button> : <button className="trash-button" onClick={() => moveToTrash(item)} title="Move to trash"><X size={15}/></button>}</div>)}{!visibleItems.length && <p className="empty-note">No records in this view.</p>}</div>
        <section className="category-manager"><div className="panel-heading"><div><span className="eyebrow">TAXONOMY</span><h2>Categories</h2></div></div><form onSubmit={createCategory} className="category-form"><label>Space<select value={newCategory.space} onChange={(e) => setNewCategory({ ...newCategory, space: e.target.value, parent_id: '' })}><option value="morrowind">Morrowind</option><option value="university">University</option><option value="personal">Personal</option></select></label><label>Chinese name<input required value={newCategory.name_zh} onChange={(e) => setNewCategory({ ...newCategory, name_zh: e.target.value })}/></label><label>English name<input value={newCategory.name_en} onChange={(e) => setNewCategory({ ...newCategory, name_en: e.target.value })}/></label><label>Slug<input required value={newCategory.slug} onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })} placeholder="e.g. birds"/></label><label>Parent category<select value={newCategory.parent_id} onChange={(e) => setNewCategory({ ...newCategory, parent_id: e.target.value })}><option value="">Top-level category</option>{categories.filter((cat) => cat.space === newCategory.space).map((cat) => <option value={cat.id} key={cat.id}>{cat.name_zh}</option>)}</select></label><button className="secondary-button" type="submit">Add category</button></form>{categoryMessage && <p className="form-message">{categoryMessage}</p>}</section>
        <section className="category-manager"><div className="panel-heading"><div><span className="eyebrow">FILE CABINET</span><h2>Attachments <small>{allFiles.length}</small></h2></div></div><div className="admin-file-list">{allFiles.map((file) => { const parent = items.find((item) => item.id === file.content_id); return <div className="admin-file-row" key={file.id}><div className="admin-file-icon"><FileText size={17}/></div><div className="admin-file-name"><strong>{file.file_name}</strong><small>{parent ? (localized(parent, 'title', 'zh') || localized(parent, 'title', 'en')) : 'Orphaned / unavailable record'} · {file.bucket_id}</small></div>{adminFileUrls[file.id] && <a className="file-open" href={adminFileUrls[file.id]} target="_blank" rel="noreferrer">Open</a>}<button className="trash-button" onClick={() => deleteAttachment(file)} title="Delete attachment"><X size={15}/></button></div>; })}{!allFiles.length && <p className="empty-note">No uploaded attachments yet.</p>}</div></section>
      </section>
    </div>
  </main>;
}

function StudioPage({ themes, setThemes, language }: { themes: ThemeMap; setThemes: (themes: ThemeMap) => void; language: Language }) {
  return <AuthGate language={language}><StudioDashboard themes={themes} setThemes={setThemes}/></AuthGate>;
}

function StudioDashboard({ themes, setThemes }: { themes: ThemeMap; setThemes: (themes: ThemeMap) => void }) {
  const [scope, setScope] = useState<ThemeScope>('global');
  const [draft, setDraft] = useState<SiteConfig>(themes.global);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setDraft(themes[scope]), [scope, themes]);
  function patch<K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) { setDraft((current) => ({ ...current, [key]: value })); }
  function applyPreset(name: string) { setDraft((current) => ({ ...current, ...THEME_PRESETS[name] })); }
  async function saveSettings() {
    setBusy(true); setMessage('Saving your design…');
    try {
      const { error } = await supabase.from('site_settings').upsert({ scope, settings_json: draft, updated_at: new Date().toISOString() }, { onConflict: 'scope' });
      if (error) throw error;
      setThemes({ ...themes, [scope]: draft }); setMessage('Design saved. Your selected space now uses this theme.');
    } catch (err) { setMessage((err as Error).message); }
    finally { setBusy(false); }
  }
  async function signOut() { await supabase.auth.signOut(); window.location.hash = '#/'; }
  const modules = draft.homeModules || ['morrowind', 'university', 'recent'];
  function moveModule(index: number, direction: -1 | 1) {
    const next = [...modules]; const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]]; patch('homeModules', next);
  }
  const previewStyle = themeStyle(draft);
  return <main className="page-wrap studio-page">
    <div className="admin-topline"><div><span className="eyebrow">CRECHE STUDIO / VISUAL EDITOR</span><h1>Shape your archive.</h1><p>Change the visual identity without editing code.</p></div><div className="admin-actions"><Link to="/admin" className="secondary-button"><Archive size={16}/> Archive Manager</Link><button className="quiet-button" onClick={signOut}><LogOut size={16}/> Sign out</button></div></div>
    <div className="studio-scope-tabs">{(['global','morrowind','university'] as ThemeScope[]).map((value) => <button className={scope === value ? 'selected' : ''} key={value} onClick={() => setScope(value)}>{value === 'global' ? 'Global / Homepage' : value[0].toUpperCase() + value.slice(1)}</button>)}</div>
    <div className="studio-grid">
      <section className="studio-controls">
        <div className="panel-heading"><div><span className="eyebrow">DESIGN CONTROLS</span><h2>Appearance</h2></div><Settings2 size={20}/></div>
        <div className="designer-section"><h3>Color palettes</h3><div className="palette-options">{Object.entries(THEME_PRESETS).map(([name, colors]) => <button key={name} className="palette-choice" onClick={() => applyPreset(name)} title={name}><span style={{ background: colors.background }}/><span style={{ background: colors.accent }}/><span style={{ background: colors.accentSoft }}/></button>)}</div>
          <div className="color-inputs"><label>Background<input type="color" value={draft.background} onChange={(e) => patch('background', e.target.value)}/></label><label>Accent<input type="color" value={draft.accent} onChange={(e) => patch('accent', e.target.value)}/></label><label>Card surface<input type="color" value={draft.surface} onChange={(e) => patch('surface', e.target.value)}/></label></div>
        </div>
        <div className="designer-section"><h3>Glass effect <strong>{draft.glassOpacity}%</strong></h3><input className="range-input" type="range" min="25" max="100" value={draft.glassOpacity} onChange={(e) => patch('glassOpacity', Number(e.target.value))}/><div className="range-labels"><span>More transparent</span><span>More solid</span></div><h3>Blur <strong>{draft.blur}px</strong></h3><input className="range-input" type="range" min="0" max="32" value={draft.blur} onChange={(e) => patch('blur', Number(e.target.value))}/></div>
        <div className="designer-section"><h3>Card corners <strong>{draft.radius}px</strong></h3><input className="range-input" type="range" min="8" max="36" value={draft.radius} onChange={(e) => patch('radius', Number(e.target.value))}/></div>
        <div className="designer-section"><h3>Layout</h3><div className="segmented-options">{(['masonry','grid','editorial'] as const).map((value) => <button key={value} className={draft.layout === value ? 'selected' : ''} onClick={() => patch('layout', value)}>{value}</button>)}</div></div>
        <div className="designer-section"><h3>Motion</h3><div className="segmented-options">{(['gentle','playful','none'] as const).map((value) => <button key={value} className={draft.motion === value ? 'selected' : ''} onClick={() => patch('motion', value)}>{value}</button>)}</div></div>
        {scope === 'global' && <div className="designer-section"><h3>Homepage modules</h3>{(['morrowind','university','recent'] as const).map((module) => <label className="module-toggle" key={module}><input type="checkbox" checked={modules.includes(module)} onChange={(e) => patch('homeModules', e.target.checked ? [...modules, module] : modules.filter((x) => x !== module))}/>{module === 'recent' ? 'Recently added' : module === 'morrowind' ? 'Morrowind Archive' : 'University Archive'}</label>)}{modules.map((module, index) => <div className="module-order" key={module}><span>{module === 'recent' ? 'Recently added' : module === 'morrowind' ? 'Morrowind Archive' : 'University Archive'}</span><div><button disabled={index === 0} onClick={() => moveModule(index, -1)}><ChevronUp size={15}/></button><button disabled={index === modules.length - 1} onClick={() => moveModule(index, 1)}><ChevronDown size={15}/></button></div></div>)}</div>}
        <div className="designer-actions"><button className="primary-button" disabled={busy} onClick={saveSettings}>{busy ? 'Saving…' : 'Save design'}</button><button className="secondary-button" onClick={() => setDraft(DEFAULT_THEMES[scope])}>Reset preset</button></div>
        {message && <p className="form-message">{message}</p>}
      </section>
      <section className="studio-preview" style={previewStyle}>
        <div className="preview-label">LIVE PREVIEW · {scope.toUpperCase()}</div>
        <div className="preview-canvas"><div className="preview-top"><strong>CRECHE<span>.</span></strong><span>COLLECT THINGS · CONNECT IDEAS</span></div><div className="preview-hero"><span className="eyebrow">A LITTLE WORLD OF MY OWN</span><h2>Collect things.<br/><em>Connect ideas.</em></h2><p>A personal cabinet of curiosities.</p></div><div className="preview-cards"><div className="preview-card"><span>✳</span><strong>{scope === 'university' ? 'Research Library' : 'Morrowind Archive'}</strong><small>Flora · Fauna · Mythology</small></div><div className="preview-card"><span>✧</span><strong>{scope === 'morrowind' ? 'Field Specimens' : 'University Archive'}</strong><small>Papers · Books · Notes</small></div></div><div className="preview-bottom">{draft.layout.toUpperCase()} LAYOUT · {draft.motion.toUpperCase()} MOTION</div></div>
      </section>
    </div>
  </main>;
}

export default function App() {
  const { themes, setThemes } = useThemes();
  const [language, setLanguage] = useState<Language>(() => { try { const saved = localStorage.getItem('creche-language'); return saved === 'en' || saved === 'it' ? saved : 'zh'; } catch { return 'zh'; } });
  function changeLanguage(next: Language) { setLanguage(next); try { localStorage.setItem('creche-language', next); } catch { /* private browsing may disable storage */ } }
  return <HashRouter>
    <div className="app-shell" style={themeStyle(themes.global)} data-motion={themes.global.motion} data-background-style={themes.global.backgroundStyle}>
      <Header language={language} setLanguage={changeLanguage}/>
      <Routes>
        <Route path="/" element={<HomePage theme={themes.global} language={language}/>}/>
        <Route path="/morrowind" element={<SpacePage space="morrowind" language={language} theme={themes.morrowind}/>}/>
        <Route path="/university" element={<SpacePage space="university" language={language} theme={themes.university}/>}/>
        <Route path="/item/:id" element={<ItemDetailPage language={language}/>}/>
        <Route path="/admin" element={<AdminPage language={language}/>}/>
        <Route path="/studio" element={<StudioPage themes={themes} setThemes={setThemes} language={language}/>}/>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
      <Footer language={language}/>
    </div>
  </HashRouter>;
}
