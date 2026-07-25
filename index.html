<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>CRECHE</title>
  <meta name="description" content="Personal research archive">
  <link rel="stylesheet" href="assets/styles.css?v=20260725-5">
</head>
<body>
  <header class="site-header">
    <a class="brand" href="#top">CRECHE</a>
    <nav class="main-nav" aria-label="Primary navigation">
      <a href="#all-content" data-show-all="output" data-i18n="outputs">成果</a>
      <a href="#all-content" data-show-all="bibliography" data-i18n="bibliography">参考文献</a>
      <a href="#all-content" data-show-all="resource" data-i18n="archive">资料库</a>
      <div class="language-switcher" aria-label="Language">
        <button type="button" data-lang="zh">中</button><span>/</span>
        <button type="button" data-lang="en">EN</button><span>/</span>
        <button type="button" data-lang="it">IT</button>
      </div>
      <button id="open-admin" class="admin-trigger" data-i18n="admin" aria-label="Open admin">管理</button>
    </nav>
  </header>

  <main id="top">
    <section class="hero">
      <img class="cat-illustration" src="assets/cats-line-art.png" alt="Two cats resting together, drawn in black line art">
      <form id="hero-search-form" class="hero-search">
        <input id="hero-search" type="search" data-i18n-placeholder="search" placeholder="搜索成果、文献、资料、主题或作者……" autocomplete="off">
        <button type="submit" data-i18n-title="searchButton" aria-label="Search">⌕</button>
      </form>
      <p id="connection-note" class="connection-note hidden"></p>
    </section>

    <section id="search-results-section" class="search-results-section hidden">
      <div class="section-bar"><h2 data-i18n="searchResults">搜索结果</h2><button id="close-search-results" class="link-button" data-i18n="close">关闭</button></div>
      <div id="search-results" class="search-results"></div>
    </section>

    <section class="home-columns">
      <div id="outputs" class="column-section">
        <div class="section-bar"><h2 data-i18n="latestOutputs">最新成果</h2><button class="link-button" data-show-all="output" data-i18n="viewAll">查看全部 →</button></div>
        <div id="outputs-list" class="content-list"></div>
      </div>
      <div id="archive" class="column-section">
        <div class="section-bar"><h2 data-i18n="latestArchive">最新资料</h2><button class="link-button" data-show-all="resource" data-i18n="viewAll">查看全部 →</button></div>
        <div id="archive-list" class="content-list"></div>
      </div>
    </section>

    <section id="all-content" class="all-content hidden">
      <div class="section-bar"><h2 id="all-content-title"></h2><button id="close-all-content" class="link-button" data-i18n="close">关闭</button></div>
      <div class="filters"><input id="filter-search" type="search" data-i18n-placeholder="filterSearch"><input id="filter-field" type="search" data-i18n-placeholder="filterField"></div>
      <div id="all-content-list" class="content-list full-list"></div>
    </section>
  </main>

  <footer><span>© 2026 CRECHE</span></footer>

  <dialog id="item-dialog" class="item-dialog">
    <button class="dialog-close" data-close-item data-i18n-title="close" aria-label="Close">×</button><div id="item-detail"></div>
  </dialog>

  <dialog id="admin-dialog" class="admin-dialog">
    <div class="admin-shell">
      <div class="admin-header"><h2>CRECHE CMS</h2><button class="dialog-close" data-close-admin data-i18n-title="close" aria-label="Close">×</button></div>
      <div id="admin-login" class="admin-login">
        <label><span data-i18n="email">邮箱</span><input id="admin-email" type="email" autocomplete="username"></label>
        <label><span data-i18n="password">密码</span><input id="admin-password" type="password" autocomplete="current-password"></label>
        <button id="admin-login-button" class="primary-button" data-i18n="signIn">登录</button>
        <p id="login-error" class="error"></p>
      </div>
      <div id="admin-panel" class="admin-panel hidden">
        <div class="admin-toolbar"><span id="admin-user"></span><button id="admin-logout" class="link-button" data-i18n="signOut">退出</button></div>
        <div class="admin-grid">
          <div>
            <div class="admin-subhead"><h3 id="form-heading" data-i18n="addContent">新增内容</h3><button id="reset-form" class="link-button" data-i18n="clear">清空</button></div>
            <form id="content-form" class="content-form">
              <input type="hidden" id="item-id">
              <label><span data-i18n="type">类型</span><select id="item-kind"><option value="output" data-i18n="kindOutput">成果</option><option value="bibliography" data-i18n="kindBibliography">参考文献</option><option value="resource" data-i18n="kindResource">资料</option></select></label>
              <label><span data-i18n="originalLanguage">原始语言</span><select id="item-original-language"><option value="zh">中文</option><option value="en">English</option><option value="it">Italiano</option></select></label>
              <label><span data-i18n="date">日期</span><input id="item-date" placeholder="2026-07-25"></label>
              <label><span data-i18n="sourceUrl">来源网址</span><input id="item-url" type="url" placeholder="https://"></label>
              <label class="wide"><span data-i18n="uploadFile">上传文件</span><input id="item-file" type="file"></label>
              <div id="existing-file" class="wide existing-file hidden"></div>

              <div class="wide language-tabs">
                <button type="button" class="active" data-edit-lang="zh">中文</button>
                <button type="button" data-edit-lang="en">English</button>
                <button type="button" data-edit-lang="it">Italiano</button>
              </div>
              <div class="wide lang-panel" data-lang-panel="zh">
                <label>中文标题<input id="title-zh"></label><label>分类（单选）<input id="category-zh" placeholder="例如：论文分析"></label><label>领域（可多选）<input id="fields-zh" placeholder="政治理论，女性主义理论，性别研究"></label><label>课程（可选）<input id="course-zh" placeholder="例如：政治理论"></label><label>中文摘要<textarea id="summary-zh" rows="4"></textarea></label><label>中文正文 / 笔记<textarea id="body-zh" rows="7"></textarea></label><label>关键词（可多选）<input id="keywords-zh" placeholder="Nancy Fraser，照护，社会再生产"></label>
              </div>
              <div class="wide lang-panel hidden" data-lang-panel="en">
                <label>English title<input id="title-en"></label><label>Category (single)<input id="category-en" placeholder="e.g. Paper Analysis"></label><label>Fields (multiple)<input id="fields-en" placeholder="Political Theory, Feminist Theory, Gender Studies"></label><label>Course (optional)<input id="course-en" placeholder="e.g. Political Theory"></label><label>Summary<textarea id="summary-en" rows="4"></textarea></label><label>Body / notes<textarea id="body-en" rows="7"></textarea></label><label>Keywords (multiple)<input id="keywords-en" placeholder="Nancy Fraser, care, social reproduction"></label>
              </div>
              <div class="wide lang-panel hidden" data-lang-panel="it">
                <label>Titolo italiano<input id="title-it"></label><label>Categoria (singola)<input id="category-it" placeholder="es. Analisi di un articolo"></label><label>Ambiti (multipli)<input id="fields-it" placeholder="Teoria politica, Teoria femminista, Studi di genere"></label><label>Corso (facoltativo)<input id="course-it" placeholder="es. Teoria politica"></label><label>Riassunto<textarea id="summary-it" rows="4"></textarea></label><label>Testo / appunti<textarea id="body-it" rows="7"></textarea></label><label>Parole chiave (multiple)<input id="keywords-it" placeholder="Nancy Fraser, cura, riproduzione sociale"></label>
              </div>
              <div class="wide form-actions"><button class="primary-button" type="submit" data-i18n="save">保存</button><button id="delete-item" class="danger-button hidden" type="button" data-i18n="delete">删除</button></div>
              <p id="save-status" class="wide status"></p>
            </form>
          </div>
          <div><div class="admin-subhead"><h3 data-i18n="content">内容</h3><span id="content-count"></span></div><div id="admin-list" class="admin-list"></div></div>
        </div>
      </div>
    </div>
  </dialog>

  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <script src="assets/config.js?v=20260725-5"></script>
  <script src="assets/app.js?v=20260725-5"></script>
</body>
</html>
