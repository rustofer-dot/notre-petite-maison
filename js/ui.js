// Outils d'affichage : icônes, dates, photos, formulaires, messages.
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isPhoto = src => typeof src === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src);

const PATHS = {
  accueil: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  maison: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="m8 13 3 3 5-6"/>',
  jardin: '<path d="M12 21v-9"/><path d="M12 13C12 8 8 6 4 6c0 5 4 7 8 7Z"/><path d="M12 11c0-5 4-8 8-8 0 5-3 8-8 8Z"/><path d="M7 21h10"/>',
  cuisine: '<path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z"/><path d="M2 11h20"/><path d="M9 7V4M12 8V5M15 7V4"/>',
  bricolage: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5L3 17.7 6.3 21l6.2-6.2a4 4 0 0 0 5-5.3L15 12l-3-3Z"/>',
  films: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 5l-2 5M14 5l-2 5M19 5l-2 5"/>',
  voyages: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c6 6 6 12 0 18-6-6-6-12 0-18Z"/>',
  reglages: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  modifier: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13 7 4 4"/>',
  supprimer: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  coeur: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z"/>',
  coche: '<path d="m5 12 5 5 9-10"/>',
  goutte: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12Z"/>',
  de: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01"/>',
  panier: '<path d="M3 9h18l-2 11H5Z"/><path d="m8 9 3-6M16 9l-3-6"/>',
  photo: '<path d="M4 8h4l2-3h4l2 3h4v12H4Z"/><circle cx="12" cy="13" r="3.5"/>',
  mondor: '<circle cx="7" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M10 18V6l10-2v12M10 10l10-2"/>',
  bond: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 7a5 5 0 0 0-5 5"/>',
  fermer: '<path d="M6 6l12 12M18 6 6 18"/>'
};
const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name] || ''}</svg>`;

/* ---------- Dates (toujours à l'heure locale) ---------- */
const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 86400000);
const niceDate = s => {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
  const diff = daysBetween(isoDay(), s);
  if (diff === 0) return "aujourd'hui";
  if (diff === 1) return 'demain';
  if (diff === -1) return 'hier';
  const d = parseDay(s);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
};

/* ---------- Photos : réduites avant d'être gardées ---------- */
async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ---------- Petit message en bas d'écran (avec « Annuler ») ---------- */
let toastTimer;
function toast(text, undo) {
  const box = $('#toast');
  // Une fenêtre ouverte passe devant tout : le message doit alors être dedans.
  ($('#dialog').open ? $('#dialog') : document.body).append(box);
  box.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button">Annuler</button>' : ''}`;
  box.classList.add('show');
  clearTimeout(toastTimer);
  const hide = () => box.classList.remove('show');
  if (undo) $('button', box).onclick = async () => { hide(); await undo(); render(); };
  toastTimer = setTimeout(hide, undo ? 8000 : 3500);
}

/* ---------- Fenêtres ---------- */
function openDialog(html) {
  const dlg = $('#dialog');
  const box = $('#toast');
  document.body.append(box); // à l'abri avant de remplacer le contenu
  dlg.onclose = () => document.body.append(box);
  dlg.innerHTML = html;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  $$('[data-close]', dlg).forEach(b => b.onclick = () => dlg.close());
  return dlg;
}

// fields : {name, label, type, options, required, placeholder, hint}
function openForm({ title, fields, values = {}, onSave, saveLabel = 'Enregistrer' }) {
  const photos = {};
  const field = f => {
    const v = values[f.name] ?? f.value ?? '';
    const id = 'f-' + f.name;
    const req = f.required ? 'required' : '';
    const hint = f.hint ? `<small>${esc(f.hint)}</small>` : '';
    if (f.type === 'choice') {
      return `<fieldset><legend>${esc(f.label)}</legend><div class="chips">${f.options.map(([val, lab]) =>
        `<label class="chip"><input type="radio" name="${f.name}" value="${esc(val)}" ${String(v) === String(val) ? 'checked' : ''}><span>${esc(lab)}</span></label>`).join('')}</div>${hint}</fieldset>`;
    }
    if (f.type === 'photos') {
      photos[f.name] = { max: f.max || 1, list: [].concat(values[f.name] || []).filter(isPhoto) };
      return `<fieldset><legend>${esc(f.label)}</legend><div class="thumbs" data-thumbs="${f.name}"></div>
        <label class="btn soft file">${icon('photo')} Ajouter une photo<input type="file" accept="image/*" data-photo="${f.name}" ${f.max > 1 ? 'multiple' : ''}></label></fieldset>`;
    }
    const control = f.type === 'textarea'
      ? `<textarea id="${id}" name="${f.name}" rows="${f.rows || 4}" placeholder="${esc(f.placeholder || '')}" ${req}>${esc(v)}</textarea>`
      : `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}" ${f.type === 'number' ? 'min="0" step="any" inputmode="decimal"' : ''} ${req} autocomplete="off">`;
    return `<div class="field"><label for="${id}">${esc(f.label)}</label>${control}${hint}</div>`;
  };

  const dlg = openDialog(`<form class="sheet">
    <header><h2>${esc(title)}</h2><button type="button" class="round" data-close aria-label="Fermer">${icon('fermer')}</button></header>
    <div class="body">${fields.map(field).join('')}</div>
    <footer><button type="button" class="btn soft" data-close>Annuler</button><button class="btn primary">${icon('coche')} ${esc(saveLabel)}</button></footer>
  </form>`);

  const drawThumbs = name => {
    const box = $(`[data-thumbs="${name}"]`, dlg);
    box.innerHTML = photos[name].list.map((src, i) =>
      `<figure><img src="${src}" alt="Photo ${i + 1}"><button type="button" class="round" data-i="${i}" aria-label="Retirer la photo">${icon('fermer')}</button></figure>`).join('');
    $$('button', box).forEach(b => b.onclick = () => { photos[name].list.splice(+b.dataset.i, 1); drawThumbs(name); });
  };
  Object.keys(photos).forEach(drawThumbs);

  const submit = $('footer .primary', dlg);
  $$('[data-photo]', dlg).forEach(input => input.onchange = async () => {
    const p = photos[input.dataset.photo];
    submit.disabled = true;
    for (const file of input.files) {
      try {
        const src = await shrinkPhoto(file);
        if (p.max === 1) p.list = [src];
        else if (p.list.length < p.max) p.list.push(src);
        else { toast(`${p.max} photos au maximum`); break; }
      } catch { toast("Cette photo n'a pas pu être lue. Essayez une autre."); }
    }
    input.value = '';
    submit.disabled = false;
    drawThumbs(input.dataset.photo);
  });

  $('form', dlg).onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    Object.keys(data).forEach(k => { if (typeof data[k] === 'string') data[k] = data[k].trim(); else delete data[k]; });
    const empty = fields.find(f => f.required && !data[f.name]);
    if (empty) { toast(`Il manque : ${empty.label.toLowerCase()}`); $('#f-' + empty.name, dlg).focus(); return; }
    for (const [name, p] of Object.entries(photos)) data[name] = p.list;
    submit.disabled = true;
    try {
      await onSave(data);
      dlg.close();
      render();
    } catch (err) {
      console.error(err);
      submit.disabled = false;
      toast("Impossible d'enregistrer. La mémoire de l'appareil est peut-être pleine.");
    }
  };
}
