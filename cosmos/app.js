'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const paths = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  library:'<rect x="4" y="4" width="5" height="16" rx="1"/><path d="M12 4v16m3-15 4-1 4 15-4 1z"/>',
  path:'<path d="M6 20c0-7 12-1 12-9 0-4-12-1-12-7"/><circle cx="6" cy="3" r="2"/><circle cx="6" cy="21" r="2"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  play:'<path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
  pause:'<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="3"/>',
  close:'<path d="m6 9 6 6 6-6"/>',
  down:'<path d="m5 9 7 7 7-7"/>',
  up:'<path d="m5 15 7-7 7 7"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  calm:'<path d="M3 8c3-5 6 5 9 0s6 5 9 0M3 16c3-5 6 5 9 0s6 5 9 0"/>',
  focus:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  confidence:'<path d="M12 3 5 6v6c0 5 7 9 7 9s7-4 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  edit:'<path d="m15 4 5 5M4 20l4-1L21 6a2.8 2.8 0 0 0-4-4L4 15z"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 8v-3"/>',
  book:'<path d="M12 6v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z"/>',
  back15:'<path d="M6 6a8 8 0 1 1-2 9M6 2v5H1"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-family="sans-serif" stroke="none" fill="currentColor">15</text>',
  forward15:'<path d="M18 6a8 8 0 1 0 2 9m-2-13v5h5"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-family="sans-serif" stroke="none" fill="currentColor">15</text>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
Object.assign(paths,{
 home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
 headphones:'<path d="M4 14v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 share:'<path d="m3 10 18-7-7 18-3-8zM11 13l10-10"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 5 5 3-3 4 4"/>',
 settings:'<path d="M3 7h18M3 17h18"/><circle cx="8" cy="7" r="3"/><circle cx="16" cy="17" r="3"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
 back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
 folder:'<path d="M3 7V4h7l3 3h8v13H3z"/>'
});
const C=window.COSMO_CONTENT;
let KEY='cosmo-web-v2',applyingAccount=false;
const uid=()=>crypto.randomUUID?.()||`${Date.now()}-${Math.random()}`;
const day=()=>new Date().toLocaleDateString('en-CA');
const dayNumber=()=>Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000);
const time=n=>`${Math.floor((Number(n)||0)/60)}:${String(Math.floor((Number(n)||0)%60)).padStart(2,'0')}`;
const dateLabel=d=>new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long'}).format(new Date(d));
const initial=()=>({profile:{name:'',reminder:'08:00',evening:'20:00'},intention:{desire:'',why:'',feeling:'',action:''},favorites:[],saved:[],steps:{},journal:[],drafts:{},playback:{position:0,listened:0,sessionId:null,recorded:false},joinedOn:day(),plus:false});
let state=initial(),storageOK=true;
try{
 const current=JSON.parse(localStorage.getItem(KEY)||'null');
 if(current){state={...state,...current,profile:{...state.profile,...current.profile},playback:{...state.playback,...current.playback}};}
 else{
  const old=JSON.parse(localStorage.getItem('auro-web-demo-v1')||'null');
  if(old){state.profile={...state.profile,...old.profile};state.intention.desire=old.intention||'';state.favorites=Array.isArray(old.favorites)?old.favorites:[];state.playback={...state.playback,...old.playback};state.plus=!!old.plus;state.journal=(old.history||[]).map(h=>({id:h.id||uid(),type:'reflexion',date:h.date,text:[h.reflection,h.action&&'Mi acción: '+h.action].filter(Boolean).join('\n\n')||'Un momento para mí',title:h.feeling||'Mi práctica',legacy:h}));}
 }
 if(typeof state.intention==='string')state.intention={desire:state.intention,why:'',action:''};
 for(const k of ['favorites','saved','journal'])if(!Array.isArray(state[k]))state[k]=[];
 state.intention={desire:'',why:'',feeling:'',action:'',...state.intention};
 if(state.contentEdition!=='2026-11-17'){
  state.journal=state.journal.map(e=>e.type==='evidencia'?{...e,type:'reflexion',legacyType:'evidencia'}:e);
  const draft=state.drafts.evidencia;
  if(draft&&(draft.text||draft.photo||draft.quality))state.journal.push({id:uid(),type:'reflexion',legacyType:'evidencia',title:draft.quality||'Mi práctica anterior',text:draft.text||'',photo:draft.photo,date:new Date().toISOString()});
  delete state.drafts.evidencia;
  state.contentEdition='2026-11-17';
  localStorage.setItem(KEY,JSON.stringify(state));
 }

 localStorage.setItem('cosmo-storage-check','1');localStorage.removeItem('cosmo-storage-check');
}catch{storageOK=false;}
let toastTimer,draftTimer,activeQuote=C.affirmations[dayNumber()%C.affirmations.length],shareBlob=null,shareQuote='';
let page='inicio',filter='all',query='',journalTab='gratitud',photoBusy=false;
let duration=190.275938,lastTime=0,lastSave=0,miniActive=!!state.playback.sessionId,resumePosition=Number(state.playback.position)||0;
const audio=$('#audio'),player=$('#player'),sheet=$('#sheet'),drawer=$('#drawer'),affirmModal=$('#affirmation-modal');
const retainedCatalog=[
 {id:'calma',title:'Un lugar dentro de ti',category:'volver',duration:'5 min',legacy:true},
 {id:'confianza',title:'Volver a confiar en ti',category:'amor',duration:'7 min',legacy:true},
 {id:'enfoque',title:'Un paso, una intención',category:'motivacion',duration:'5 min',legacy:true},
 {id:'demo',title:'La vida que estás construyendo',category:'manifestar',duration:'3:10',seconds:190.275938,src:'https://auro-momento-demo.the-bro-medi-4874.chatgpt.site/assets/auro-demo.mp3',available:true,description:'Un momento para conectar con tu intención'},
 {id:'amor',title:'Habitarme con amor',category:'amor',duration:'10:00',seconds:600,src:'https://auro-momento-demo.the-bro-medi-4874.chatgpt.site/assets/habitarme-con-amor.mp3',available:true,script:'amor',description:'Una práctica completa para habitarte con amor'},
 {id:'afirmaciones',title:'Esta es la versión de mí que elijo',category:'afirmaciones',duration:'≈3 min · loop',script:'afirmaciones'},
 {id:'manifestar',title:'Dentro de mi nueva realidad',category:'manifestar',duration:'14:01',seconds:841.84,src:'https://auro-momento-demo.the-bro-medi-4874.chatgpt.site/assets/dentro-de-mi-nueva-realidad.mp3',available:true,script:'manifestar',description:'Una visualización completa para conectar con tu nueva realidad'},
 {id:'identidad',title:'La mujer que ya eres',category:'manifestar',duration:'Visualización',script:'identidad'},
 {id:'soltar',title:'Mi deseo tiene espacio',category:'soltar',duration:'≈10 min'},
 {id:'volver',title:'Aquí regreso a mí',category:'volver',duration:'≈10 min'},
 {id:'motivacion',title:'Hoy me muevo con certeza',category:'motivacion',duration:'≈10 min'},
 {id:'camino',title:'Cuando todavía no ves el camino',category:'perspectivas',duration:'≈10 min · edición extendida'},
 ...C.legacyPerspectives.map(p=>({id:p.id,title:p.title,category:'perspectivas',duration:'Lectura breve',paragraphs:p.paragraphs,legacy:true}))
].map(c=>c.available?c:{...c,legacy:true});

const catalog=[...retainedCatalog,...C.collection,...C.perspectives.map(p=>({...p,category:'perspectivas'}))];
let currentTrack=catalog.find(c=>c.id===state.playback.trackId&&c.available)||catalog.find(c=>c.id==='demo');
state.playback.trackId=currentTrack.id;
duration=currentTrack.seconds;
if(audio.getAttribute('src')!==currentTrack.src)audio.src=currentTrack.src;
const categories=[
 {id:'general',name:'General',description:'Todos los audios disponibles en un solo lugar'},
 {id:'amor',name:'Amor propio',description:'Reconoce tu valor y fortalece la manera en que te miras, te hablas y te eliges',art:'photo',color:'red'},
 {id:'afirmaciones',name:'Afirmaciones',description:'Dale fuerza a tu diálogo interior con palabras de confianza, merecimiento y expansión',art:'0',color:'amber'},
 {id:'manifestar',name:'Manifestar',description:'Dale vida a tu visión. Conecta con tu yo futuro y con lo que deseas experimentar',art:'orb',color:'purple'},
 {id:'soltar',name:'Dejar ir',description:'Afloja el control sobre el cómo y el cuándo. Haz espacio para confiar mientras avanzas',art:'3',color:'red'},
 {id:'volver',name:'Volver a mí',description:'Baja el ritmo, suelta tensión y vuelve al presente',art:'2',color:'blue'},
 {id:'motivacion',name:'Motivación',description:'Recuerda lo que te mueve y encuentra impulso para dar tu siguiente paso',art:'1',color:'green'},
 {id:'perspectivas',name:'Pondering',description:'Reflexiones breves para los pensamientos, emociones y momentos que atraviesas',art:'3',color:'orange'},
 {id:'favorites',name:'Favoritos',description:'Las prácticas que quieres tener cerca, listas para volver a ellas',art:'heart',color:'cream'}
];
const journalTypes={gratitud:['Gratitud','Detente en lo que valoras: lo cotidiano, lo inesperado y lo que está creciendo','Escribe tres cosas que agradeces hoy y qué significa cada una para ti'],reflexion:['Reflexión','Una pregunta para conocerte mejor y mirar tu vida desde otra perspectiva','Lee la pregunta, date un momento y escribe con honestidad. Puedes volver a tu respuesta cuando quieras'],libre:['Escritura libre','Lo que tengas dentro, como salga. Este espacio es tuyo','Escribe tus pensamientos, emociones, deseos o ideas. Comienza por lo que hoy necesita palabras']};
const prompts=[
 '',
 '¿Qué creencia estás lista para revisar? ¿Qué posibilidad puedes abrir en su lugar?',
 '¿Qué te permitirías recibir? Escribe una forma concreta de aceptar apoyo, amor o una oportunidad',
 '¿Cómo decide la versión de ti que quieres cultivar? Elige una cualidad y cómo practicarla hoy',
 '¿Qué elección de hoy está en coherencia con tu intención? ¿Qué cualidad quieres practicar?',
 '¿Qué estás intentando controlar? ¿Qué parte sí depende de ti y qué puedes dejar descansar?',
 '¿Qué agradeces de este recorrido? ¿Qué decisión quieres seguir sosteniendo?'
];
function hydrate(root=document){$$('[data-icon]',root).forEach(e=>{const label=e.textContent;e.innerHTML=icon(e.dataset.icon)+(label?`<span>${esc(label)}</span>`:'');e.removeAttribute('data-icon');});}
function toast(text){clearTimeout(toastTimer);const el=$('#toast');const top=$$('dialog[open]').at(-1);(top||document.body).append(el);el.textContent=text;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),3500);}
function save(){if(applyingAccount||window.CosmosCloud?.loading)return false;try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;window.CosmosCloud?.changed();return true;}catch{storageOK=false;toast('No se pudo guardar. Descarga tus datos o libera espacio antes de salir');return false;}}
function modal(el){if(!el.open)el.showModal();document.body.style.overflow='hidden';}
function close(el){if(el.open)el.close();}
function openSheet(html){close(drawer);$('#sheet-content').innerHTML=html;const title=$('#sheet-content h2');if(title)title.id='sheet-title';modal(sheet);sheet.scrollTop=0;hydrate(sheet);}
function route(next){close(drawer);close(sheet);if(location.hash==='#'+next){page=next;render();window.scrollTo({top:0,behavior:'instant'});}else location.hash=next;}
function normalizeRoute(){const h=location.hash.slice(1).split('?')[0];return ({hoy:'inicio',biblioteca:'audios',perfil:'perfil',camino:'camino'})[h]||(['inicio','audios','journal','camino','perfil','guardadas'].includes(h)?h:'inicio');}
function header(kicker,title,desc,extra=''){return `<div class="page-heading"><div><span class="eyebrow">${kicker}</span><h1>${title}</h1><p>${desc}</p></div>${extra}</div>`;}
function week(){const now=new Date(),start=new Date(now);start.setDate(now.getDate()-((now.getDay()+6)%7));return `<div class="week" aria-label="Esta semana">${['L','M','M','J','V','S','D'].map((x,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return `<span class="${d.getDate()===now.getDate()?'today':''}">${x}<b>${d.getDate()}</b></span>`;}).join('')}</div>`;}
const displayCopy=text=>text.replace(/\.$/,'');
function dailyNote(){const joined=Date.parse(state.joinedOn+'T12:00:00')||Date.now();const n=Math.max(0,Math.floor((Date.now()-joined)/86400000))%C.notes.length;return displayCopy(C.notes[n][new Date().getHours()<15?'morning':'evening']);}
function categoryMessage(id){const key=({amor:'amor',afirmaciones:'amor',manifestar:'manifestar',soltar:'soltar',volver:'soltar',motivacion:'motivacion',perspectivas:'journal'})[id];return key?`<p class="section-message">${esc(sectionMessage(key))}</p>`:'';}
function sectionMessage(key){const messages=C.messages[key]||C.messages.inicio;return displayCopy(messages[dayNumber()%messages.length]);}
function stepCards() {
  const cards=C.steps.map((step,index)=>{
    const complete=Boolean(state.steps[index]);
    const label=`PASO ${index+1}: ${step.title}${complete?', práctica guardada':''}`;
    return `<button class="step-full${complete?' complete':''}" data-action="step" data-step="${index}" aria-label="${esc(label)}">
      <span class="big-number" aria-hidden="true">0${index+1}</span>
      <span class="step-title">${esc(step.title)}</span>
      ${icon(complete?'check':'arrow')}
    </button>`;
  });
  return `<div class="step-full-list">${cards.join('')}</div>`;
}
function weeklyCard(){return `<article class="weekly-card"><span class="eyebrow">AUDIO DE LA SEMANA</span><div class="weekly-inner"><div><h3>La vida que estás construyendo</h3><span class="weekly-meta">Visualización · 3:10 · Muestra</span></div><button class="round-play" data-action="play" aria-label="Escuchar audio de la semana">${icon('play')}</button></div><a href="#audios" class="text-link">Ver playlist ${icon('arrow')}</a></article>`;}
function home(){const q=C.affirmations[dayNumber()%C.affirmations.length];return `${header(state.profile.name?'HOLA, '+esc(state.profile.name).toUpperCase():'BIENVENIDA A TU ESPACIO','Un momento para ti','Conecta con tu intención y elige tu práctica de hoy',week())}
 <section class="affirmation-hero"><img class="cinema-image" src="assets/mar-en-calma.webp" alt="Mar cristalino en calma al amanecer junto a una costa de roca clara"><div class="hero-top"><span class="eyebrow">AFIRMACIÓN DEL DÍA</span><button class="icon-btn" data-action="affirmation" aria-label="Abrir afirmación del día">${icon('arrow')}</button></div><button class="hero-quote" data-action="affirmation" aria-label="Ver afirmación en una hoja de libreta"><p>${esc(displayCopy(q))}</p></button><div class="hero-bottom"><button class="text-link" data-action="affirmation">Una nota para llevar contigo ${icon('arrow')}</button><div class="hero-actions"><button class="icon-btn" data-action="share-today" aria-label="Compartir afirmación del día">${icon('share')}</button><button class="icon-btn ${state.saved.some(x=>x.text===q)?'selected':''}" data-action="save-today" aria-label="Guardar afirmación del día" aria-pressed="${state.saved.some(x=>x.text===q)}">${icon('bookmark')}</button></div></div></section>
 <div class="home-pair"><section class="intention-card"><span class="eyebrow">MI INTENCIÓN</span><span class="intention-orbit">${icon('spark')}</span><h2>${state.intention.desire?esc(state.intention.desire):'Dale palabras a lo que deseas'}</h2><p>${state.intention.desire?state.intention.feeling?'Quiero sentir: '+esc(state.intention.feeling):'Vuelve a tu intención y dale espacio a cómo quieres sentirte':'Lo que quieres crear merece un lugar en tu día'}</p><button class="text-link" data-action="intention">${state.intention.desire?'Volver a mi intención':'Definir mi intención'} ${icon('arrow')}</button></section>${weeklyCard()}</div>
 <section><div class="section-heading"><div><h2>TU CAMINO DE ALQUIMIA</h2><p>Tu camino de manifestación en siete pasos concretos</p></div><a class="text-link" href="#camino">Ver camino ${icon('arrow')}</a></div>${stepCards()}<div class="step-progress"><span>Recórrelo a tu ritmo. Vuelve cuando quieras</span><span>${Object.keys(state.steps).length} / 7 pasos</span></div></section><div class="daily-note"><div><span class="eyebrow">PARA LLEVAR A TU DÍA</span><p>${esc(sectionMessage('inicio'))}</p></div><button class="icon-btn" data-action="section-journal" aria-label="Llevar esta reflexión al Journal">${icon('edit')}</button></div>`;}
function categoryArt(){return '';}
function categoryCount(id){return catalog.filter(c=>!c.legacy&&c.available&&(id==='general'||(id==='favorites'?state.favorites.includes(c.id):c.category===id))).length;}
function categoryGrid(){return `<div class="category-grid">${categories.map(c=>{const count=categoryCount(c.id);return `<button class="category" data-action="category" data-category="${c.id}" aria-label="${c.name}${c.id==='favorites'?', '+state.favorites.length+(state.favorites.length===1?' guardado':' guardados'):count?', '+count+' audios':', próximamente'}"><strong>${c.name}</strong><span class="category-count">${c.id==='favorites'?state.favorites.length+(state.favorites.length===1?' guardado':' guardados'):count?count+' audios':'Próximamente'}</span></button>`;}).join('')}</div>`;}
function audioRow(c){const fav=state.favorites.includes(c.id);return `<article class="audio-row"><button class="audio-row-cover ${c.available?'playable':''}" data-action="audio-detail" data-id="${c.id}" aria-label="${c.available?'Escuchar':'Ver disponibilidad de'} ${esc(c.title)}">${icon(c.available?'play':'headphones')}</button><button class="audio-row-copy" data-action="audio-detail" data-id="${c.id}"><h3>${esc(c.title)}</h3></button><span class="audio-duration${c.available?'':' pending'}">${c.available?esc(c.duration):'Próximamente'}</span><button class="icon-btn favorite-toggle ${fav?'selected':''}" data-action="favorite" data-id="${c.id}" aria-label="${fav?'Quitar de':'Guardar en'} favoritos: ${esc(c.title)}" aria-pressed="${fav}">${icon('heart')}</button></article>`;}
const fold=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function filteredCatalog(){return catalog.filter(c=>(!c.legacy||state.favorites.includes(c.id))&&(filter==='all'||filter==='general'&&c.available&&!c.legacy||filter==='favorites'&&state.favorites.includes(c.id)||c.category===filter)&&(!query||fold(c.title+' '+categories.find(x=>x.id===c.category)?.name).includes(fold(query))));}
function playlistCountLabel(){const count=filteredCatalog().length;return count+' '+(filter==='favorites'?(count===1?'guardado':'guardados'):(count===1?'práctica':'prácticas'));}
function results(){const items=filteredCatalog();return items.length?items.map(audioRow).join(''):`<div class="empty-state">${icon(filter==='favorites'?'heart':'search')}<h3>${filter==='favorites'?'Tus favoritos empiezan aquí':'No encontramos esa práctica'}</h3><p>${filter==='favorites'?'Toca el corazón de una práctica para tenerla siempre cerca':'Prueba con amor, intención o una palabra del título'}</p><button class="btn outline" data-action="reset-library">Explorar prácticas</button></div>`;}
function audioSearch(id,placeholder){return `<form class="audio-search-form" id="${id}"><label class="search">${icon('search')}<input id="audio-search" name="search" type="search" enterkeyhint="search" autocomplete="off" placeholder="${placeholder}" aria-label="Buscar audios" value="${esc(query)}"><button type="submit" aria-label="Buscar">Buscar</button></label></form>`;}
function library(){
 const category=categories.find(c=>c.id===filter);
 if(filter==='all'&&!query)return `<section class="audio-menu" aria-label="Biblioteca de audios"><div class="audio-menu-heading"><span class="eyebrow">ELIGE TU MOMENTO</span><h1>Audios</h1></div><section class="audio-feature"><div><span class="eyebrow">AUDIO DE LA SEMANA</span><h2>La vida que estás construyendo</h2><span class="weekly-meta">3:10 · Muestra</span></div><button class="round-play" data-action="play" aria-label="Reproducir audio de la semana">${icon('play')}</button></section><button class="audio-help" data-action="audio-help">Antes de escuchar ${icon('down')}</button><section class="audio-explore" aria-labelledby="explore-title"><h2 id="explore-title">Explora tus audios</h2>${categoryGrid()}${audioSearch('audio-menu-search','¿Qué necesitas hoy?')}</section></section>`;
 return `<section class="audio-playlist" aria-label="Playlist"><div class="playlist-heading"><button class="playlist-back" data-action="reset-library">Categorías</button><h1>${category?category.name:'Tu búsqueda'}</h1><span class="playlist-count" id="playlist-count">${playlistCountLabel()}</span></div>${audioSearch('audio-list-search','Buscar en esta playlist')}<div class="audio-results" id="audio-results"><div id="audio-list">${results()}</div></div></section>`;
}
function readLibraryRoute(){const params=new URLSearchParams(location.hash.split('?')[1]||'');const id=params.get('categoria');filter=categories.some(c=>c.id===id)?id:'all';query=params.get('buscar')||'';}
function goLibrary(id='all',search=''){close(drawer);close(sheet);filter=id;query=search;const params=new URLSearchParams();if(id!=='all')params.set('categoria',id);if(search)params.set('buscar',search);const hash='#audios'+(params.size?'?'+params:'');if(location.hash===hash){page='audios';render();window.scrollTo({top:0,behavior:'instant'});}else location.hash=hash;}

function entryMarkup(e){return `<article class="entry"><div class="entry-top"><span>${esc(dateLabel(e.date))} · ${journalTypes[e.type]?.[0]||'Reflexión'}</span><button class="icon-btn" data-action="delete-entry" data-id="${esc(e.id)}" aria-label="Eliminar entrada">${icon('trash')}</button></div>${e.title?`<h4>${esc(e.title)}</h4>`:''}<p>${esc(e.text)}</p>${e.photo&&e.photo.startsWith('data:image/jpeg;base64,')?`<img src="${e.photo}" alt="Foto de mi reflexión" loading="lazy">`:''}${e.legacy?.action?`<label class="field"><input type="checkbox" data-action="legacy-action" data-id="${esc(e.id)}" ${e.legacy.done?'checked':''}> Acción realizada</label>`:''}</article>`;}
function journal(){const d=state.drafts[journalTab]||{},[name,desc,instruction]=journalTypes[journalTab],entries=state.journal.filter(e=>e.type===journalTab).slice().reverse();return `${header('TU JOURNAL','Escúchate por escrito','Dale espacio a lo que sientes, descubres y deseas')}<p class="journal-guidance">Elige una pregunta, agradece algo de tu día o escribe lo que tengas dentro. Tus respuestas pueden cambiar contigo</p><section class="journal-intro"><span class="eyebrow">UN MOMENTO DE HONESTIDAD</span><h2>${esc(journalTab==='reflexion'?(displayCopy(d.prompt||dailyNote())):sectionMessage('journal'))}</h2></section><div class="journal-tabs">${Object.entries(journalTypes).map(([id,[n]])=>`<button class="tab ${id===journalTab?'active':''}" aria-pressed="${id===journalTab}" data-action="journal-tab" data-tab="${id}">${n}</button>`).join('')}</div><div class="journal-layout"><form class="journal-editor" id="journal-form"><h2>${name}</h2><p>${desc}</p><p class="journal-instruction">${instruction}</p>${journalTab==='gratitud'?[1,2,3].map(n=>`<label class="field" for="gratitude-${n}">0${n} · Hoy agradezco…</label><textarea id="gratitude-${n}" class="text-input line-input" name="g${n}" maxlength="600" ${n===1?'required':''} placeholder="Qué agradeces y qué significa para ti…">${esc(d['g'+n]||'')}</textarea>`).join(''):`<label class="field" for="journal-text">${journalTab==='reflexion'?'¿Qué descubres al escucharte?':'Este espacio es tuyo'}</label><textarea id="journal-text" class="text-input" name="text" maxlength="5000" required placeholder="Empieza por lo que tienes dentro…">${esc(d.text||'')}</textarea>`}<button class="btn full" type="submit">Guardar en mi journal</button><p class="fine" style="margin-top:15px">${window.CosmosCloud?.user?'Solo para ti. Los cambios se sincronizan con tu cuenta':'Solo para ti. Se guarda en este navegador'}</p></form><section class="entry-list"><h3>Lo que voy descubriendo <span class="fine">${entries.length}</span></h3>${entries.length?entries.map(entryMarkup).join(''):`<div class="empty-state">${icon('book')}<h3>Hazle espacio a tu voz</h3><p>Tus palabras aparecerán aquí, para volver a ellas cuando lo necesites</p></div>`}</section></div>`;}
function camino(){const count=Object.keys(state.steps).length;return `${header('TU MANIFESTACIÓN EN SIETE PASOS','TU CAMINO DE ALQUIMIA','Transforma tu mundo interior. Dale forma a lo que deseas')}<div class="step-progress"><span>${count} de 7 pasos practicados</span><button class="text-link" data-action="camino-guide">Cómo recorrerlo ${icon('arrow')}</button></div><div class="progress-line"><span style="width:${count/7*100}%"></span></div>${stepCards()}`;}
function profile(){return `${header('A TU MANERA','Tu espacio','Una práctica que se parece a ti')}<div class="settings-layout">${window.CosmosCloud?.panel()||''}<form id="profile-form" class="settings-block"><h2>Un poco de ti</h2><label class="field" for="profile-name">¿Cómo te llamas?</label><input id="profile-name" class="text-input" maxlength="40" autocomplete="given-name" value="${esc(state.profile.name)}" placeholder="Tu nombre"><button class="btn" type="submit">Guardar preferencias</button></form><form id="reminders-form" class="settings-block"><h2>Mis momentos del día</h2><p>Elige cuándo quieres volver a ti. Puedes descargar los recordatorios y añadirlos a tu calendario</p><label class="reminder-row"><span class="fine">Mañana</span><input type="time" name="morning" required value="${esc(state.profile.reminder)}"></label><label class="reminder-row"><span class="fine">Tarde</span><input type="time" name="evening" required value="${esc(state.profile.evening)}"></label><button class="btn outline" type="submit">Añadir a mi calendario ${icon('download')}</button><p class="fine" style="margin-top:15px">Incluye 50 días de mensajes. Cosmos todavía no envía notificaciones push</p></form><section class="settings-block"><h2>Tu privacidad</h2><p>${window.CosmosCloud?.privacy()||'Tus palabras se guardan en este navegador'}</p><button class="btn outline" data-action="export-data">Descargar mis datos ${icon('download')}</button><br>${window.CosmosCloud?.user?'':'<button class="text-link danger" data-action="clear-data">Eliminar mis datos de este navegador</button>'}</section></div>`;}
function saved(){return `${header('PALABRAS A LAS QUE VOLVER','Tus afirmaciones','Pequeños recordatorios de la vida que eliges crear')}<div class="saved-grid">${state.saved.map(s=>`<article class="saved-card"><button data-action="open-saved" data-id="${esc(s.id)}"><p>${esc(displayCopy(s.text))}</p></button><div><span>${dateLabel(s.date)}</span><button class="icon-btn" data-action="open-saved" data-id="${esc(s.id)}" aria-label="Abrir afirmación guardada">${icon('arrow')}</button></div></article>`).join('')}</div>${state.saved.length?'':`<div class="empty-state">${icon('bookmark')}<h3>Una nota para tu siguiente capítulo</h3><p>Guarda la afirmación del día y vuelve a leerla aquí</p><a href="#inicio" class="btn outline">Volver al inicio</a></div>`}`;}
function syncNav(){const mainPage=['camino','guardadas','perfil'].includes(page)?'inicio':page;const nav=[['inicio','home','Inicio'],['audios','headphones','Audios'],['journal','book','Journal']].map(([id,i,n])=>`<a href="#${id}" class="nav-item ${mainPage===id?'active':''}" ${mainPage===id?'aria-current="page"':''}>${icon(i)}<span>${n}</span></a>`).join('');$('#desktop-nav').innerHTML=nav;$('#mobile-nav').innerHTML=nav;$('#side-name').textContent=state.profile.name||'Mi espacio';$('#drawer-title').textContent=state.profile.name||'Mi espacio';$('#side-avatar').textContent=$('#drawer-avatar').textContent=(state.profile.name||'C').charAt(0).toUpperCase();$('#today-date').textContent=new Intl.DateTimeFormat('es-MX',{weekday:'short',day:'numeric',month:'short'}).format(new Date());$('#drawer-nav').innerHTML=`<a href="#inicio">${icon('home')}Inicio</a><a href="#audios">${icon('headphones')}Audios</a><a href="#journal">${icon('book')}Journal</a><button data-action="intention">${icon('spark')}Mi intención</button><a href="#camino">${icon('path')}TU CAMINO DE ALQUIMIA</a><button data-action="favorites">${icon('heart')}Mis favoritos</button><button data-action="saved">${icon('bookmark')}Afirmaciones guardadas</button><button data-action="profile">${icon('settings')}Mi perfil y ajustes</button>`;}
function render(){document.body.dataset.page=page;document.body.dataset.audioView=page==='audios'&&filter==='all'&&!query?'menu':'playlist';syncNav();$('#main').innerHTML=({inicio:home,audios:library,journal,camino,perfil:profile,guardadas:saved})[page]();hydrate();syncAudio();if(!storageOK)toast('El guardado local no está disponible. Descarga tus datos antes de salir');}
function intention(){openSheet(`<span class="eyebrow">PASO 01 · MI INTENCIÓN</span><h2>Dale claridad a lo que deseas y dirección a tus decisiones</h2><p>Escribe lo que quieres vivir, por qué te importa y cómo imaginas sentirte en esa experiencia. Puedes volver aquí para recordarlo o actualizarlo</p><details><summary>¿Cómo elijo mi intención?</summary><p>Elige un deseo que de verdad sea tuyo. Describe lo que quieres vivir, por qué tiene valor para ti y cómo quieres sentirte al experimentarlo</p><p>Por ejemplo: “Quiero dedicar tiempo a un proyecto propio porque valoro mi creatividad. Al vivirlo, quiero sentir libertad, confianza y entusiasmo”</p></details><form id="intention-form"><label class="field" for="intention-desire">Quiero manifestar…</label><textarea id="intention-desire" name="desire" class="text-input" maxlength="280" required placeholder="Lo que quiero vivir…">${esc(state.intention.desire)}</textarea><label class="field" for="intention-why">Esto es importante para mí porque…</label><textarea id="intention-why" name="why" class="text-input" maxlength="600" required placeholder="Lo que este deseo significa para mí…">${esc(state.intention.why)}</textarea><label class="field" for="intention-feeling">Al vivirlo, quiero sentir…</label><textarea id="intention-feeling" name="feeling" class="text-input" maxlength="280" required placeholder="Libertad, confianza, alegría…">${esc(state.intention.feeling)}</textarea><button class="btn full" type="submit">Guardar mi intención</button></form>`);}
function openStep(i){if(i===0){intention();return;}const s=C.steps[i],saved=state.steps[i],category={2:'amor',3:'manifestar',4:'motivacion',5:'soltar'}[i];openSheet(`<span class="eyebrow">TU CAMINO DE ALQUIMIA · PASO 0${i+1}</span><h2>${s.title}</h2><p>${esc(displayCopy(s.description))}</p><div class="step-related">${category?`<button class="text-link" data-action="step-category" data-category="${category}">${icon('headphones')}Explorar ${categories.find(c=>c.id===category).name} ${icon('arrow')}</button>`:''}${i===2?`<button class="text-link" data-action="step-category" data-category="afirmaciones">Afirmaciones ${icon('arrow')}</button>`:''}${i===1||i===4||i===6?`<button class="text-link" data-action="step-journal" data-step="${i}">${icon('book')}${i===6?'Ir a Gratitud':'Ir a Reflexión'} ${icon('arrow')}</button>`:''}</div><form id="step-form" data-step="${i}"><label class="field" for="step-note">${prompts[i]}</label><textarea id="step-note" class="text-input" name="note" required maxlength="3000" placeholder="Dale espacio a lo que descubres…">${esc(saved?.note||'')}</textarea><button class="btn full" type="submit">Guardar mi práctica</button></form><p class="fine">Puedes volver y actualizar este paso siempre que lo necesites</p>`);}
function audioDetail(id){const c=catalog.find(x=>x.id===id);if(!c)return;if(c.available){selectTrack(id);openPlayer(true);return;}openSheet(`<span class="eyebrow">${categories.find(x=>x.id===c.category)?.name} · PRÓXIMAMENTE</span><h2 class="audio-detail-title">${esc(c.title)}</h2><button class="text-link favorite-toggle ${state.favorites.includes(id)?'selected':''}" data-action="favorite" data-id="${id}" aria-pressed="${state.favorites.includes(id)}">${icon('heart')}<span>${state.favorites.includes(id)?'Guardado en favoritos':'Guardar en favoritos'}</span></button>`);}
function toggleFavorite(id){const had=state.favorites.includes(id);state.favorites=had?state.favorites.filter(x=>x!==id):[...state.favorites,id];if(!save())return;$$(`[data-action="favorite"][data-id="${id}"]`).forEach(b=>{b.classList.toggle('selected',!had);b.setAttribute('aria-pressed',String(!had));b.setAttribute('aria-label',`${had?'Guardar en':'Quitar de'} favoritos: ${catalog.find(x=>x.id===id)?.title||''}`);if(b.querySelector('span'))b.querySelector('span').textContent=had?'Guardar en favoritos':'Guardado en favoritos';});if(page==='audios'){if(filter==='favorites')$('#audio-list').innerHTML=results();const count=$('.library-tabs [data-action="favorites"] span');if(count)count.textContent='('+state.favorites.length+')';const card=$('[data-category="favorites"]');if(card){card.querySelector('.category-count').textContent=state.favorites.length+(state.favorites.length===1?' guardado':' guardados');card.setAttribute('aria-label','Favoritos, '+state.favorites.length+(state.favorites.length===1?' guardado':' guardados'));}const total=$('#playlist-count');if(total)total.textContent=playlistCountLabel();}syncAudio();toast(had?'Práctica retirada de favoritos':'Guardada en tu carpeta de favoritos');}
function quoteView(text){activeQuote=text||C.affirmations[dayNumber()%C.affirmations.length];$('#expanded-affirmation').textContent=displayCopy(activeQuote);syncQuote();modal(affirmModal);prepareShare().catch(()=>{});}
function syncQuote(){const on=state.saved.some(x=>x.text===activeQuote);$('#expanded-save').classList.toggle('selected',on);$('#expanded-save').setAttribute('aria-pressed',String(on));$('#expanded-save').setAttribute('aria-label',on?'Quitar afirmación guardada':'Guardar afirmación');}
function saveQuote(){const on=state.saved.some(x=>x.text===activeQuote);state.saved=on?state.saved.filter(x=>x.text!==activeQuote):[...state.saved,{id:uid(),text:activeQuote,date:new Date().toISOString()}];if(!save())return;syncQuote();render();toast(on?'Afirmación retirada de guardadas':'Tu afirmación está guardada');}
async function prepareShare(){
 const q=activeQuote;if(shareBlob&&shareQuote===q)return shareBlob;
 await document.fonts.load('72px "Just Breathe"');
 const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');
 x.fillStyle='#072d59';x.fillRect(0,0,1080,1920);
 const glow=x.createRadialGradient(1080,1100,0,1080,1100,750);
 glow.addColorStop(0,'#dbf2fc25');glow.addColorStop(1,'#dbf2fc00');x.fillStyle=glow;x.fillRect(0,0,1080,1920);
 x.save();x.translate(540,960);x.rotate(-.018);x.shadowColor='#031e38aa';x.shadowBlur=70;x.shadowOffsetY=35;
 x.fillStyle='#dbf2fc';x.fillRect(-350,-390,700,780);x.shadowColor='transparent';
 x.beginPath();x.moveTo(-350,-390);for(let i=0;i<=35;i++)x.lineTo(-350+i*20,-397+(i%3)*5);x.lineTo(350,-380);x.lineTo(-350,-380);x.fill();
 x.strokeStyle='#072d5908';for(let y=-330;y<380;y+=56){x.beginPath();x.moveTo(-350,y);x.lineTo(350,y);x.stroke();}
 x.fillStyle='#072d59';x.textAlign='center';x.textBaseline='middle';x.font='72px "Just Breathe"';
 let lines=[],line='';displayCopy(q).split(' ').forEach(w=>{if(x.measureText((line?line+' ':'')+w).width>540&&line){lines.push(line);line=w;}else line+=(line?' ':'')+w;});if(line)lines.push(line);
 const gap=Math.min(85,580/lines.length),y=-(lines.length-1)*gap/2;lines.forEach((l,i)=>x.fillText(l,0,y+i*gap));x.restore();
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('image');shareBlob=blob;shareQuote=q;return blob;
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
async function shareAffirmation(forceDownload=false){try{const text=activeQuote;const ready=shareBlob&&shareQuote===text;const blob=ready?shareBlob:await prepareShare(),file=new File([blob],'cosmos-afirmacion.png',{type:'image/png'});if(!forceDownload&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Una nota para ti · Cosmos',text:displayCopy(text)});return;}catch(e){if(e.name==='AbortError')return;}}download(blob,'cosmos-afirmacion.png');toast(forceDownload?'Imagen descargada':'Imagen descargada para compartir en tus redes');}catch{toast('No pudimos crear la imagen. Inténtalo de nuevo');}}
function captureDraft(){if(page!=='journal'||!$('#journal-form'))return;const d={...state.drafts[journalTab]};for(const [k,v]of new FormData($('#journal-form')))d[k]=v;state.drafts[journalTab]=d;}
function toJournal(tab,prompt,text=''){captureDraft();journalTab=tab;if(prompt||text){state.drafts[tab]={...state.drafts[tab],...(prompt?{prompt}:{}),...(text?{text}:{})};save();}close(player);close(sheet);route('journal');}
function calendarFile(form){state.profile.reminder=form.get('morning');state.profile.evening=form.get('evening');if(!save())return;const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const icsText=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//COSMOS//Momentos//ES','CALSCALE:GREGORIAN'];C.notes.forEach((note,i)=>{for(const [period,t] of [['morning',state.profile.reminder],['evening',state.profile.evening]]){const [h,m]=t.split(':').map(Number),d=new Date();d.setDate(d.getDate()+i+1);d.setHours(h,m,0,0);const end=new Date(d.getTime()+5*60000);lines.push('BEGIN:VEVENT',`UID:cosmo-${day()}-${i}-${period}@cosmo`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${stamp(d)}`,`DTEND:${stamp(end)}`,`SUMMARY:${period==='morning'?'Cosmos · Vuelve a tu intención':'Cosmos · Un momento para ti'}`,`DESCRIPTION:${icsText(note[period]+'\n\n'+location.origin+'/#inicio')}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Un momento para ti','END:VALARM','END:VEVENT');}});lines.push('END:VCALENDAR');download(new Blob([lines.map(line=>{let out='',bytes=0;for(const ch of line){const n=new TextEncoder().encode(ch).length;if(bytes+n>73){out+='\r\n ';bytes=1;}out+=ch;bytes+=n;}return out;}).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}),'cosmos-mis-momentos.ics');toast('Calendario descargado. Impórtalo para activar tus recordatorios');}
function selectTrack(id){
 const next=catalog.find(c=>c.id===id&&c.available);if(!next||next.id===currentTrack.id)return;
 audio.pause();state.trackProgress={...state.trackProgress,[currentTrack.id]:{...state.playback,position:audio.currentTime}};
 currentTrack=next;state.playback={position:0,listened:0,sessionId:null,recorded:false,...state.trackProgress[id],trackId:id};
 resumePosition=Number(state.playback.position)||0;lastTime=0;duration=next.seconds;audio.src=next.src;audio.load();
 if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:next.title,artist:'COSMOS',artwork:[]});}catch{}}
 save();syncAudio();
}
function syncAudio(){const playing=!audio.paused&&!audio.ended;player.classList.toggle('is-playing',playing);$$('.main-play,.mini-toggle').forEach(b=>{b.innerHTML=icon(playing?'pause':'play');b.setAttribute('aria-label',playing?'Pausar audio':'Reproducir audio');});$('#player-title').textContent=currentTrack.title;$('.mini-open strong').textContent=currentTrack.title;$('.player-details>.eyebrow').textContent=categories.find(c=>c.id===currentTrack.category).name+' · '+(currentTrack.id==='demo'?'Audio de muestra':'Versión completa');$('.player-fav').dataset.id=currentTrack.id;const fav=state.favorites.includes(currentTrack.id);$('.player-fav').innerHTML=icon('heart');$('.player-fav').classList.toggle('selected',fav);$('.player-fav').setAttribute('aria-pressed',String(fav));$('.player-fav').setAttribute('aria-label',fav?'Quitar audio de favoritos':'Guardar audio en favoritos');$('#current-time').textContent=time(audio.currentTime);$('#duration-time').textContent=time(duration);$('#mini-time').textContent=`${time(audio.currentTime)} / ${time(duration)}`;$('#audio-seek').max=duration;$('#audio-seek').value=audio.currentTime||0;$('#mini-progress-fill').style.width=`${100*(audio.currentTime||0)/duration}%`;$('#mini-player').hidden=!miniActive||player.open;document.body.classList.toggle('has-audio',miniActive);}
async function play(){if(audio.ended||audio.currentTime>=duration-.2){audio.currentTime=0;state.playback={trackId:currentTrack.id,position:0,listened:0,sessionId:null,recorded:false};lastTime=0;}if(!state.playback.sessionId)state.playback.sessionId=uid();miniActive=true;$('#audio-error').hidden=true;try{await audio.play();save();}catch{$('#audio-error').hidden=false;toast('Pulsa reproducir para iniciar el audio');}syncAudio();}
function openPlayer(start){close(sheet);close(drawer);modal(player);miniActive=true;syncAudio();if(start)play();}
function toggleAudio(){if(audio.paused)play();else audio.pause();}
function seek(n){resumePosition=0;audio.currentTime=Math.max(0,Math.min(duration,n));lastTime=audio.currentTime;state.playback.position=audio.currentTime;save();syncAudio();}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 switch(a){
 case'menu':modal(drawer);break;case'close-drawer':close(drawer);break;case'close-sheet':close(sheet);break;case'close-affirmation':close(affirmModal);break;
 case'intention':intention();break;case'step':openStep(Number(b.dataset.step));break;
 case'camino-guide':openSheet('<span class="eyebrow">TU CAMINO DE ALQUIMIA</span><h2>Transforma tu mundo interior. Dale forma a lo que deseas</h2><p>Tu camino de manifestación en siete pasos concretos. Define tu intención, transforma tus creencias y practica una nueva manera de vivir. Recorre los pasos a tu ritmo y vuelve al que necesites</p>');break;
 case'step-category':goLibrary(b.dataset.category);break;
 case'step-journal':{const i=Number(b.dataset.step);toJournal(i===6?'gratitud':'reflexion',prompts[i]);break;}

 case'profile':route('perfil');break;case'saved':route('guardadas');break;
 case'favorites':goLibrary('favorites');break;
 case'reset-library':goLibrary();break;
 case'category':goLibrary(b.dataset.category);break;
 case'audio-help':openSheet('<h2>Antes de escuchar</h2><p>Busca un lugar cómodo y ajusta el volumen. Si quieres, usa audífonos</p><p>Puedes pausar la práctica y retomarla a tu ritmo</p>');break;
 case'audio-detail':audioDetail(b.dataset.id);break;
 case'favorite':toggleFavorite(b.dataset.id);break;
 case'affirmation':quoteView();break;
 case'open-saved':{const s=state.saved.find(x=>x.id===b.dataset.id);if(s)quoteView(s.text);break;}
 case'save-today':activeQuote=C.affirmations[dayNumber()%C.affirmations.length];saveQuote();break;
 case'save-affirmation':saveQuote();break;
 case'share-today':quoteView();shareAffirmation();break;
 case'share-affirmation':shareAffirmation();break;case'download-affirmation':shareAffirmation(true);break;
 case'play':selectTrack('demo');openPlayer(true);break;case'expand-player':openPlayer(false);break;
 case'minimize-player':close(player);syncAudio();break;case'toggle-audio':toggleAudio();break;
 case'stop-audio':audio.pause();miniActive=false;syncAudio();break;
 case'rewind':seek(audio.currentTime-15);break;case'forward':seek(audio.currentTime+15);break;
 case'speed':{const speeds=[1,1.25,1.5,.75];audio.playbackRate=speeds[(speeds.indexOf(audio.playbackRate)+1)%speeds.length];b.textContent=audio.playbackRate+'×';break;}
 case'loop':audio.loop=!audio.loop;b.setAttribute('aria-pressed',String(audio.loop));b.classList.toggle('selected',audio.loop);break;
 case'retry-audio':audio.load();play();break;
 case'reflect-audio':audio.pause();toJournal('reflexion','¿Qué te llevas de la práctica de hoy?');break;
 case'reflect-reading':{const c=catalog.find(x=>x.id===b.dataset.id);const p=c?.paragraphs?.filter(x=>x.startsWith('¿')).at(-1)||'¿Qué te llevas de esta práctica?';toJournal('reflexion',p);break;}
 case'daily-journal':toJournal('reflexion',dailyNote());break;case'section-journal':toJournal('reflexion',sectionMessage('inicio'));break;
 case'journal-tab':captureDraft();save();journalTab=b.dataset.tab;render();break;

 case'delete-entry':openSheet(`<span class="eyebrow">TU JOURNAL</span><h2>¿Eliminar esta entrada?</h2><p>${window.CosmosCloud?.user?'Esta nota y su foto se eliminarán de tu cuenta al sincronizar':'Esta nota y su foto se eliminarán de este navegador'}</p><div class="actions"><button class="btn outline" data-action="close-sheet">Conservar</button><button class="btn" data-action="confirm-delete-entry" data-id="${esc(b.dataset.id)}">Eliminar</button></div>`);break;
 case'confirm-delete-entry':state.journal=state.journal.filter(x=>x.id!==b.dataset.id);if(save()){close(sheet);render();toast('Entrada eliminada');}break;
 case'privacy':openSheet(`<span class="eyebrow">SOLO PARA TI</span><h2>Tu espacio es personal</h2><p>${window.CosmosCloud?.privacy()||'Tus palabras se guardan en este navegador'}</p><button class="btn full" data-action="export-data">Descargar mis datos</button><button class="text-link" data-action="profile">Ir a mis ajustes</button>`);break;
 case'export-data':captureDraft();download(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'cosmos-mis-datos.json');toast('Copia de tus datos descargada');break;
 case'clear-data':openSheet('<span class="eyebrow">TU PRIVACIDAD</span><h2>¿Eliminar tus datos?</h2><p>Se borrarán tu intención, journal, fotos, favoritos y progreso de Cosmos y la demo anterior de este navegador. Descarga una copia antes de continuar</p><div class="actions"><button class="btn outline" data-action="close-sheet">Conservar</button><button class="btn" data-action="confirm-clear">Eliminar todo</button></div>');break;
 case'confirm-clear':if(window.CosmosCloud?.user)break;try{audio.pause();localStorage.removeItem(KEY);localStorage.removeItem('auro-web-demo-v1');state=initial();miniActive=false;audio.currentTime=0;close(sheet);route('inicio');render();toast('Tus datos se eliminaron de este navegador');}catch{toast('No fue posible eliminar los datos');}break;
 }
});
document.addEventListener('submit',e=>{
 const id=e.target.id;if(!['intention-form','step-form','journal-form','profile-form','drawer-search-form','reminders-form','audio-menu-search','audio-list-search'].includes(id))return;e.preventDefault();const f=new FormData(e.target);
 if(id==='intention-form'){const desire=f.get('desire').trim(),why=f.get('why').trim(),feeling=f.get('feeling').trim();if(!desire||!why||!feeling){toast('Completa los tres campos con tus palabras');return;}state.intention={...state.intention,desire,why,feeling};state.steps[0]={note:desire,date:new Date().toISOString()};if(save()){close(sheet);render();toast('Tu intención tiene un lugar. Primer paso guardado');}}
 if(id==='step-form'){const i=Number(e.target.dataset.step),note=f.get('note').trim();if(!note)return;state.steps[i]={note,date:new Date().toISOString()};const entryId='step-'+i;const entry={id:entryId,type:i===6?'gratitud':'reflexion',title:C.steps[i].title,text:note,date:new Date().toISOString()};const idx=state.journal.findIndex(x=>x.id===entryId);if(idx>=0)state.journal[idx]=entry;else state.journal.push(entry);if(save()){close(sheet);render();toast('Práctica guardada en tu camino y tu journal');}}
 if(id==='journal-form'){if(photoBusy)return;captureDraft();const d=state.drafts[journalTab];const text=journalTab==='gratitud'?['g1','g2','g3'].map(k=>d[k]?.trim()).filter(Boolean).join('\n\n'):(d.text||'').trim();if(!text){toast('Escribe algo para guardar este momento');return;}const entry={id:uid(),type:journalTab,text,date:new Date().toISOString(),title:journalTab==='reflexion'?d.prompt:'',photo:d.photo};state.journal.push(entry);if(save()){delete state.drafts[journalTab];save();render();toast('Tu momento quedó guardado');}else state.journal.pop();}
 if(id==='profile-form'){state.profile.name=$('#profile-name').value.trim();if(save()){render();toast('Tu espacio está actualizado');}}
 if(id==='drawer-search-form')goLibrary('all',$('#drawer-search').value.trim());
 if(id==='audio-menu-search'||id==='audio-list-search'){const search=f.get('search').trim();goLibrary(id==='audio-menu-search'?'all':filter,search);}
 if(id==='reminders-form')calendarFile(f);
});
document.addEventListener('input',e=>{
 if(e.target.id==='audio-search'&&e.target.closest('#audio-list-search')){query=e.target.value;$('#audio-list').innerHTML=results();$('#playlist-count').textContent=playlistCountLabel();}
 if(e.target.id==='audio-seek')seek(Number(e.target.value));
 if(e.target.closest('#journal-form')&&e.target.type!=='file'){captureDraft();clearTimeout(draftTimer);draftTimer=setTimeout(save,600);}
});
document.addEventListener('change',e=>{if(e.target.matches('[data-action="legacy-action"]')){const item=state.journal.find(x=>x.id===e.target.dataset.id);if(item?.legacy){item.legacy.done=e.target.checked;save();}}});
window.addEventListener('hashchange',()=>{captureDraft();close(drawer);page=normalizeRoute();if(page==='audios')readLibraryRoute();render();window.scrollTo({top:0,behavior:'instant'});});
$$('dialog').forEach(d=>{d.addEventListener('close',()=>{if($('#toast').parentElement===d)document.body.append($('#toast'));if(!document.querySelector('dialog[open]'))document.body.style.overflow='';syncAudio();});d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(d);}});});
function loadAudioMetadata(){duration=Number.isFinite(audio.duration)?audio.duration:currentTrack.seconds;if(resumePosition>0&&resumePosition<duration-.5){audio.currentTime=resumePosition;lastTime=audio.currentTime;}resumePosition=0;syncAudio();}audio.addEventListener('loadedmetadata',loadAudioMetadata);
audio.addEventListener('timeupdate',()=>{const diff=audio.currentTime-lastTime;if(!audio.paused&&diff>0&&diff<3.5)state.playback.listened=Math.min(duration,(state.playback.listened||0)+diff);lastTime=audio.currentTime;state.playback.position=audio.currentTime;if(Date.now()-lastSave>3000){save();lastSave=Date.now();}syncAudio();});
audio.addEventListener('play',()=>{lastTime=audio.currentTime;syncAudio();});audio.addEventListener('pause',()=>{state.playback.position=audio.currentTime;save();syncAudio();});audio.addEventListener('error',()=>{$('#audio-error').hidden=false;syncAudio();});audio.addEventListener('ended',()=>{save();syncAudio();toJournal('reflexion','¿Qué te llevas de la práctica de hoy?');});
window.addEventListener('pagehide',()=>{captureDraft();state.playback.position=audio.currentTime;save();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){captureDraft();save();}else if(page==='inicio')render();});
if('mediaSession'in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:currentTrack.title,artist:'COSMOS',artwork:[]});for(const [action,fn]of Object.entries({play,pause:()=>audio.pause(),seekbackward:()=>seek(audio.currentTime-15),seekforward:()=>seek(audio.currentTime+15),seekto:d=>{if(Number.isFinite(d.seekTime))seek(d.seekTime);}})){try{navigator.mediaSession.setActionHandler(action,fn);}catch{}}}catch{}}
page=normalizeRoute();if(page==='audios')readLibraryRoute();hydrate();render();if(audio.readyState>=1)loadAudioMetadata();

// Minimal integration surface: the established layout and audio catalogue stay intact.
window.CosmosApp={
 getState:()=>state,render,toast,openSheet,closeSheet:()=>close(sheet),
 capture:()=>{captureDraft();audio.pause();save();},
 applyState:(next,key)=>{
  applyingAccount=true;audio.pause();close(player);close(sheet);close(drawer);
  state=next;KEY=key;currentTrack=catalog.find(t=>t.available&&t.id===state.playback.trackId)||catalog.find(t=>t.id==='demo');
  state.playback.trackId=currentTrack.id;duration=currentTrack.seconds;lastTime=0;miniActive=!!state.playback.sessionId;resumePosition=Number(state.playback.position)||0;
  audio.src=currentTrack.src;audio.load();
  try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}
  applyingAccount=false;render();
 },
 openRecommendation:id=>{if(catalog.some(t=>t.id===id&&t.available)){selectTrack(id);openPlayer(false);}}
};
