const STORAGE_KEY = "crecheContentV3";
let items = [];
let editingId = null;
let currentListKind = null;

const q = s => document.querySelector(s);
const esc = s => String(s ?? "")
  .replaceAll("&","&amp;").replaceAll("<","&lt;")
  .replaceAll(">","&gt;").replaceAll('"',"&quot;")
  .replaceAll("'","&#039;");

async function loadItems(){
  const local = localStorage.getItem(STORAGE_KEY);
  if(local){
    try{ items = JSON.parse(local); return; }catch(e){}
  }
  const response = await fetch("data/content.json");
  items = await response.json();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function saveItems(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  renderAll();
}

function searchableText(item){
  return [
    item.title,item.category,item.field,item.language,item.date,
    item.summary,item.body,item.file,...(item.tags || [])
  ].join(" ").toLowerCase();
}

function thumbText(item){
  const words = item.title.split(/\s+/).filter(Boolean);
  return words.slice(0,2).map(w => w[0]).join("").toUpperCase() || "•";
}

function renderCompactList(kind, target, limit=3){
  const filtered = items.filter(i => i.kind === kind).slice(0,limit);
  q(target).innerHTML = filtered.map(item => `
    <article class="content-row">
      <div class="thumb ${item.kind}">${esc(thumbText(item))}</div>
      <div class="content-main">
        <h3 class="content-title">${esc(item.title)}</h3>
        <div class="content-meta">
          <span>${esc(item.category)}</span>
          <span>·</span>
          <span>${esc(item.field)}</span>
        </div>
      </div>
      <div class="content-date">${esc(item.date || item.language.slice(0,2).toUpperCase())}</div>
      <button onclick="openItem('${item.id}')">Open</button>
    </article>
  `).join("") || "<p>No content yet.</p>";
}

function renderSearchResults(term){
  const t = term.trim().toLowerCase();
  const results = items.filter(i => searchableText(i).includes(t));
  q("#search-results").innerHTML = results.map(item => `
    <article class="search-card">
      <h3>${esc(item.title)}</h3>
      <div class="content-meta">
        <span>${esc(item.kind)}</span><span>·</span>
        <span>${esc(item.category)}</span><span>·</span>
        <span>${esc(item.language)}</span>
      </div>
      <p>${esc(item.summary)}</p>
      <button class="link-button" onclick="openItem('${item.id}')">Open →</button>
    </article>
  `).join("") || "<p>No results.</p>";
}

function renderAllContent(){
  const term = q("#filter-search").value.trim().toLowerCase();
  const language = q("#filter-language").value;
  const field = q("#filter-field").value;
  const filtered = items.filter(i =>
    (!currentListKind || i.kind === currentListKind) &&
    searchableText(i).includes(term) &&
    (!language || i.language === language) &&
    (!field || i.field === field)
  );
  q("#all-content-list").innerHTML = filtered.map(item => `
    <article class="content-row">
      <div class="thumb ${item.kind}">${esc(thumbText(item))}</div>
      <div class="content-main">
        <h3 class="content-title">${esc(item.title)}</h3>
        <div class="content-meta">
          <span>${esc(item.category)}</span><span>·</span>
          <span>${esc(item.field)}</span><span>·</span>
          <span>${esc(item.language)}</span>
        </div>
      </div>
      <div class="content-date">${esc(item.date || "")}</div>
      <button onclick="openItem('${item.id}')">Open</button>
    </article>
  `).join("") || "<p>No matching content.</p>";
}

function populateFields(){
  const fields = [...new Set(items.map(i => i.field).filter(Boolean))].sort();
  q("#filter-field").innerHTML = '<option value="">All fields</option>' +
    fields.map(f => `<option>${esc(f)}</option>`).join("");
}

function openItem(id){
  const item = items.find(i => i.id === id);
  if(!item) return;
  q("#item-detail").innerHTML = `
    <div class="item-detail">
      <div class="content-meta">
        <span>${esc(item.kind)}</span><span>·</span>
        <span>${esc(item.category)}</span><span>·</span>
        <span>${esc(item.language)}</span>
      </div>
      <h2>${esc(item.title)}</h2>
      <p>${esc(item.summary)}</p>
      ${item.body ? `<p class="item-body">${esc(item.body)}</p>` : ""}
      <div class="item-links">
        ${item.url ? `<a href="${esc(item.url)}" target="_blank" rel="noreferrer">Open link</a>` : ""}
        ${item.file ? `<span>File: ${esc(item.file)}</span>` : ""}
      </div>
    </div>`;
  q("#item-dialog").showModal();
}

function renderAdmin(){
  q("#content-count").textContent = `${items.length} entries`;
  q("#admin-list").innerHTML = items.map(item => `
    <div class="admin-row">
      <button onclick="editItem('${item.id}')">
        <strong>${esc(item.title)}</strong>
        <small>${esc(item.kind)} · ${esc(item.category)} · ${esc(item.language)}</small>
      </button>
    </div>
  `).join("");
}

function editItem(id){
  const item = items.find(i => i.id === id);
  if(!item) return;
  editingId = id;
  q("#form-heading").textContent = "Edit content";
  q("#item-kind").value = item.kind;
  q("#item-title").value = item.title || "";
  q("#item-category").value = item.category || "";
  q("#item-field").value = item.field || "";
  q("#item-language").value = item.language || "Italian";
  q("#item-date").value = item.date || "";
  q("#item-summary").value = item.summary || "";
  q("#item-body").value = item.body || "";
  q("#item-tags").value = (item.tags || []).join(", ");
  q("#item-url").value = item.url || "";
  q("#item-file").value = item.file || "";
  q("#delete-item").classList.remove("hidden");
}

function resetForm(){
  editingId = null;
  q("#content-form").reset();
  q("#item-kind").value = "output";
  q("#item-language").value = "Italian";
  q("#form-heading").textContent = "Add content";
  q("#delete-item").classList.add("hidden");
}

function renderAll(){
  renderCompactList("output","#outputs-list",3);
  renderCompactList("resource","#archive-list",3);
  renderAdmin();
  populateFields();
  if(!q("#all-content").classList.contains("hidden")) renderAllContent();
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadItems();
  renderAll();

  q("#hero-search-form").addEventListener("submit", e => {
    e.preventDefault();
    renderSearchResults(q("#hero-search").value);
    q("#search-results-section").classList.remove("hidden");
    q("#search-results-section").scrollIntoView({behavior:"smooth"});
  });

  q("#open-search").addEventListener("click", () => q("#hero-search").focus());
  q("#close-search-results").addEventListener("click", () => q("#search-results-section").classList.add("hidden"));

  document.querySelectorAll("[data-show-all]").forEach(btn => {
    btn.addEventListener("click", () => {
      currentListKind = btn.dataset.showAll;
      q("#all-content-title").textContent = currentListKind === "output" ? "ALL OUTPUTS" : "ALL ARCHIVE";
      q("#all-content").classList.remove("hidden");
      renderAllContent();
      q("#all-content").scrollIntoView({behavior:"smooth"});
    });
  });

  q("#close-all-content").addEventListener("click", () => q("#all-content").classList.add("hidden"));
  q("#filter-search").addEventListener("input", renderAllContent);
  q("#filter-language").addEventListener("change", renderAllContent);
  q("#filter-field").addEventListener("change", renderAllContent);

  q("#open-admin").addEventListener("click", () => q("#admin-dialog").showModal());
  q("[data-close-admin]").addEventListener("click", () => q("#admin-dialog").close());
  q("[data-close-item]").addEventListener("click", () => q("#item-dialog").close());

  q("#admin-login-button").addEventListener("click", () => {
    if(q("#admin-password").value === "creche"){
      q("#admin-login").classList.add("hidden");
      q("#admin-panel").classList.remove("hidden");
      q("#login-error").textContent = "";
    }else{
      q("#login-error").textContent = "Incorrect password.";
    }
  });

  q("#reset-form").addEventListener("click", resetForm);

  q("#content-form").addEventListener("submit", e => {
    e.preventDefault();
    const item = {
      id: editingId || `item-${Date.now()}`,
      kind: q("#item-kind").value,
      title: q("#item-title").value.trim(),
      category: q("#item-category").value.trim(),
      field: q("#item-field").value.trim(),
      language: q("#item-language").value,
      date: q("#item-date").value.trim(),
      summary: q("#item-summary").value.trim(),
      body: q("#item-body").value.trim(),
      tags: q("#item-tags").value.split(",").map(x => x.trim()).filter(Boolean),
      url: q("#item-url").value.trim(),
      file: q("#item-file").value.trim()
    };
    items = editingId ? items.map(x => x.id === editingId ? item : x) : [item,...items];
    saveItems();
    resetForm();
  });

  q("#delete-item").addEventListener("click", () => {
    if(editingId && confirm("Delete this entry?")){
      items = items.filter(x => x.id !== editingId);
      saveItems();
      resetForm();
    }
  });
});

window.openItem = openItem;
window.editItem = editItem;
