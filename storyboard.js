const $ = selector => document.querySelector(selector);
const icons = {
  book: '<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
  printer: '<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zM17 11.5h1"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  film: '<path d="M3 10h18v10H3zM3 10 2 6l18-4 1 4zM7 5l4 3m2-4 4 3"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-3 0h6"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  chat: '<path d="M5 4h14q2 0 2 2v10q0 2-2 2H9l-6 4V6q0-2 2-2Z"/><path d="M8 9h8m-8 4h5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 14-5-5L4 21"/>',
  grid: [3,14].map(x=>[3,14].map(y=>`<rect x="${x}" y="${y}" width="7" height="7" rx="1"/>`).join('')).join(''),
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  zoom: '<path d="M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7"/>',
  check: '<path d="m4 12 5 5L20 6"/>'
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
const detail = $('#detail'), zoom = $('#zoom');
const shots = scenes.flatMap(scene => scene.shots);
let current = 0, format = 'h';
const done = new Set();
// Keep the original location identifiers for existing media and saved takes.
const mediaId = scene => scene.mediaId ?? scene.id;
function storageKey(key) {
  const scene = scenes.find(s => s.id === key.slice(0,2));
  return 'umsha40' + mediaId(scene) + key.slice(2);
}
for (const shot of shots) {
  for (const suffix of ['H','V']) {
    const key = shot.id + suffix;
    try { if (localStorage.getItem(storageKey(key))==='1') done.add(key); } catch {}
  }
}
function updateProgress() {
  $('#progress').textContent = `${done.size} de 44 tomas listas`;
  $('progress').value = done.size;
  scenes.forEach((s,i) => {
    const count = s.shots.reduce((n,t) => n + done.has(t.id+'H') + done.has(t.id+'V'), 0);
    const badge = $('#mark'+i);
    badge.hidden = !count;
    badge.innerHTML = count === s.shots.length*2 ? icon('check')+' Lista' : count+'/'+s.shots.length*2;
  });
}
$('#places').innerHTML = scenes.map((s,i) => `
  <button class="card" data-scene="${i}" id="s${s.id}">
    <span class="photo">
      <img src="assets/${mediaId(s)}.webp" alt="">
      <b>${s.id}</b><small id="mark${i}" hidden></small><time>${s.time}</time>
    </span>
    <span class="caption">
      <strong>${s.place}</strong>
      <span>${s.name} <i></i> ${s.shots.length} planos</span>
    </span>${icon('arrow')}
  </button>`).join('');
updateProgress();
$('#lines').innerHTML = scenes.map((s,i) => {
  const t = s.shots.find(t => t.line);
  return t ? `<button class="line" data-scene="${i}"><time>${t.time}</time><span>${t.voice}<strong>${t.line}</strong></span><span>${s.place}</span>${icon('arrow')}</button>` : '';
}).join('');
function photo(file,label) {
  return `<button class="enlarge" data-photo="${file}" aria-label="Ampliar: ${label}"><img src="assets/${file}" alt="${label}">${icon('zoom')}</button>`;
}
$('#refs').innerHTML = `
  <article>${photo('umsha.jpg','Ronda alrededor de la umsha')}<h2>La ronda de la umsha</h2><p>Referencia para la escena 08. Coloca la cámara a la altura de la cintura y separa las siluetas contra la luz. En el cierre, el grupo se aleja en parejas.</p></article>
  <article>${photo('medalla.jpg','Medalla del Umsha Run Fest 6K')}<h2>Medalla · Barrio de Consuelo</h2><p>Referencia de identidad para la placa final. Prioriza el nombre de la carrera, la distancia y la fecha. Mantén la dirección de inscripción visible durante cuatro segundos.</p></article>`;
const tabs = document.querySelectorAll('[data-tab]');
tabs.forEach(button => button.onclick = () => {
  tabs.forEach(tab => {
    tab.setAttribute('aria-pressed', tab === button);
    $('#'+tab.dataset.tab).hidden = tab !== button;
  });
  $('.views').hidden = button.dataset.tab !== 'places';
});
const views = document.querySelectorAll('.views button');
views.forEach(button => button.onclick = () => {
  views.forEach(view => view.setAttribute('aria-pressed', view === button));
  $('#places').classList.toggle('list', button.dataset.icon === 'list');
});

// Each sheet holds four locations, one row of three frames per location.
function sketch(i,j) {
  const title = scenes[i].shots[j].title;
  const index = Number(mediaId(scenes[i])) - 1;
  const row = index % 4;
  return `<span class="frame"><img src="assets/planos${index<4?1:2}.png" alt="${title}" style="left:-${j*100}%;top:-${row*100}%;--origin:${(j+.5)*100/3}% ${(row+.5)*25}%"></span>`;
}
function take(t,suffix) {
  const id = t.id+suffix;
  return `<label><input type="checkbox" data-key="${id}" ${done.has(id)?'checked':''}>${suffix==='H'?'16:9':'9:16'}</label>`;
}
function cameraPlan(t) {
  const angle = t.camera.match(/giro (\d+)°/);
  const rotation = angle ? -Number(angle[1]) : 0;
  const pov = !angle;
  const subject = pov ? 'Trayecto' : t.id === '01-A' ? 'Campo' : 'Sujeto';
  return `<details class="diagram">
    <summary>Posición de cámara</summary>
    <svg viewBox="0 0 300 152" role="img" aria-label="Vista superior: ${t.camera}">
      <circle cx="78" cy="76" r="54" stroke="var(--edge)" stroke-dasharray="3 4" fill="none"/>
      <g transform="translate(78 76) rotate(${rotation})">
        <path d="M0 48 -19 -5H19Z" fill="var(--accent)" opacity=".2"/>
        <path d="M-9 48h18v12H-9zM-5 42h10v5H-5z" fill="var(--accent)" stroke="var(--ink)"/>
      </g>
      ${pov ? '<path d="M78 104V29m-7 7 7-7 7 7" stroke="#222" stroke-width="2" fill="none"/>' :
        '<ellipse cx="78" cy="76" rx="16" ry="6" fill="#aaa"/><circle cx="78" cy="76" r="9"/><path d="M73 87h10l-5 7z"/>'}
      <g font-size="12" fill="currentColor">
        <text x="155" y="35" font-weight="700">Vista superior</text>
        <text x="155" y="59">${subject} ${pov?'↑':'↓'}</text>
        <text x="155" y="82" fill="var(--ink)">${pov?'Cámara de pecho':'Cámara · '+angle[0]}</text>
        <text x="155" y="105">Inclinación ${t.camera.split(' · ')[0]}</text>
      </g>
    </svg>
  </details>`;
}
function shotCard(t,i,j) {
  return `<section class="shot">
    <div class="row shot-title"><b>${t.id}</b><time>${t.time}</time></div>
    <button class="enlarge" data-frame="${j}" aria-label="Ampliar plano ${t.id}">${sketch(i,j)}${icon('zoom')}</button>
    <h3>${t.title.split(' · ')[1]}</h3>
    <small>${t.title.split(' · ')[0]} · ${t.camera}</small>
    ${cameraPlan(t)}
    <p>${t.action}</p>
    <p class="h"><b>16:9</b> ${t.h}</p><p class="v"><b>9:16</b> ${t.v}</p>
    <p><b>Audio y edición</b> ${t.audio}</p>
    <div class="checks">Listas ${take(t,'H')}${take(t,'V')}</div>
  </section>`;
}
function sceneContent(s,i) {
  const voice = s.shots.find(t=>t.line);
  return `<div class="intro">
    ${photo(mediaId(s)+'.webp',s.place)}
    <div><h2 id="title-${i}">${s.place}</h2><p><b>${s.name}.</b> ${s.direction}</p>
    ${voice ? `<blockquote><small>${voice.id} · ${voice.voice} · ${voice.time}</small>${voice.line}</blockquote>` : '<blockquote>Sin diálogo · Música y sonido ambiente</blockquote>'}</div>
  </div>
  <div class="row plan"><h3>Planos (${s.shots.length})</h3>
    <div class="switch"><button data-format="h">Horizontal 16:9</button><button data-format="v">Vertical 9:16</button></div>
  </div>
  <div class="shots">${s.shots.map((t,j)=>shotCard(t,i,j)).join('')}</div>`;
}
function setFormat(value) {
  format = value;
  detail.dataset.format = value;
  detail.querySelectorAll('button[data-format]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.format===value));
}
const closeButton = `<button class="close" aria-label="Cerrar">${icon('close')}</button>`;
function openScene(i) {
  if (!scenes[i]) return;
  current = i;
  const s = scenes[i];
  detail.innerHTML = `<div class="dialogbar row"><b id="dialog-title">Escena ${s.id} / 08</b><time>${s.time}</time>
    <button data-scene="${i-1}" aria-label="Escena anterior" ${i===0?'disabled':''}>${icon('prev')}</button>
    <button data-scene="${i+1}" aria-label="Escena siguiente" ${i===7?'disabled':''}>${icon('next')}</button>${closeButton}</div>
    <div class="content">${sceneContent(s,i)}</div>`;
  setFormat(format);
  if (!detail.open) detail.showModal();
  detail.querySelector('.close').focus({preventScroll:true});
  detail.scrollTop = 0;
}
detail.onchange = ({target}) => {
  const key = target.dataset.key;
  if (!key) return;
  if (target.checked) done.add(key); else done.delete(key);
  try { localStorage.setItem(storageKey(key),target.checked?'1':'0'); } catch {}
  updateProgress();
};
const guide = `<div class="notes">${notes.map(n=>`<h3>${n.name}</h3><p>${n.body}</p>`).join('')}
<h3>Cómo leer la cámara</h3><p>La inclinación parte del horizonte: + apunta arriba y − abajo. El giro se mide desde el frente del corredor: 0° frontal, 90° de perfil y 180° desde atrás. Ajusta la distancia y la altura al terreno y al elenco.</p>
<h3>Control de tomas</h3><p>Marca cada formato por separado después de revisar el material. El avance se guarda en este navegador. La impresión incluye ambos encuadres.</p></div>`;
$('#guide').onclick = () => {
  detail.innerHTML = `<div class="dialogbar row"><b id="dialog-title">Notas de rodaje</b>${closeButton}</div>${guide}`;
  detail.showModal();
  detail.scrollTop = 0;
};
document.addEventListener('click', e=>{
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (b.classList.contains('close')) b.closest('dialog').close();
  if (d.scene !== undefined) openScene(Number(d.scene));
  if (d.format) setFormat(d.format);
  if (d.photo || d.frame !== undefined) {
    const j=Number(d.frame);
    const caption=d.photo ? b.querySelector('img').alt : scenes[current].shots[j].title;
    zoom.innerHTML = `<div class="dialogbar row">${caption}${closeButton}</div>` +
      (d.photo ? `<img src="assets/${d.photo}" alt="${caption}">` : sketch(current,j));
    zoom.showModal();
  }
});
for (const modal of [detail,zoom]) modal.onclick = e=>{
  if (e.target!==modal) return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
};
detail.onkeydown = e=>{
  if(!detail.querySelector('.shots')) return;
  if(e.key==='ArrowLeft') openScene(current-1);
  if(e.key==='ArrowRight') openScene(current+1);
};
$('#print').onclick = () => window.print();
window.onbeforeprint = () => {
  $('#paper').innerHTML = scenes.map((s,i)=>`<article><b>UMSHA RUN FEST 6K · 24 ENE 2027 / Escena ${s.id} · ${s.time}</b>${sceneContent(s,i)}</article>`).join('') + '<article><h2>Notas de rodaje</h2>'+guide+'</article>';
};
window.onafterprint = () => $('#paper').replaceChildren();
if (/^#s0[1-8]$/.test(location.hash)) openScene(Number(location.hash.slice(2))-1);
