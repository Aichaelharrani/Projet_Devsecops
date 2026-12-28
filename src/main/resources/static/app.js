const $ = s => document.querySelector(s);
const names = { TODO: 'À faire', DOING: 'En cours', DONE: 'Terminée' };
let auth = null, editId = null; // identifiants gardés en mémoire seulement

async function api(path = '', method = 'GET', body) {
  const r = await fetch('/api/tasks' + path, {
    method, credentials: 'omit',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const errors = { 400: 'Données invalides.', 401: 'Utilisateur ou mot de passe incorrect.',
                   403: 'Action réservée à l’administrateur.', 404: 'Tâche introuvable.' };
  if (!r.ok) throw new Error(errors[r.status] || 'Erreur du serveur.');
  return r.status === 204 ? null : r.json();
}
const run = async f => {
  $('#msg').textContent = '';
  try { await f(); } catch (e) { $('#msg').textContent = e.message; }
};
function el(tag, text) { const e = document.createElement(tag); e.textContent = text; return e; } // anti-XSS
function button(text, action) {
  const b = el('button', text); b.className = 'alt'; b.onclick = () => run(action); return b;
}
async function load() {
  const tasks = await api();
  $('#list').replaceChildren(...tasks.map(t => {
    const li = el('li', ''); li.className = t.status;
    li.append(el('strong', t.title), el('div', t.description || ''), el('small', names[t.status] + ' '),
      button('Modifier', () => {
        const f = $('#task').elements; editId = t.id;
        f.title.value = t.title; f.description.value = t.description || ''; f.status.value = t.status;
      }), ' ',
      button('Supprimer', async () => { await api('/' + t.id, 'DELETE'); await load(); }));
    return li;
  }));
  if (!tasks.length) $('#list').append(el('li', 'Aucune tâche. Ajoutez la première.'));
}
$('#login').onsubmit = e => { e.preventDefault(); run(async () => {
  const d = new FormData(e.target);
  const bytes = new TextEncoder().encode(d.get('u') + ':' + d.get('p'));
  auth = 'Basic ' + btoa(String.fromCharCode(...bytes));
  await load();
  e.target.reset(); e.target.hidden = true; $('#app').hidden = false; $('#logout').hidden = false;
}); };
$('#task').onsubmit = e => { e.preventDefault(); run(async () => {
  await api(editId ? '/' + editId : '', editId ? 'PUT' : 'POST', Object.fromEntries(new FormData(e.target)));
  e.target.reset(); await load();
}); };
$('#task').onreset = () => { editId = null; };
$('#logout').onclick = () => location.reload();
