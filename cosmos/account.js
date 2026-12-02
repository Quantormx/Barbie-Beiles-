(function () {
  'use strict';
  const A=window.CosmosAccount,root=document.querySelector('#account-main');
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const choices=[['amor','Amor propio'],['afirmaciones','Confianza'],['manifestar','Manifestar'],['soltar','Dejar ir'],['volver','Calma'],['motivacion','Motivación']];
  let view='welcome',mode=new URLSearchParams(location.search).get('mode')==='login'?'login':'signup',user=null,row=null,busy=false,error='',info='',retryAt=0,restoring=null;
  let draft={name:'',email:'',focus:'',desire:'',why:'',feeling:''};
  try{draft={...draft,...JSON.parse(sessionStorage.getItem('cosmos-registration-draft')||'{}')};}catch{}
  const persistDraft=()=>{try{sessionStorage.setItem('cosmos-registration-draft',JSON.stringify(draft));}catch{}};
  function formFields() {const form=root.querySelector('form');if(!form)return;for(const [key,value]of new FormData(form))if(key in draft)draft[key]=String(value).trim();persistDraft();}
  const button=(text,action,secondary=false)=>`<button class="account-button${secondary?' secondary':''}" type="button" data-account="${action}" ${busy?'disabled':''}>${text}</button>`;
  const formButton=text=>`<button class="account-button" type="submit" ${busy?'disabled':''}>${busy?'Un momento…':text}</button>`;
  const skip=()=>'<button type="button" class="account-link" data-account="skip">Lo completaré después</button>';
  const progress=(number,back)=>`<div class="account-progress"><button type="button" class="account-back" data-account="${back}">Volver</button><span>${number} DE 3</span></div>`;
  function paint(focus=true) {
    let html='';
    if(view==='welcome')html=`<p class="account-eyebrow">UN MOMENTO PARA TI</p><h1>TU ESPACIO<br>EMPIEZA AQUÍ</h1><p>Conecta con tu intención, encuentra tu práctica y dale espacio a lo que quieres crear</p><div class="account-actions">${button('Crear mi cuenta','signup')}${button('Ya tengo cuenta','login',true)}</div><p class="account-trial-note">7 días gratis · Sin tarjeta</p><p class="account-note">Después, el plan mensual es de $149 MXN<br>Tú decides si continúas. Sin cobro automático</p>`;
    if(view==='email')html=`<p class="account-eyebrow">${mode==='signup'?'TU CUENTA · COSMOS':'QUÉ BUENO TENERTE AQUÍ'}</p><h1>${mode==='signup'?'HAGAMOS<br>ESTE ESPACIO TUYO':'VUELVE<br>A TU ESPACIO'}</h1><p>Te enviaremos un enlace seguro para entrar con tu correo</p><form id="account-email-form">${mode==='signup'?`<label class="account-field"><span>¿Cómo te gustaría que te llamemos?</span><input name="name" autocomplete="given-name" maxlength="40" required placeholder="Tu nombre" value="${escape(draft.name)}"></label>`:''}<label class="account-field"><span>Tu correo</span><input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254" required placeholder="nombre@correo.com" value="${escape(draft.email)}"></label><div class="account-actions">${formButton('Recibir mi enlace de acceso')}<button type="button" class="account-link" data-account="welcome">Volver</button></div></form>${mode==='signup'?'<p class="account-note">Tus 7 días gratis empiezan al confirmar tu correo. No necesitas tarjeta</p>':''}`;
    if(view==='sent')html=`<p class="account-eyebrow">UN PASO MÁS</p><h1>REVISA<br>TU CORREO</h1><p>Abre el enlace de acceso que enviamos a<br><strong class="account-email">${escape(draft.email)}</strong></p><p class="account-note">Si no aparece, revisa tu carpeta de spam. Abre el enlace en este mismo navegador</p><div class="account-actions">${button('Volver a enviar','resend',true)}<button class="account-link" type="button" data-account="change-email">Cambiar correo</button></div><p class="account-note" id="resend-status" aria-live="polite"></p>`;
    if(view==='import')html=`<p class="account-eyebrow">TUS PALABRAS YA TIENEN UN LUGAR</p><h1>CONTINÚA<br>DONDE ESTABAS</h1><p>En este navegador encontramos intención, notas o favoritos guardados. Si son tuyos, puedes moverlos a tu cuenta</p><div class="account-actions">${button('Mover mi progreso a mi cuenta','import')}${button('Empezar sin moverlo','no-import',true)}</div><p class="account-note">Moverlos los guarda en tu cuenta y retira la copia de invitado de este dispositivo. Puedes descargarla antes</p><button class="account-link" type="button" data-account="export-guest">Descargar la copia de este dispositivo</button>`;
    if(view==='focus')html=`${progress(1,'account-home')}<p class="account-greeting">${draft.name?'Hola, '+escape(draft.name):'Este momento es tuyo'}</p><h1>¿QUÉ QUIERES<br>CULTIVAR HOY?</h1><p>Elige un punto de partida para encontrar tu primera práctica</p><form id="account-focus-form"><div class="account-options">${choices.map(([id,label])=>`<label><input type="radio" name="focus" value="${id}" ${draft.focus===id?'checked':''} required><span>${label}</span></label>`).join('')}</div><div class="account-actions">${formButton('Continuar')}${skip()}</div></form>`;
    if(view==='intention')html=`${progress(2,'focus')}<p class="account-eyebrow">MI INTENCIÓN</p><h1>DALE PALABRAS<br>A LO QUE DESEAS</h1><p>Elige algo que quieras cultivar en tu vida. No tiene que estar perfectamente definido</p><form id="account-intention-form"><label class="account-field"><span>Quiero manifestar…</span><textarea name="desire" maxlength="280" required placeholder="Lo que quiero vivir…">${escape(draft.desire)}</textarea></label><div class="account-actions">${formButton('Continuar')}${skip()}</div></form>`;
    if(view==='meaning')html=`${progress(3,'intention')}<p class="account-eyebrow">DALE SENTIDO A TU INTENCIÓN</p><h1>¿QUÉ SIGNIFICA<br>PARA TI?</h1><form id="account-meaning-form"><label class="account-field"><span>Esto me importa porque… <small>(opcional)</small></span><textarea name="why" class="compact" maxlength="600" placeholder="Lo que este deseo significa para mí…">${escape(draft.why)}</textarea></label><label class="account-field"><span>Al vivirlo, quiero sentir… <small>(opcional)</small></span><textarea name="feeling" class="compact" maxlength="280" placeholder="Libertad, confianza, alegría…">${escape(draft.feeling)}</textarea></label><div class="account-actions">${formButton('Guardar mi intención')}${skip()}</div></form>`;
    if(view==='ready') {
      const id=A.recommendations[draft.focus]||'demo';
      const track=window.COSMO_CONTENT.collection.find(t=>t.id===id)||({amor:{title:'Habitarme con amor',duration:'10:00'},manifestar:{title:'Dentro de mi nueva realidad',duration:'14:01'}}[id])||{title:'La vida que estás construyendo',duration:'3:10'};
      html=`<p class="account-eyebrow">TU PRIMER MOMENTO</p><h1>EMPIEZA<br>CONTIGO</h1>${draft.desire?`<p class="account-greeting">Tu intención ya tiene un lugar</p><p class="account-note">Puedes volver a ella y cambiarla cuando lo necesites</p>`:'<p>Tu intención puede tomar forma con el tiempo. Hoy puedes empezar por escuchar</p>'}<section class="account-summary"><p class="account-eyebrow">UNA PRÁCTICA PARA EMPEZAR</p><h2>${escape(track.title)}</h2><p class="account-audio-meta">${escape(track.duration)} · De tu catálogo COSMOS</p></section><div class="account-actions"><a class="account-button" href="index.html?primera_practica=${encodeURIComponent(id)}#audios">Escuchar mi primera práctica</a><a class="account-button secondary" href="index.html#inicio">Ir a mi espacio</a></div><p class="account-note">Tu prueba dura 7 días, sin tarjeta<br>El plan mensual es de $149 MXN y se contrata por separado</p>`;
    }
    if(view==='loading')html='<p class="account-eyebrow">TU MOMENTO · COSMOS</p><h1>ESTAMOS ABRIENDO<br>TU ESPACIO</h1><p>Un momento</p>';
    root.innerHTML=`<section class="account-card">${html}${error?`<p class="account-error" role="alert">${escape(error)}</p>`:''}${info?`<p class="account-message" role="status">${escape(info)}</p>`:''}</section>`;
    if(focus&&!busy){root.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}updateResend();
  }
  function updateResend(){const b=root.querySelector('[data-account="resend"]'),status=root.querySelector('#resend-status');if(!b)return;const wait=Math.max(0,Math.ceil((retryAt-Date.now())/1000));b.disabled=busy||wait>0;if(status)status.textContent=wait?`Puedes volver a solicitarlo en ${wait} segundos`:'';}
  async function send() {
    if(busy||view==='sent'&&Date.now()<retryAt)return;formFields();busy=true;error='';info='';paint(false);
    try {
      const {error:sendError}=await A.client.auth.signInWithOtp({email:draft.email.toLowerCase(),options:{shouldCreateUser:mode==='signup',emailRedirectTo:new URL('cuenta.html',location.href).href,...(mode==='signup'?{data:{display_name:draft.name}}:{})}});
      if(sendError)throw sendError;retryAt=Date.now()+60000;view='sent';
    }catch(e){error=A.message(e);}finally{busy=false;paint();}
  }
  async function saveProfile(completed) {
    const next=A.normalize(row.payload);
    next.profile.name=draft.name||next.profile.name;
    next.intention={...next.intention,desire:draft.desire,why:draft.why,feeling:draft.feeling};
    next.onboarding={...next.onboarding,focus:draft.focus,completed,importReviewed:true};
    if(draft.desire)next.steps[0]={note:draft.desire,date:new Date().toISOString()};
    row=await A.writeSpace(user,row.revision,next);
    try{localStorage.setItem('cosmos-user-'+user.id,JSON.stringify(next));localStorage.setItem('cosmos-sync-'+user.id,JSON.stringify({revision:row.revision,dirty:false}));}catch{}
  }
  async function finish() {
    if(busy)return;formFields();busy=true;error='';paint(false);
    try{await saveProfile(true);try{sessionStorage.removeItem('cosmos-registration-draft');}catch{}view='ready';}catch(e){error=A.message(e);}finally{busy=false;paint();}
  }
  function setDraftFromRow(){const p=A.normalize(row.payload);draft={...draft,name:p.profile.name||draft.name,focus:p.onboarding?.focus||'',desire:p.intention.desire,why:p.intention.why,feeling:p.intention.feeling};}
  async function restore() {
    if(restoring)return restoring;
    restoring=(async()=>{try{
      user=await A.getUser();if(!user){view=new URLSearchParams(location.search).get('mode')==='login'?'email':'welcome';paint();return;}
      row=await A.ensureSpace(user);setDraftFromRow();
      if(row.payload.onboarding?.completed&&!new URLSearchParams(location.search).has('personalizar')){location.replace('index.html#inicio');return;}
      view=!row.payload.onboarding?.importReviewed&&A.hasProgress(A.readGuest())?'import':'focus';paint();
    }catch(e){error=A.message(e);view='welcome';paint();}finally{restoring=null;}})();return restoring;
  }
  root.addEventListener('submit',e=>{e.preventDefault();if(busy)return;formFields();error='';if(e.target.id==='account-email-form')send();else if(e.target.id==='account-focus-form'){view='intention';paint();}else if(e.target.id==='account-intention-form'){view='meaning';paint();}else if(e.target.id==='account-meaning-form')finish();});
  document.addEventListener('click',async e=>{
    const button=e.target.closest('[data-account]');if(!button||busy)return;const action=button.dataset.account;
    if(action==='privacy'){document.querySelector('#account-dialog').showModal();return;}if(action==='close-dialog'){document.querySelector('#account-dialog').close();return;}
    formFields();error='';info='';
    if(['welcome','focus','intention'].includes(action)){view=action;paint();}
    if(action==='signup'||action==='login'){mode=action;view='email';paint();}
    if(action==='change-email'){view='email';paint();}
    if(action==='resend')send();
    if(action==='skip')finish();
    if(action==='account-home')location.assign('index.html#inicio');
    if(action==='export-guest')A.download(A.readGuest(),'cosmos-progreso-de-este-dispositivo.json');
    if(action==='no-import'){view='focus';paint();}
    if(action==='import'){
      busy=true;paint(false);try{
        const guest=A.readGuest();if(guest){row=await A.writeSpace(user,row.revision,A.mergeGuest(row.payload,guest));try{localStorage.removeItem('cosmo-web-v2');localStorage.removeItem('auro-web-demo-v1');}catch{}setDraftFromRow();}
        view='focus';
      }catch(err){error=A.message(err);}finally{busy=false;paint();}
    }
  });
  A.client.auth.onAuthStateChange(event=>{if(['SIGNED_IN','SIGNED_OUT'].includes(event))setTimeout(()=>restore(),0);});
  setInterval(updateResend,1000);
  const params=new URLSearchParams(location.search),hash=new URLSearchParams(location.hash.slice(1));
  if(params.has('error')||hash.has('error')){error='El enlace ya no es válido. Solicita uno nuevo para entrar';history.replaceState(null,'',location.pathname);view='email';paint();}
  else{view='loading';paint();restore();}
})();
