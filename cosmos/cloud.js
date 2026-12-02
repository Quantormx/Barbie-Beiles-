(function(){
  'use strict';
  const A=window.CosmosAccount,app=window.CosmosApp;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let user=null,revision=0,dirty=false,conflict=false,syncing=null,timer=null,generation=0,loading=true,accountStatus=null,notice='',lastError='',booting=null,leaving=false;
  const cacheKey=()=>`cosmos-user-${user.id}`,metaKey=()=>`cosmos-sync-${user.id}`;
  const readJSON=key=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
  function meta(){if(user)try{localStorage.setItem(metaKey(),JSON.stringify({revision,dirty}));}catch{}}
  function statusText(){return conflict?'Hay cambios de otro dispositivo que revisar':lastError?lastError:syncing?'Guardando en tu cuenta…':dirty?'Cambios guardados aquí. Pendientes de sincronizar':'Tus cambios están guardados en tu cuenta';}
  function repaint(){document.querySelectorAll('[data-cloud-status]').forEach(el=>el.textContent=statusText());}
  function curtain(message='',failed=false){
    let el=document.querySelector('#account-loading');
    if(!loading){el?.remove();document.documentElement.classList.remove('account-connecting');return;}
    document.documentElement.classList.add('account-connecting');
    if(!el){el=document.createElement('section');el.id='account-loading';el.className='account-loading';el.setAttribute('role','status');document.body.append(el);}
    el.innerHTML=`<div><span class="eyebrow">TU MOMENTO · COSMOS</span><h1>${failed?'TU ESPACIO TE ESPERA':'ABRIENDO TU ESPACIO'}</h1><p>${esc(message||'Un momento')}</p>${failed?'<button class="btn" data-cloud="retry-connect">Reintentar</button><a class="text-link" href="cuenta.html?mode=login">Volver al acceso</a>':''}</div>`;
  }
  function changed(){
    if(!user||loading||leaving)return;
    dirty=true;generation++;meta();repaint();
    if(!timer&&!conflict)timer=setTimeout(()=>{timer=null;flush();},8000);
  }
  async function flush(){
    if(syncing){await syncing;if(dirty&&!conflict&&!lastError)return flush();return !dirty;}
    if(!user||!dirty)return true;if(conflict)return false;
    clearTimeout(timer);timer=null;
    const version=generation,payload=JSON.parse(JSON.stringify(app.getState()));lastError='';
    syncing=(async()=>{
      try{const row=await A.writeSpace(user,revision,payload);revision=row.revision;if(version===generation)dirty=false;meta();return !dirty;}
      catch(error){conflict=error.code==='CONFLICT';lastError=A.message(error);app.toast(conflict?'Hay cambios en otro dispositivo. Revísalos en tu perfil':'Tus cambios siguen en este dispositivo. Reintenta la sincronización desde tu perfil');return false;}
      finally{syncing=null;repaint();}
    })();repaint();return syncing;
  }
  function panel(){
    if(!user)return `<section class="settings-block account-settings"><h2>TU CUENTA COSMOS</h2><p>Conserva tu intención, favoritos y journal en tu cuenta y vuelve a ellos desde tus dispositivos</p><div class="cloud-actions"><a class="btn" href="cuenta.html">Crear mi cuenta</a><a class="btn outline" href="cuenta.html?mode=login">Ya tengo cuenta</a></div><p class="fine">7 días gratis, sin tarjeta. Plan mensual de $149 MXN. Sin cobro automático</p></section>`;
    const trial=accountStatus?.access_status==='trial';
    const end=accountStatus?.trial_ends_at?new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'long',year:'numeric'}).format(new Date(accountStatus.trial_ends_at)):'';
    return `<section class="settings-block account-settings"><h2>TU CUENTA COSMOS</h2><p class="cloud-email">${esc(user.email)}</p><p data-cloud-status role="status">${esc(statusText())}</p><div class="cloud-actions"><button class="btn outline" data-cloud="retry-sync">${conflict?'Revisar cambios':'Sincronizar ahora'}</button><button class="text-link" data-cloud="personalize">Mi intención y preferencias</button><button class="text-link" data-cloud="logout">Cerrar sesión</button></div></section><section class="settings-block account-settings"><h2>${trial?'TUS 7 DÍAS GRATIS':'TU MEMBRESÍA'}</h2><p>${end?trial?'Tu prueba termina el '+esc(end)+'.':'Tu periodo de prueba terminó el '+esc(end)+'.':'Estamos consultando tu periodo de prueba.'} No tienes una tarjeta asociada ni se realizará un cobro automático</p><p>Plan mensual: $149 MXN. La contratación se habilitará por separado</p></section>`;
  }
  function privacy(){return user?'Tu intención, notas, fotos, favoritos y progreso se sincronizan con tu cuenta COSMOS. Cada cuenta solo puede acceder a su propio espacio. Este navegador conserva una copia mientras tu sesión está abierta. Puedes descargar una copia desde tu perfil':'Tus palabras se guardan en este navegador. Crea una cuenta para conservarlas entre dispositivos. Si compartes este equipo, otras personas podrían ver el progreso de invitado';}
  function conflictPanel(){app.openSheet(`<span class="eyebrow">TU CUENTA</span><h2>CONSERVEMOS TUS CAMBIOS</h2><p>Hay una versión más reciente en otro dispositivo. Descarga primero la copia de este navegador. Después puedes cargar lo que está guardado en tu cuenta</p><div class="cloud-actions"><button class="btn" data-cloud="export-local">Descargar esta copia</button><button class="btn outline" data-cloud="use-cloud">Cargar la versión de mi cuenta</button><button class="text-link" data-action="close-sheet">Volver sin cambiar nada</button></div>`);}
  async function boot(){
    if(booting)return booting;
    loading=true;curtain();lastError='';
    booting=(async()=>{try{
      const verified=await A.getUser();
      if(!verified){user=null;loading=false;curtain();app.render();return;}
      user=verified;const row=await A.ensureSpace(user),cached=readJSON(cacheKey()),saved=readJSON(metaKey());revision=row.revision;
      dirty=!!(cached&&saved?.dirty);conflict=dirty&&saved.revision!==revision;
      if(dirty)revision=saved.revision;
      app.applyState(dirty?A.normalize(cached):A.normalize(row.payload),cacheKey());meta();
      try{accountStatus=await A.status();}catch{notice='No pudimos consultar tu periodo de prueba';}
      loading=false;curtain();app.render();
      if(conflict)conflictPanel();else if(dirty)await flush();
      if(notice)app.toast(notice);
      const params=new URLSearchParams(location.search),id=params.get('primera_practica');
      if(id){app.openRecommendation(id);params.delete('primera_practica');history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash);}
    }catch(error){curtain(A.message(error),true);}finally{booting=null;}})();return booting;
  }
  async function logout(){
    app.capture();if(!await flush()){conflict?conflictPanel():app.toast('Aún tienes cambios pendientes. Sincroniza o descarga una copia antes de cerrar sesión');return;}
    leaving=true;
    try{const {error}=await A.client.auth.signOut({scope:'local'});if(error)throw error;const key=cacheKey(),meta=metaKey();user=null;app.applyState(A.readGuest()||A.blank(),'cosmo-web-v2');localStorage.removeItem(key);localStorage.removeItem(meta);location.replace('index.html#inicio');}
    catch(error){leaving=false;app.toast(A.message(error));}
  }
  document.addEventListener('click',async event=>{
    const button=event.target.closest('[data-cloud]');if(!button)return;const action=button.dataset.cloud;
    if(action==='retry-connect')return boot();
    if(action==='retry-sync'){if(conflict)return conflictPanel();lastError='';await flush();repaint();app.toast(dirty?'Todavía hay cambios pendientes':'Tu cuenta está al día');}
    if(action==='logout')return logout();
    if(action==='personalize'){app.capture();if(await flush())location.assign('cuenta.html?personalizar=1');else if(conflict)conflictPanel();else app.toast('Sincroniza tus cambios antes de continuar');}
    if(action==='export-local')A.download(app.getState());
    if(action==='use-cloud'){
      button.disabled=true;try{const row=await A.readSpace(user);if(!row)throw new Error();revision=row.revision;dirty=false;conflict=false;lastError='';app.applyState(A.normalize(row.payload),cacheKey());meta();app.closeSheet();app.render();app.toast('Se cargó la versión de tu cuenta');}catch(error){app.toast(A.message(error));}finally{button.disabled=false;}
    }
  });
  window.addEventListener('online',()=>{if(user&&dirty&&!conflict){lastError='';flush();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&user)flush();});
  window.addEventListener('storage',event=>{if(user&&event.key===metaKey()&&!dirty)boot();});
  A.client.auth.onAuthStateChange((event,session)=>{if(leaving)return;if(event==='SIGNED_OUT'||event==='SIGNED_IN'&&user&&session?.user.id!==user.id)setTimeout(()=>location.reload(),0);});
  window.CosmosCloud={changed,flush,panel,privacy,get user(){return user;},get loading(){return loading;}};
  boot();
})();
