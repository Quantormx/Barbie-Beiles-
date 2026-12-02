(function () {
  'use strict';
  const config = window.COSMOS_ACCOUNT_CONFIG;
  const client = CosmosSupabase.createClient(config.url, config.key, {
    auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'cosmos-auth-v1' }
  });
  const clone = value => JSON.parse(JSON.stringify(value));
  const blank = () => ({profile:{name:'',reminder:'08:00',evening:'20:00'},intention:{desire:'',why:'',feeling:'',action:''},favorites:[],saved:[],steps:{},journal:[],drafts:{},playback:{position:0,listened:0,sessionId:null,recorded:false},joinedOn:new Date().toLocaleDateString('en-CA'),plus:false,contentEdition:'2026-11-17'});
  function normalize(value = {}) {
    const defaults = blank();
    const result = {...defaults,...value,profile:{...defaults.profile,...value.profile},intention:{...defaults.intention,...value.intention},playback:{...defaults.playback,...value.playback}};
    for(const key of ['favorites','saved','journal']) if(!Array.isArray(result[key])) result[key]=[];
    for(const key of ['steps','drafts']) if(!result[key] || typeof result[key] !== 'object') result[key]={};
    result.plus=false;
    return result;
  }
  async function getUser() {
    const {data:{session},error} = await client.auth.getSession();
    if(error) throw error;
    if(!session) return null;
    const {data:{user},error:userError} = await client.auth.getUser();
    if(userError) throw userError;
    return user;
  }
  async function readSpace(user) {
    const {data,error}=await client.from('cosmos_spaces').select('*').eq('user_id',user.id).maybeSingle();
    if(error) throw error;
    return data;
  }
  async function ensureSpace(user) {
    const found=await readSpace(user); if(found) return found;
    const payload=blank();payload.profile.name=String(user.user_metadata?.display_name||'').slice(0,40);
    const {data,error}=await client.from('cosmos_spaces').insert({user_id:user.id,payload}).select().single();
    if(error?.code==='23505') return readSpace(user);
    if(error) throw error;
    return data;
  }
  async function writeSpace(user,revision,payload) {
    const clean=clone(payload);delete clean.plus;
    if(new Blob([JSON.stringify(clean)]).size>4*1024*1024) throw Object.assign(new Error('Tus datos superan el espacio disponible para una sincronización. Descarga una copia antes de continuar'),{code:'SPACE_TOO_LARGE'});
    const {data,error}=await client.from('cosmos_spaces').update({payload:clean}).eq('user_id',user.id).eq('revision',revision).select().maybeSingle();
    if(error) throw error;
    if(!data) throw Object.assign(new Error('Tu cuenta tiene cambios guardados desde otro dispositivo'),{code:'CONFLICT'});
    return data;
  }
  async function status() {
    const {data,error}=await client.rpc('cosmos_account_status');if(error)throw error;return data?.[0]||null;
  }
  function readGuest() {
    try {
      const value=JSON.parse(localStorage.getItem('cosmo-web-v2')||'null');
      if(value) return normalize(value);
      const old=JSON.parse(localStorage.getItem('auro-web-demo-v1')||'null');
      if(!old)return null;
      return normalize({profile:old.profile,intention:{desire:typeof old.intention==='string'?old.intention:''},favorites:old.favorites,playback:old.playback,journal:(old.history||[]).map(h=>({id:h.id||crypto.randomUUID(),type:'reflexion',date:h.date,text:[h.reflection,h.action&&'Mi acción: '+h.action].filter(Boolean).join('\n\n'),title:h.feeling||'Mi práctica',legacy:h}))});
    } catch{return null;}
  }
  function hasProgress(value) {return !!(value&&(value.intention?.desire||value.journal?.length||value.saved?.length||value.favorites?.length||Object.keys(value.steps||{}).length||Object.values(value.drafts||{}).some(d=>d&&Object.values(d).some(Boolean))));}
  function mergeGuest(cloud,guest) {
    const next=normalize({...guest,...cloud,profile:{...guest.profile,...cloud.profile},intention:cloud.intention?.desire?cloud.intention:guest.intention,steps:{...guest.steps,...cloud.steps},drafts:{...guest.drafts,...cloud.drafts},onboarding:{...cloud.onboarding,importReviewed:true}});
    next.favorites=[...new Set([...(guest.favorites||[]),...(cloud.favorites||[])])];
    for(const key of ['journal','saved']) next[key]=[...new Map([...(guest[key]||[]),...(cloud[key]||[])].map(entry=>[entry.id,entry])).values()];
    if(!cloud.playback?.sessionId)next.playback=guest.playback;
    next.trackProgress={...guest.trackProgress,...cloud.trackProgress};
    return next;
  }
  function download(value,name='cosmos-mis-datos.json') {const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function message(error) {
    if(error?.code==='CONFLICT'||error?.code==='SPACE_TOO_LARGE')return error.message;
    if(/rate|too many|security purposes/i.test(error?.message||''))return 'Espera un momento antes de volver a solicitar el acceso';
    if(/email address not authorized|sending confirmation|error sending|smtp/i.test(error?.message||''))return 'El envío de accesos no está disponible en este momento. Inténtalo más tarde';
    if(/expired|invalid.*token|otp/i.test(error?.message||''))return 'Este enlace ya no es válido. Solicita uno nuevo para entrar';
    return 'No pudimos conectar con tu cuenta. Revisa tu conexión e inténtalo de nuevo';
  }
  const recommendations={amor:'amor',manifestar:'manifestar',afirmaciones:'coleccion-05',soltar:'coleccion-11',volver:'coleccion-15',motivacion:'coleccion-18'};
  window.CosmosAccount={client,config,blank,normalize,getUser,readSpace,ensureSpace,writeSpace,status,readGuest,hasProgress,mergeGuest,download,message,recommendations};
})();
