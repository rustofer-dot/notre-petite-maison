// Navigation et actions.
const TYPE_ROUTE = { plant: 'jardin', recipe: 'cuisine', project: 'bricolage', movie: 'films', trip: 'voyages', record: 'bond', treasure: 'bond' };
let lastHash = null;
let visited = 0;

const route = () => location.hash.slice(1).split('/');

function render() {
  const [page = '', a, b] = route();
  const key = PAGES[page] ? page : 'accueil';
  let html = a === 'voir' ? detailPage(key, b) : null;
  if (html === null) html = PAGES[key](a);
  const main = $('#main');
  const changed = lastHash !== location.hash;
  const openDetails = !changed && $('details', main)?.open;
  main.innerHTML = html;
  if (openDetails && $('details', main)) $('details', main).open = true;
  document.body.dataset.page = key;
  $('#nav').innerHTML = `<a class="brand" href="#accueil">${icon('accueil')}<span>Notre Petite Maison</span></a>` +
    [{ key: 'accueil', label: 'Accueil' }, ...CORNERS, ...SECTIONS, { key: 'reglages', label: 'Réglages' }].map(s =>
      `<a href="#${s.key}" class="${s.key}" ${s.key === key ? 'aria-current="page"' : ''}>${icon(s.key)}<span>${s.label}</span></a>`).join('');
  if (changed) { window.scrollTo(0, 0); lastHash = location.hash; }
}

function applySize() {
  const size = +localStorage.getItem('textSize') || 1;
  document.documentElement.style.fontSize = `${112.5 * size}%`;
}

/* ---------- Ajouter / modifier ---------- */
function editItem(type, id) {
  const def = FORMS[type];
  const it = id ? Store.get(id) : null;
  if (id && !it) return;
  const values = { ...it };
  if (type === 'project' && it) values.todo = todoItems(it).map(x => x.title).join('\n');
  // Valeur de départ selon l'onglet affiché
  const [page, tab] = route();
  if (!it && page === 'bricolage' && type === 'project') values.status = PROJECT[tab] ? tab : 'encours';
  if (!it && page === 'films' && MOVIE[tab]) values.status = tab;
  if (!it && page === 'voyages' && TRIP[tab]) values.status = tab;

  openForm({
    title: it ? def.edit : def.new,
    fields: def.fields,
    values,
    onSave: async data => {
      if (type === 'project') {
        const old = [...todoItems(it || {})];
        data.checklist = lines(data.todo).map(title => {
          const i = old.findIndex(x => x.title === title);
          return i >= 0 ? old.splice(i, 1)[0] : { title, done: false };
        });
        delete data.todo;
      }
      const saved = await Store.save({ ...data, type, id: it?.id });
      toast(it ? 'Modification enregistrée' : 'C\'est ajouté');
      // Après une création, on ouvre la fiche
      if (!it && TYPE_ROUTE[type]) location.hash = `${TYPE_ROUTE[type]}/voir/${saved.id}`;
    }
  });
}

async function deleteItems(ids, label) {
  const undo = await Store.remove(ids);
  toast(label, undo);
}

/* ---------- Copie de sécurité ---------- */
async function exportBackup() {
  const name = `petite-maison-${isoDay()}.json`;
  const blob = new Blob([JSON.stringify(Store.exportData())], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  // Sur téléphone, la feuille de partage permet d'envoyer le fichier par e-mail ou de le ranger.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); }
    catch (err) { if (err.name === 'AbortError') return; download(blob, name); }
  } else download(blob, name);
  localStorage.setItem('lastBackup', Date.now());
  toast('Copie créée. Rangez-la en lieu sûr.');
  render();
}
function download(blob, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function importBackup(file) {
  try {
    const n = await Store.importData(JSON.parse(await file.text()));
    toast(n ? `${n} élément${n > 1 ? 's' : ''} repris de la copie` : 'Tout était déjà à jour');
    render();
  } catch (err) {
    console.error(err);
    toast('Ce fichier n\'est pas une copie de Notre Petite Maison.');
  }
}

function showLetter() {
  const s = settings();
  const dlg = openDialog(`<div class="sheet letter">
    <div class="body">${icon('accueil')}<h2>${esc(s.prenoms)},</h2><p class="pre">${esc(s.mot)}</p><p class="sign">${esc(s.signature)}</p></div>
    <footer><button type="button" class="btn primary big" data-close>Entrer dans notre maison</button></footer></div>`);
  dlg.addEventListener('close', () => localStorage.setItem('letterSeen', '1'), { once: true });
}

/* ---------- Tous les boutons ---------- */
const ACTIONS = {
  new: d => editItem(d.type),
  edit: d => { const it = Store.get(d.id); if (it) editItem(it.type, it.id); },
  go: d => { location.hash = d.to; },
  back: d => { if (visited > 0) history.back(); else location.hash = d.to; },
  async delete(d) {
    const it = Store.get(d.id);
    if (!it) return;
    const onDetail = route()[1] === 'voir';
    await deleteItems([d.id], `« ${it.title} » supprimé`);
    if (onDetail) location.replace('#' + TYPE_ROUTE[it.type]);
  },
  async clear(d) {
    const ids = Store.all(d.type).filter(x => x.done).map(x => x.id);
    await deleteItems(ids, `${ids.length} élément${ids.length > 1 ? 's' : ''} effacé${ids.length > 1 ? 's' : ''}`);
  },
  async toggle(d) {
    const it = Store.get(d.id);
    if (it) await Store.save({ id: it.id, done: !it.done });
  },
  async step(d) {
    const p = Store.get(d.id);
    if (!p) return;
    const checklist = todoItems(p).map((x, i) => i === +d.i ? { ...x, done: !x.done } : x);
    await Store.save({ id: p.id, checklist });
  },
  async water(d) {
    const p = Store.get(d.id);
    if (!p) return;
    const before = p.watered || '';
    await Store.save({ id: p.id, watered: isoDay() });
    toast(`${p.title} : arrosage noté`, () => Store.save({ id: p.id, watered: before }));
  },
  async activity(d) {
    const saved = await Store.save({ type: 'activity', title: d.kind, date: isoDay() });
    toast(`${d.kind} : bravo, c'est noté !`, () => Store.remove([saved.id]));
  },
  async favorite(d) {
    const it = Store.get(d.id);
    if (it) await Store.save({ id: it.id, favorite: !it.favorite });
  },
  async seen(d) {
    await Store.save({ id: d.id, status: 'vu' });
    toast('Rangé dans les films vus. Donnez-lui des étoiles avec « Modifier » !');
  },
  async shop(d) {
    const r = Store.get(d.id);
    if (!r) return;
    const have = new Set(Store.all('course').filter(c => !c.done).map(c => plain(c.title)));
    const missing = lines(r.ingredients).filter(i => !have.has(plain(i)) && have.add(plain(i)));
    for (const title of missing) await Store.save({ type: 'course', title });
    toast(missing.length ? `${missing.length} ingrédient${missing.length > 1 ? 's' : ''} sur la liste de courses` : 'Tout est déjà sur la liste');
  },
  random(d) {
    let list = Store.all(d.type);
    if (d.type === 'movie') list = list.filter(m => m.status !== 'vu');
    if (!list.length) { toast(d.type === 'movie' ? 'Ajoutez d\'abord un titre à voir.' : 'Ajoutez d\'abord une recette.'); return; }
    const pick = list[Math.floor(Math.random() * list.length)];
    location.hash = `${TYPE_ROUTE[d.type]}/voir/${pick.id}`;
    toast(`Et pourquoi pas : ${pick.title} ?`);
  },
  filter(d) { recipeFilter.cat = d.value; },
  size(d) { localStorage.setItem('textSize', d.value); applySize(); },
  zoom(d) {
    const src = (Store.get(d.id)?.photos || []).filter(isPhoto)[+d.i];
    if (src) openDialog(`<div class="sheet zoom"><img src="${src}" alt="Photo agrandie"><footer><button type="button" class="btn primary" data-close>Fermer</button></footer></div>`);
  },
  export: exportBackup,
  letter: showLetter,
  names() {
    openForm({
      title: 'Vos prénoms',
      fields: [{ name: 'prenoms', label: 'Comment vous appeler ?', required: true }],
      values: settings(),
      onSave: data => Store.save({ ...data, id: 'settings', type: 'settings' })
    });
  }
};
// Ces actions ne changent pas la page elles-mêmes : inutile de la redessiner.
const NO_RENDER = ['new', 'edit', 'go', 'back', 'random', 'zoom', 'export', 'letter', 'names'];

let busy = false;
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-action]');
  if (!el || busy) return;
  const name = el.dataset.action;
  busy = true;
  try {
    await ACTIONS[name](el.dataset);
    if (!NO_RENDER.includes(name)) render();
  } catch (err) {
    console.error(err);
    toast('Une erreur est survenue. Réessayez.');
  } finally { busy = false; }
});

document.addEventListener('submit', async e => {
  const form = e.target.closest('[data-quick]');
  if (!form) return;
  e.preventDefault();
  const input = form.elements.title;
  const title = input.value.trim();
  if (!title) { input.focus(); return; }
  input.value = '';
  try {
    await Store.save({ type: form.dataset.quick, title });
    render();
    $('[data-quick] input').focus();
  } catch (err) {
    console.error(err);
    input.value = title;
    toast('Impossible d\'enregistrer. Réessayez.');
  }
});

document.addEventListener('input', e => {
  if (e.target.id !== 'search') return;
  recipeFilter.q = e.target.value;
  $('#results').innerHTML = recipeCards();
});
document.addEventListener('change', e => {
  if (e.target.id === 'import' && e.target.files[0]) importBackup(e.target.files[0]);
});
window.addEventListener('hashchange', () => {
  visited++;
  const dlg = $('#dialog');
  if (dlg.open) dlg.close();
  render();
});
// L'application reste parfois ouverte d'un jour à l'autre.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !$('#dialog').open && !document.activeElement.matches('input, textarea')) render();
});

(async () => {
  applySize();
  try {
    await Store.init(render);
  } catch (err) {
    console.error(err);
    $('#main').innerHTML = '<div class="empty"><p>Impossible d\'ouvrir la mémoire de l\'appareil. Si vous êtes en navigation privée, ouvrez l\'application dans une fenêtre normale.</p></div>';
    return;
  }
  render();
  if (!localStorage.getItem('letterSeen')) showLetter();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(err => console.warn(err));
  }
})();
