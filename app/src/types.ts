export type Space = 'morrowind' | 'university' | 'personal' | 'unassigned';
export type Language = 'zh' | 'en' | 'it';
export type Visibility = 'public' | 'private' | 'unlisted';

export interface ContentItem {
  id: string;
  kind: 'output' | 'resource' | 'bibliography' | string;
  space?: Space;
  category_id?: string | null;
  visibility?: Visibility;
  original_language?: Language;
  date?: string | null;
  source_url?: string | null;
  file_url?: string | null;
  file_name?: string | null;
  file_path?: string | null;
  title_zh?: string | null;
  title_en?: string | null;
  title_it?: string | null;
  category_zh?: string | null;
  category_en?: string | null;
  category_it?: string | null;
  course_zh?: string | null;
  course_en?: string | null;
  course_it?: string | null;
  summary_zh?: string | null;
  summary_en?: string | null;
  summary_it?: string | null;
  body_zh?: string | null;
  body_en?: string | null;
  body_it?: string | null;
  fields_zh?: string[];
  fields_en?: string[];
  fields_it?: string[];
  keywords_zh?: string[];
  keywords_en?: string[];
  keywords_it?: string[];
  status?: 'draft' | 'published';
  pinned?: boolean;
  deleted_at?: string | null;
  metadata?: Record<string, unknown>;
  updated_at?: string;
  created_at?: string;
}

export interface Category {
  id: string;
  space: Exclude<Space, 'unassigned'>;
  parent_id?: string | null;
  slug: string;
  name_zh: string;
  name_en: string;
  name_it?: string | null;
  icon?: string | null;
  sort_order?: number;
  is_active?: boolean;
}

export interface ContentFile {
  id: string;
  content_id: string;
  bucket_id: string;
  storage_path: string;
  file_name: string;
  mime_type?: string | null;
  size_bytes?: number | null;
  sort_order?: number;
}

export interface ThemeSettings {
  background: string;
  surface: string;
  accent: string;
  accentSoft: string;
  text: string;
  muted: string;
  glassOpacity: number;
  blur: number;
  radius: number;
  layout: 'masonry' | 'grid' | 'editorial';
  motion: 'gentle' | 'playful' | 'none';
  backgroundStyle: 'plain' | 'gradient';
}

export const DEFAULT_THEMES: Record<'global' | 'morrowind' | 'university', ThemeSettings> = {
  global: {
    background: '#F1F1E9', surface: '#FFFFFF', accent: '#5D8065', accentSoft: '#DFEBDD',
    text: '#26372F', muted: '#718078', glassOpacity: 76, blur: 18, radius: 22,
    layout: 'masonry', motion: 'gentle', backgroundStyle: 'gradient',
  },
  morrowind: {
    background: '#E9EEE5', surface: '#FFFFFF', accent: '#557D59', accentSoft: '#DDE9D9',
    text: '#2E4436', muted: '#718373', glassOpacity: 73, blur: 20, radius: 24,
    layout: 'masonry', motion: 'gentle', backgroundStyle: 'gradient',
  },
  university: {
    background: '#F0EDF5', surface: '#FFFFFF', accent: '#806C9D', accentSoft: '#E7DFF0',
    text: '#3F354C', muted: '#81778E', glassOpacity: 80, blur: 16, radius: 18,
    layout: 'editorial', motion: 'gentle', backgroundStyle: 'gradient',
  },
};

export function localized(item: ContentItem, field: 'title' | 'summary' | 'body' | 'category', language: Language = 'zh') {
  const original = item.original_language || 'en';
  const keys = [language, original, 'en', 'it', 'zh'] as const;
  for (const key of keys) {
    const value = item[`${field}_${key}` as keyof ContentItem];
    if (typeof value === 'string' && value.trim()) return value;
  }
  return '';
}

export function categoryName(category: Category, language: Language = 'zh') {
  if (language === 'en') return category.name_en || category.name_zh;
  if (language === 'it') return category.name_it || category.name_en || category.name_zh;
  return category.name_zh || category.name_en;
}
