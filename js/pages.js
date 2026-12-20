// Les rubriques et leurs pages.
const SECTIONS = [
  { key: 'maison', label: 'Maison', sub: 'Tâches, courses, pense-bêtes' },
  { key: 'jardin', label: 'Jardin', sub: 'Plantes et arrosage' },
  { key: 'cuisine', label: 'Cuisine', sub: 'Vos recettes préférées' },
  { key: 'bricolage', label: 'Bricolage', sub: 'Vos projets' },
  { key: 'films', label: 'Films et séries', short: 'Films', sub: 'Envies et coups de cœur' },
  { key: 'voyages', label: 'Voyages', sub: 'Destinations et souvenirs' }
];

const CORNERS = [
  { key: 'mondor', label: 'Le coin de Mondor', sub: 'Sport, danse et piano' },
  { key: 'bond', label: 'Le coin de Bond', sub: 'Bon son, belles mécaniques, MMA' }
];
const ACTIVITIES = ['Piano', 'Danse', 'Pilates', 'Tapis roulant', 'Autre sport'];
const BASS = { peu: 'Pas assez de basses', juste: 'Basses bien dosées', trop: 'Trop de basses' };
const OWN = { envie: 'Une envie', amoi: 'Dans ma collection' };

const GARDEN_TIPS = [
  'Protégez les plantes fragiles du gel et taillez les arbres fruitiers par temps doux.',
  'Préparez vos semis au chaud et commandez vos graines.',
  'Taillez les rosiers et commencez les semis de tomates à l\'intérieur.',
  'Plantez les pommes de terre et semez radis et salades.',
  'Après les saints de glace (mi-mai), installez tomates et géraniums dehors.',
  'Paillez le sol pour garder la fraîcheur et arrosez le soir.',
  'Arrosez tôt le matin ou le soir et cueillez régulièrement.',
  'Récoltez, faites des boutures et semez la mâche.',
  'Semez les épinards et plantez les bulbes de printemps.',
  'C\'est le moment de planter arbres et arbustes. Ramassez les feuilles.',
  'Rentrez les plantes frileuses et paillez les massifs.',
  'Laissez le jardin se reposer. Protégez les pots et pensez aux oiseaux.'
];

const WARM_WORDS = [
  'Que cette journée soit douce, comme un café partagé.',
  'Il n\'y a pas de petit bonheur : il y a des bonheurs à la maison.',
  'Prenez le temps de souffler, le reste peut attendre un peu.',
  'Une bonne recette, un bon film… et la soirée est réussie.',
  'Ce qu\'on plante aujourd\'hui fera le sourire de demain.',
  'À deux, les grands projets paraissent plus petits.',
  'Et si on rêvait un peu à la prochaine escapade ?',
  'La plus belle pièce de la maison, c\'est celle où vous êtes ensemble.',
  'Quelques notes de piano, et la maison s\'illumine.',
  'Un bon vinyle, le volume bien réglé : voilà un beau moment.',
  'Merci pour tous ces bons petits plats préparés avec le cœur.',
  'Un pas de danse dans la cuisine, ça compte aussi.'
];

const byDate = (a, b) => b.createdAt - a.createdAt;
const byTitle = (a, b) => String(a.title).localeCompare(String(b.title), 'fr');
const lines = s => String(s || '').split('\n').map(l => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
const settings = () => ({ ...window.CADEAU, ...Store.get('settings') });

/* ---------- Définition des formulaires ---------- */
const FORMS = {
  task: { new: 'Nouvelle tâche', edit: 'Modifier la tâche', fields: [
    { name: 'title', label: 'Que faut-il faire ?', required: true, placeholder: 'Ex. : appeler le plombier' },
    { name: 'date', label: 'Pour quand ? (facultatif)', type: 'date' },
    { name: 'who', label: 'Qui s\'en occupe ?', placeholder: 'Facultatif' }
  ] },
  course: { new: 'Ajouter aux courses', edit: 'Modifier l\'article', fields: [
    { name: 'title', label: 'Article', required: true }
  ] },
  note: { new: 'Nouveau pense-bête', edit: 'Modifier le pense-bête', fields: [
    { name: 'title', label: 'Titre', required: true, placeholder: 'Ex. : code du portail, anniversaire de Mamie' },
    { name: 'body', label: 'À retenir', type: 'textarea' }
  ] },
  plant: { new: 'Nouvelle plante', edit: 'Modifier la plante', fields: [
    { name: 'title', label: 'Nom de la plante', required: true, placeholder: 'Ex. : tomates cerises' },
    { name: 'place', label: 'Où est-elle ?', placeholder: 'Ex. : potager, balcon, salon' },
    { name: 'every', label: 'Me rappeler d\'arroser', type: 'choice', value: '3', options: [['0', 'Jamais'], ['1', 'Chaque jour'], ['2', 'Tous les 2 jours'], ['3', 'Tous les 3 jours'], ['7', 'Chaque semaine'], ['14', 'Tous les 15 jours']] },
    { name: 'planted', label: 'Plantée le (facultatif)', type: 'date' },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Soleil, taille, récolte…' },
    { name: 'photos', label: 'Photo', type: 'photos' }
  ] },
  recipe: { new: 'Nouvelle recette', edit: 'Modifier la recette', fields: [
    { name: 'title', label: 'Nom de la recette', required: true, placeholder: 'Ex. : tarte aux pommes' },
    { name: 'cat', label: 'Catégorie', type: 'choice', value: 'Plat', options: ['Entrée', 'Plat', 'Dessert', 'Autre'].map(c => [c, c]) },
    { name: 'time', label: 'Temps de préparation', placeholder: 'Ex. : 45 min' },
    { name: 'servings', label: 'Pour combien de personnes ?', type: 'number' },
    { name: 'ingredients', label: 'Ingrédients', type: 'textarea', rows: 6, hint: 'Un ingrédient par ligne.' },
    { name: 'steps', label: 'Préparation', type: 'textarea', rows: 6, hint: 'Une étape par ligne.' },
    { name: 'photos', label: 'Photo', type: 'photos' }
  ] },
  project: { new: 'Nouveau projet', edit: 'Modifier le projet', fields: [
    { name: 'title', label: 'Nom du projet', required: true, placeholder: 'Ex. : repeindre la chambre' },
    { name: 'status', label: 'Où en est-on ?', type: 'choice', value: 'idee', options: [['idee', 'Une idée'], ['encours', 'En cours'], ['fini', 'Terminé']] },
    { name: 'todo', label: 'Étapes et matériel', type: 'textarea', rows: 6, hint: 'Un élément par ligne. Vous pourrez les cocher.' },
    { name: 'budget', label: 'Budget prévu en € (facultatif)', type: 'number' },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Mesures, références, idées…' },
    { name: 'photos', label: 'Photos (avant, après…)', type: 'photos', max: 4 }
  ] },
  movie: { new: 'Ajouter un film ou une série', edit: 'Modifier la fiche', fields: [
    { name: 'title', label: 'Titre', required: true },
    { name: 'kind', label: 'C\'est…', type: 'choice', value: 'Film', options: [['Film', 'Un film'], ['Série', 'Une série']] },
    { name: 'status', label: 'Vous l\'avez…', type: 'choice', value: 'avoir', options: [['avoir', 'À voir'], ['encours', 'En cours'], ['vu', 'Déjà vu']] },
    { name: 'rating', label: 'Votre avis', type: 'choice', value: '0', options: [['0', 'Pas encore'], ['1', '★'], ['2', '★★'], ['3', '★★★'], ['4', '★★★★'], ['5', '★★★★★']] },
    { name: 'where', label: 'Où le regarder ?', placeholder: 'Ex. : TF1, Netflix, DVD du salon' },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Conseillé par…, saison en cours…' }
  ] },
  trip: { new: 'Nouvelle destination', edit: 'Modifier le voyage', fields: [
    { name: 'title', label: 'Destination', required: true, placeholder: 'Ex. : la Bretagne' },
    { name: 'status', label: 'C\'est…', type: 'choice', value: 'envie', options: [['envie', 'Une envie'], ['prevu', 'Un voyage prévu'], ['souvenir', 'Un souvenir']] },
    { name: 'date', label: 'Date de départ (facultatif)', type: 'date' },
    { name: 'notes', label: 'Notes et souvenirs', type: 'textarea', rows: 5 },
    { name: 'photos', label: 'Photos', type: 'photos', max: 8 }
  ] }
};

Object.assign(FORMS, {
  piece: { new: 'Nouveau morceau', edit: 'Modifier le morceau', fields: [
    { name: 'title', label: 'Titre du morceau', required: true },
    { name: 'status', label: 'Où en êtes-vous ?', type: 'choice', value: 'envie', options: [['envie', 'À apprendre'], ['encours', 'Je travaille dessus'], ['acquis', 'Je le joue !']] },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Compositeur, passage difficile…' }
  ] },
  record: { new: 'Nouveau disque écouté', edit: 'Modifier l\'écoute', fields: [
    { name: 'title', label: 'Album ou morceau', required: true },
    { name: 'artist', label: 'Artiste' },
    { name: 'bass', label: 'Les basses ?', type: 'choice', value: 'juste', options: [['peu', 'Pas assez'], ['juste', 'Bien dosées'], ['trop', 'Trop']] },
    { name: 'rating', label: 'Qualité du son', type: 'choice', value: '0', options: [['0', 'Pas noté'], ['1', '★'], ['2', '★★'], ['3', '★★★'], ['4', '★★★★'], ['5', '★★★★★']] },
    { name: 'system', label: 'Écouté sur', placeholder: 'Platine, ampli, enceintes, casque…' },
    { name: 'notes', label: 'Impressions et réglages', type: 'textarea', placeholder: 'Graves, médiums, aigus, position des boutons…' },
    { name: 'photos', label: 'Photo de la pochette', type: 'photos' }
  ] },
  treasure: { new: 'Ajouter à ma collection', edit: 'Modifier la fiche', fields: [
    { name: 'title', label: 'Modèle', required: true, placeholder: 'La moto, la voiture, la montre…' },
    { name: 'cat', label: 'C\'est…', type: 'choice', value: 'Moto', options: ['Moto', 'Voiture', 'Montre', 'Hi-Fi'].map(c => [c, c]) },
    { name: 'status', label: 'Elle est…', type: 'choice', value: 'envie', options: Object.entries(OWN) },
    { name: 'notes', label: 'Notes', type: 'textarea', placeholder: 'Année, caractéristiques, prix repéré…' },
    { name: 'photos', label: 'Photos', type: 'photos', max: 4 }
  ] },
  fight: { new: 'Noter un combat', edit: 'Modifier le combat', fields: [
    { name: 'title', label: 'Adversaire ou soirée', required: true },
    { name: 'date', label: 'Date du combat', type: 'date', required: true },
    { name: 'notes', label: 'Chaîne, heure, résultat, moments forts…', type: 'textarea' }
  ] }
});

/* ---------- Petits morceaux communs ---------- */
const btn = (action, label, ic, cls = 'primary', data = '') =>
  `<button type="button" class="btn ${cls}" data-action="${action}" ${data}>${ic ? icon(ic) : ''} ${label}</button>`;
const addBtn = (type, label) => btn('new', label, 'plus', 'primary big', `data-type="${type}"`);
const empty = (ic, text) => `<div class="empty">${icon(ic)}<p>${text}</p></div>`;
const pageHead = (key, extra = '') => {
  const s = [...CORNERS, ...SECTIONS].find(x => x.key === key);
  return `<header class="page-head ${key}"><span class="badge">${icon(key)}</span><div><h1>${s.label}</h1><p>${s.sub}</p></div>${extra}</header>`;
};
const tabs = (route, current, list) => `<div class="tabs">${list.map(([k, label]) =>
  `<a href="#${route}/${k}" ${k === current ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</div>`;
const cover = (it, ic) => {
  const src = (it.photos || []).find(isPhoto);
  return src ? `<img class="cover" src="${src}" alt="">` : `<span class="cover none">${icon(ic)}</span>`;
};
const card = (route, it, ic, meta, extra = '') => `<article class="card">
  <a href="#${route}/voir/${it.id}">${cover(it, ic)}<div class="info"><h3>${esc(it.title)}</h3><p>${meta}</p></div></a>${extra}</article>`;
const rowTools = id => `<button type="button" class="round" data-action="edit" data-id="${id}" aria-label="Modifier">${icon('modifier')}</button>
  <button type="button" class="round" data-action="delete" data-id="${id}" aria-label="Supprimer">${icon('supprimer')}</button>`;
const checkRow = (it, meta = '') => `<li class="row ${it.done ? 'done' : ''}">
  <button type="button" class="check" data-action="toggle" data-id="${it.id}" aria-pressed="${!!it.done}" aria-label="${it.done ? 'Remettre à faire' : 'Marquer comme fait'} : ${esc(it.title)}">${icon('coche')}</button>
  <div class="grow"><strong>${esc(it.title)}</strong>${meta ? `<small>${meta}</small>` : ''}</div>${rowTools(it.id)}</li>`;
const quickAdd = (type, placeholder) => `<form class="quick" data-quick="${type}">
  <input name="title" placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off">
  <button class="btn primary">${icon('plus')} Ajouter</button></form>`;

const nextWatering = p => +p.every ? (p.watered ? isoDay(new Date(parseDay(p.watered).getTime() + p.every * 86400000 + 43200000)) : isoDay()) : null;
const thirsty = p => { const n = nextWatering(p); return !!n && n <= isoDay(); };
const plantMeta = p => {
  const n = nextWatering(p);
  const water = !n ? '' : n <= isoDay() ? '<b class="alert">À arroser</b>' : `Arrosage ${niceDate(n)}`;
  return [esc(p.place), water].filter(Boolean).join(' · ') || 'Voir la fiche';
};
const stars = n => +n ? `<span class="stars" aria-label="${+n} sur 5">${'★'.repeat(Math.min(5, +n))}</span>` : '';
const TRIP = { envie: 'Une envie', prevu: 'Prévu', souvenir: 'Souvenir' };
const PROJECT = { idee: 'Idée', encours: 'En cours', fini: 'Terminé' };
const MOVIE = { avoir: 'À voir', encours: 'En cours', vu: 'Vu' };

/* ---------- Pages ---------- */
const PAGES = {};

PAGES.accueil = () => {
  const s = settings();
  const now = new Date();
  const h = now.getHours();
  const hello = h < 5 ? 'Douce nuit' : h < 18 ? 'Bonjour' : 'Bonsoir';
  const dayNum = Math.floor(parseDay(isoDay()).getTime() / 86400000);
  const md = isoDay().slice(5);
  const word = md >= '12-24' && md <= '12-26' ? 'Joyeux Noël ! Que la maison soit pleine de lumière et de rires.' : WARM_WORDS[dayNum % WARM_WORDS.length];

  const today = [];
  const tasks = Store.all('task').filter(t => !t.done && t.date && t.date <= isoDay());
  if (tasks.length) today.push(['maison/taches', 'maison', tasks.length === 1 ? esc(tasks[0].title) : `${tasks.length} tâches à faire`]);
  const plants = Store.all('plant').filter(thirsty);
  if (plants.length) today.push(['jardin', 'goutte', plants.length === 1 ? `Arroser : ${esc(plants[0].title)}` : `${plants.length} plantes à arroser`]);
  const courses = Store.all('course').filter(c => !c.done).length;
  if (courses) today.push(['maison/courses', 'panier', `${courses} article${courses > 1 ? 's' : ''} sur la liste de courses`]);
  const trip = Store.all('trip').filter(t => t.status === 'prevu' && t.date && t.date >= isoDay()).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (trip) {
    const d = daysBetween(isoDay(), trip.date);
    today.push([`voyages/voir/${trip.id}`, 'voyages', d === 0 ? `C'est le grand départ : ${esc(trip.title)} !` : `${esc(trip.title)} dans ${d} jour${d > 1 ? 's' : ''}`]);
  }

  const fight = nextFight();
  if (fight) {
    const d = daysBetween(isoDay(), fight.date);
    today.push(['bond/dakota', 'bond', d === 0 ? `Dakota combat aujourd'hui : ${esc(fight.title)}` : `Combat de Dakota dans ${d} jour${d > 1 ? 's' : ''}`]);
  }
  const moves = weekActivities().length;
  if (moves) today.push(['mondor', 'mondor', `Mondor : ${moves} activité${moves > 1 ? 's' : ''} cette semaine, bravo !`]);

  const count = ['recipe', 'task', 'plant', 'project', 'movie', 'trip', 'activity', 'piece', 'record', 'treasure', 'fight'].reduce((n, t) => n + Store.all(t).length, 0);
  const last = +localStorage.getItem('lastBackup') || 0;
  const backup = count >= 5 && Date.now() - last > 30 * 86400000
    ? `<a class="reminder" href="#reglages">${icon('coeur')}<span>Pensez à faire une copie de sécurité de vos souvenirs.</span></a>` : '';

  return `<section class="hero">
      <button type="button" class="round gear" data-action="go" data-to="reglages" aria-label="Réglages">${icon('reglages')}</button>
      <p class="date">${now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1>${hello}, ${esc(s.prenoms)}</h1>
      <p class="word">${word}</p>
    </section>
    <section class="corners" aria-label="Vos coins à vous">${CORNERS.map(x =>
      `<a class="tile ${x.key}" href="#${x.key}"><span class="badge">${icon(x.key)}</span><strong>${x.label}</strong><small>${x.sub}</small></a>`).join('')}</section>
    <section class="tiles" aria-label="Rubriques">${SECTIONS.map(x =>
      `<a class="tile ${x.key}" href="#${x.key}"><span class="badge">${icon(x.key)}</span><strong>${x.label}</strong><small>${x.sub}</small></a>`).join('')}</section>
    <section class="today"><h2>Aujourd'hui</h2>
      ${today.length ? `<ul>${today.map(([to, ic, text]) => `<li><a href="#${to}">${icon(ic)}<span>${text}</span></a></li>`).join('')}</ul>`
        : '<p class="calm">Rien d\'urgent. Profitez bien de votre journée.</p>'}
      ${backup}
    </section>`;
};

PAGES.maison = (tab = 'taches') => {
  if (!['taches', 'courses', 'notes'].includes(tab)) tab = 'taches';
  let body;
  if (tab === 'taches') {
    const all = Store.all('task');
    const todo = all.filter(t => !t.done).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.createdAt - b.createdAt);
    const done = all.filter(t => t.done).sort((a, b) => b.updatedAt - a.updatedAt);
    const meta = t => [t.date && (t.date < isoDay() && !t.done ? `<b class="alert">Prévu ${niceDate(t.date)}</b>` : niceDate(t.date)), esc(t.who)].filter(Boolean).join(' · ');
    body = quickAdd('task', 'Une chose à faire…') +
      `<p class="aside">${btn('new', 'Ajouter avec une date', 'plus', 'soft', 'data-type="task"')}</p>` +
      (todo.length ? `<ul class="list">${todo.map(t => checkRow(t, meta(t))).join('')}</ul>` : empty('maison', 'Rien à faire pour le moment. Bravo !')) +
      (done.length ? `<details><summary>Déjà fait (${done.length})</summary><ul class="list">${done.map(t => checkRow(t)).join('')}</ul>${btn('clear', 'Effacer les tâches faites', 'supprimer', 'soft', 'data-type="task"')}</details>` : '');
  } else if (tab === 'courses') {
    const all = Store.all('course').sort((a, b) => !!a.done - !!b.done || a.createdAt - b.createdAt);
    body = quickAdd('course', 'Pain, lait, œufs…') +
      (all.length ? `<ul class="list">${all.map(c => checkRow(c)).join('')}</ul>` : empty('panier', 'La liste de courses est vide.')) +
      (all.some(c => c.done) ? btn('clear', 'Retirer les articles cochés', 'supprimer', 'soft', 'data-type="course"') : '');
  } else {
    const all = Store.all('note').sort(byDate);
    body = addBtn('note', 'Nouveau pense-bête') + (all.length
      ? `<div class="notes">${all.map(n => `<article class="note"><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><div>${rowTools(n.id)}</div></article>`).join('')}</div>`
      : empty('maison', 'Notez ici un code, un numéro utile, une date à retenir…'));
  }
  return pageHead('maison') + tabs('maison', tab, [['taches', 'Tâches'], ['courses', 'Courses'], ['notes', 'Pense-bêtes']]) + body;
};

PAGES.jardin = () => {
  const all = Store.all('plant').sort((a, b) => thirsty(b) - thirsty(a) || byTitle(a, b));
  return pageHead('jardin') +
    `<aside class="tip"><strong>Ce mois-ci au jardin</strong><p>${GARDEN_TIPS[new Date().getMonth()]}</p></aside>` +
    addBtn('plant', 'Ajouter une plante') +
    (all.length ? `<div class="grid">${all.map(p => card('jardin', p, 'jardin', plantMeta(p),
      thirsty(p) ? btn('water', 'C\'est arrosé', 'goutte', 'water', `data-id="${p.id}"`) : '')).join('')}</div>`
      : empty('jardin', 'Ajoutez votre première plante : l\'application vous dira quand l\'arroser.'));
};

// Recherche et filtre des recettes (gardés pendant la visite)
const recipeFilter = { q: '', cat: 'Toutes' };
const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe');
function recipeCards() {
  const q = plain(recipeFilter.q);
  const list = Store.all('recipe')
    .filter(r => recipeFilter.cat === 'Toutes' || (recipeFilter.cat === 'Favorites' ? r.favorite : r.cat === recipeFilter.cat))
    .filter(r => plain(r.title + ' ' + r.ingredients).includes(q))
    .sort(byTitle);
  return list.length ? `<div class="grid">${list.map(r => card('cuisine', r, 'cuisine',
    [esc(r.cat), esc(r.time), r.favorite ? '<span class="fav">♥ Favorite</span>' : ''].filter(Boolean).join(' · '))).join('')}</div>`
    : empty('cuisine', Store.all('recipe').length ? 'Aucune recette ne correspond.' : 'Votre carnet de recettes attend sa première page.');
}

PAGES.cuisine = () => pageHead('cuisine') +
  `<div class="actions">${addBtn('recipe', 'Ajouter une recette')}${btn('random', 'Qu\'est-ce qu\'on mange ?', 'de', 'soft big', 'data-type="recipe"')}</div>
  <input type="search" id="search" class="search" placeholder="Chercher une recette ou un ingrédient" aria-label="Chercher une recette" value="${esc(recipeFilter.q)}">
  <div class="filters">${['Toutes', 'Favorites', 'Entrée', 'Plat', 'Dessert', 'Autre'].map(c =>
    `<button type="button" data-action="filter" data-value="${c}" aria-pressed="${recipeFilter.cat === c}">${c}</button>`).join('')}</div>
  <div id="results">${recipeCards()}</div>`;

const todoItems = p => p.checklist || [];
PAGES.bricolage = (tab = 'encours') => {
  if (!PROJECT[tab]) tab = 'encours';
  const all = Store.all('project');
  const list = all.filter(p => p.status === tab).sort(byDate);
  return pageHead('bricolage') + addBtn('project', 'Nouveau projet') +
    tabs('bricolage', tab, [['encours', 'En cours'], ['idee', 'Idées'], ['fini', 'Terminés']].map(([k, l]) => [k, `${l} (${all.filter(p => p.status === k).length})`])) +
    (list.length ? `<div class="grid">${list.map(p => {
      const t = todoItems(p), n = t.filter(x => x.done).length;
      return card('bricolage', p, 'bricolage', t.length ? `${n} sur ${t.length} fait${n > 1 ? 's' : ''}<progress max="${t.length}" value="${n}"></progress>` : PROJECT[p.status]);
    }).join('')}</div>` : empty('bricolage', 'Aucun projet ici pour le moment.'));
};

PAGES.films = (tab = 'avoir') => {
  if (!['avoir', 'encours', 'vu', 'favoris'].includes(tab)) tab = 'avoir';
  const list = Store.all('movie').filter(m => tab === 'favoris' ? m.favorite : m.status === tab).sort(byDate);
  return pageHead('films') +
    `<div class="actions">${addBtn('movie', 'Ajouter un titre')}${btn('random', 'On regarde quoi ce soir ?', 'de', 'soft big', 'data-type="movie"')}</div>` +
    tabs('films', tab, [['avoir', 'À voir'], ['encours', 'En cours'], ['vu', 'Vus'], ['favoris', '♥ Favoris']]) +
    (list.length ? `<div class="grid">${list.map(m => card('films', m, 'films',
      [esc(m.kind), esc(m.where), stars(m.rating), m.favorite && '<span class="fav">♥</span>'].filter(Boolean).join(' · '))).join('')}</div>`
      : empty('films', 'Rien dans cette liste pour le moment.'));
};

PAGES.voyages = (tab = 'tous') => {
  if (!TRIP[tab]) tab = 'tous';
  const list = Store.all('trip').filter(t => tab === 'tous' || t.status === tab).sort(byDate);
  return pageHead('voyages') + addBtn('trip', 'Ajouter une destination') +
    tabs('voyages', tab, [['tous', 'Tout'], ['envie', 'Envies'], ['prevu', 'Prévus'], ['souvenir', 'Souvenirs']]) +
    (list.length ? `<div class="grid">${list.map(t => card('voyages', t, 'voyages', [TRIP[t.status], niceDate(t.date)].filter(Boolean).join(' · '))).join('')}</div>`
      : empty('voyages', 'Où aimeriez-vous aller ? Notez-le ici.'));
};

/* ---------- Les coins de Mondor et Bond ---------- */
function weekActivities() {
  const d = new Date();
  d.setDate(d.getDate() - (d.getDay() + 6) % 7); // lundi
  const monday = isoDay(d);
  return Store.all('activity').filter(a => a.date >= monday && a.date <= isoDay());
}
const nextFight = () => Store.all('fight').filter(f => f.date >= isoDay()).sort((a, b) => a.date.localeCompare(b.date))[0];
const itemRow = (it, meta) => `<li class="row"><div class="grow"><strong>${esc(it.title)}</strong>${meta ? `<small>${meta}</small>` : ''}</div>${rowTools(it.id)}</li>`;

PAGES.mondor = (tab = 'bouger') => {
  if (tab !== 'piano') tab = 'bouger';
  let body;
  if (tab === 'bouger') {
    const week = weekActivities();
    const history = Store.all('activity').sort((a, b) => b.date.localeCompare(a.date) || byDate(a, b)).slice(0, 10);
    body = `<h2>Qu'avez-vous fait aujourd'hui ?</h2><div class="moves">${ACTIVITIES.map(k => {
      const n = week.filter(a => a.title === k).length;
      return `<button type="button" class="move" data-action="activity" data-kind="${k}"><strong>${k}</strong><small>${n} fois cette semaine</small></button>`;
    }).join('')}</div>` + (history.length ? `<h2>Dernières séances</h2><ul class="list">${history.map(a => `<li class="row">
      <div class="grow"><strong>${esc(a.title)}</strong><small>${niceDate(a.date)}</small></div>
      <button type="button" class="round" data-action="delete" data-id="${a.id}" aria-label="Supprimer">${icon('supprimer')}</button></li>`).join('')}</ul>` : '');
  } else {
    const list = Store.all('piece').sort(byTitle);
    const label = { envie: 'À apprendre', encours: 'En travail', acquis: 'Je le joue !' };
    body = addBtn('piece', 'Ajouter un morceau') + (list.length
      ? `<ul class="list">${list.map(p => itemRow(p, [label[p.status], esc(p.notes)].filter(Boolean).join(' · '))).join('')}</ul>`
      : empty('mondor', 'Notez les morceaux que vous aimez jouer ou que vous voulez apprendre.'));
  }
  return pageHead('mondor') + tabs('mondor', tab, [['bouger', 'Sport et danse'], ['piano', 'Mon piano']]) + body +
    `<div class="actions"><a class="btn soft big" href="#cuisine">${icon('cuisine')} Mes recettes</a><a class="btn soft big" href="#jardin">${icon('jardin')} Mon jardin</a></div>`;
};

PAGES.bond = (tab = 'ecoute') => {
  if (!['ecoute', 'collection', 'dakota'].includes(tab)) tab = 'ecoute';
  let body;
  if (tab === 'ecoute') {
    const list = Store.all('record').sort(byDate);
    body = addBtn('record', 'Noter une écoute') + (list.length
      ? `<div class="grid">${list.map(r => card('bond', r, 'bond', [esc(r.artist), BASS[r.bass], stars(r.rating)].filter(Boolean).join(' · '))).join('')}</div>`
      : empty('bond', 'Gardez la trace de vos vinyles, du son et de vos meilleurs réglages.'));
  } else if (tab === 'collection') {
    const list = Store.all('treasure').sort(byDate);
    body = addBtn('treasure', 'Ajouter un modèle') + (list.length
      ? `<div class="grid">${list.map(t => card('bond', t, 'bond', [esc(t.cat), OWN[t.status]].filter(Boolean).join(' · '))).join('')}</div>`
      : empty('bond', 'Motos, belles voitures, montres, matériel Hi-Fi : gardez ici celles qui vous font rêver.'));
  } else {
    const all = Store.all('fight');
    const next = all.filter(f => f.date >= isoDay()).sort((a, b) => a.date.localeCompare(b.date));
    const past = all.filter(f => f.date < isoDay()).sort((a, b) => b.date.localeCompare(a.date));
    const rows = list => `<ul class="list">${list.map(f => itemRow(f, [niceDate(f.date), esc(f.notes)].filter(Boolean).join(' · '))).join('')}</ul>`;
    body = `<div class="actions">${addBtn('fight', 'Noter un combat')}<a class="btn soft big" href="https://www.youtube.com/results?search_query=Dakota+Ditcheva" target="_blank" rel="noopener noreferrer">${icon('films')} Ses vidéos sur YouTube</a></div>` +
      (next.length ? `<h2>À ne pas manquer</h2>${rows(next)}` : empty('bond', 'Quand le prochain combat de Dakota Ditcheva est annoncé, notez sa date : le compte à rebours s\'affichera à l\'accueil.')) +
      (past.length ? `<h2>Combats passés</h2>${rows(past)}` : '');
  }
  return pageHead('bond') + tabs('bond', tab, [['ecoute', 'Mon son'], ['collection', 'Mécaniques et montres'], ['dakota', 'Dakota']]) + body;
};

/* ---------- Fiches détaillées ---------- */
const paragraph = (title, text) => text ? `<h2>${title}</h2><p class="pre">${esc(text)}</p>` : '';
const favButton = it => btn('favorite', it.favorite ? 'Dans les favoris' : 'Ajouter aux favoris', 'coeur', it.favorite ? 'soft on' : 'soft', `data-id="${it.id}" aria-pressed="${!!it.favorite}"`);

const DETAILS = {
  jardin: { type: 'plant', body: p => `<p class="meta">${plantMeta(p)}</p>
    <div class="actions">${btn('water', 'Je viens d\'arroser', 'goutte', 'water big', `data-id="${p.id}"`)}</div>
    <p>${p.watered ? `Dernier arrosage : ${niceDate(p.watered)}.` : ''} ${p.planted ? `Plantée : ${niceDate(p.planted)}.` : ''}</p>
    ${paragraph('Notes', p.notes)}` },
  cuisine: { type: 'recipe', body: r => {
    const ing = lines(r.ingredients), steps = lines(r.steps);
    return `<p class="meta">${[esc(r.cat), esc(r.time), r.servings && `${esc(r.servings)} personnes`].filter(Boolean).join(' · ')}</p>
      <div class="actions">${favButton(r)}${ing.length ? btn('shop', 'Ajouter aux courses', 'panier', 'soft', `data-id="${r.id}"`) : ''}</div>
      ${ing.length ? `<h2>Ingrédients</h2><ul class="ingredients">${ing.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      ${steps.length ? `<h2>Préparation</h2><ol class="steps">${steps.map(i => `<li>${esc(i)}</li>`).join('')}</ol>` : ''}`;
  } },
  bricolage: { type: 'project', body: p => `<p class="meta">${[PROJECT[p.status], p.budget && `Budget : ${esc(p.budget)} €`].filter(Boolean).join(' · ')}</p>
    ${todoItems(p).length ? `<h2>Étapes et matériel</h2><ul class="list">${todoItems(p).map((x, i) => `<li class="row ${x.done ? 'done' : ''}">
      <button type="button" class="check" data-action="step" data-id="${p.id}" data-i="${i}" aria-pressed="${!!x.done}" aria-label="Cocher : ${esc(x.title)}">${icon('coche')}</button>
      <div class="grow"><strong>${esc(x.title)}</strong></div></li>`).join('')}</ul>` : ''}
    ${paragraph('Notes', p.notes)}` },
  films: { type: 'movie', body: m => `<p class="meta">${[esc(m.kind), MOVIE[m.status], esc(m.where), stars(m.rating)].filter(Boolean).join(' · ')}</p>
    <div class="actions">${favButton(m)}${m.status !== 'vu' ? btn('seen', 'Nous l\'avons vu', 'coche', 'soft', `data-id="${m.id}"`) : ''}</div>
    ${paragraph('Notes', m.notes)}` },
  bond: { type: 'record', body: r => `<p class="meta">${[esc(r.artist), BASS[r.bass], stars(r.rating)].filter(Boolean).join(' · ')}</p>
    ${paragraph('Écouté sur', r.system)}${paragraph('Impressions et réglages', r.notes)}`,
    other: { treasure: t => `<p class="meta">${[esc(t.cat), OWN[t.status]].filter(Boolean).join(' · ')}</p>${paragraph('Notes', t.notes)}` } },
  voyages: { type: 'trip', body: t => `<p class="meta">${[TRIP[t.status], niceDate(t.date)].filter(Boolean).join(' · ')}</p>
    ${paragraph('Notes et souvenirs', t.notes)}` }
};

function detailPage(route, id) {
  const def = DETAILS[route];
  const it = def && Store.get(id);
  if (!it) return null;
  const body = it.type === def.type ? def.body : def.other?.[it.type];
  if (!body) return null;
  const photos = (it.photos || []).filter(isPhoto);
  return `<button type="button" class="btn soft back" data-action="back" data-to="${route}">${icon('retour')} Retour</button>
    <article class="detail ${route}">
      ${photos.length ? `<div class="gallery">${photos.map((src, i) => `<button type="button" data-action="zoom" data-id="${it.id}" data-i="${i}" aria-label="Agrandir la photo ${i + 1}"><img src="${src}" alt=""></button>`).join('')}</div>` : ''}
      <h1>${esc(it.title)}</h1>
      ${body(it)}
      <footer>${btn('edit', 'Modifier', 'modifier', 'soft', `data-id="${it.id}"`)}${btn('delete', 'Supprimer', 'supprimer', 'danger', `data-id="${it.id}"`)}</footer>
    </article>`;
}

PAGES.reglages = () => {
  const s = settings();
  const size = localStorage.getItem('textSize') || '1';
  const last = +localStorage.getItem('lastBackup');
  return `<button type="button" class="btn soft back" data-action="go" data-to="accueil">${icon('retour')} Accueil</button>
    <header class="page-head"><span class="badge">${icon('reglages')}</span><div><h1>Réglages</h1><p>Personnaliser et protéger vos données</p></div></header>
    <section class="panel"><h2>Taille du texte</h2><div class="filters">${[['1', 'Normale'], ['1.12', 'Grande'], ['1.25', 'Très grande']].map(([v, l]) =>
      `<button type="button" data-action="size" data-value="${v}" aria-pressed="${size === v}">${l}</button>`).join('')}</div></section>
    <section class="panel"><h2>Copie de sécurité</h2>
      <p>Vos informations sont gardées <strong>sur cet appareil uniquement</strong>. Faites une copie de temps en temps, et rangez le fichier ailleurs (e-mail, clé USB, nuage).</p>
      <p>${last ? `Dernière copie : ${niceDate(isoDay(new Date(last)))}.` : 'Aucune copie faite pour le moment.'}</p>
      <div class="actions">${btn('export', 'Faire une copie', 'coche', 'primary big')}
      <label class="btn soft big file">${icon('retour')} Reprendre une copie<input type="file" id="import" accept=".json,application/json"></label></div></section>
    <section class="panel"><h2>Mettre l'application sur l'écran d'accueil</h2>
      <p><strong>iPhone, iPad :</strong> ouvrez le site dans Safari, touchez le bouton Partager, puis « Sur l'écran d'accueil ».</p>
      <p><strong>Android :</strong> dans Chrome, touchez les trois points, puis « Ajouter à l'écran d'accueil » ou « Installer l'application ».</p>
      <p><strong>Ordinateur :</strong> dans Chrome ou Edge, cliquez sur l'icône d'installation au bout de la barre d'adresse.</p></section>
    <section class="panel"><h2>Personnalisation</h2><p>Sur l'accueil : « ${esc(s.prenoms)} ».</p>
      <div class="actions">${btn('names', 'Changer les prénoms', 'modifier', 'soft')}${btn('letter', 'Relire le petit mot', 'coeur', 'soft')}</div></section>`;
};
