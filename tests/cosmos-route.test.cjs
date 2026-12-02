const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const routes=JSON.parse(read('vercel.json')).routes;
test('COSMOS lives under its own prefix without replacing neighboring funnels',()=>{
 const expected={'/masterclass':'/masterclass/index.html','/masterclass/gracias':'/masterclass/gracias/index.html','/theguidemethod':'/theguidemethod/mobile-first.html','/demotgm':'/demotgm/index.html'};
 for(const [src,dest] of Object.entries(expected)) assert.equal(routes.find(x=>x.src===src).dest,dest);
 assert.equal(routes.find(x=>x.src==='/cosmos').headers.Location,'/cosmos/');
 assert.equal(routes.find(x=>x.src==='/cosmos/').dest,'/cosmos/index.html');
 assert.equal(routes.find(x=>x.src==='/cosmos/cuenta.html').headers['Cache-Control'],'no-store');
 const media=routes.find(x=>x.src.startsWith('/cosmos/assets/'));
 assert.match('/cosmos/assets/fonts/DolceVita-Regular.woff',new RegExp('^'+media.src+'$'));
 assert.doesNotMatch('/cosmos/assets/../cuenta.html',new RegExp('^'+media.src+'$'));
 assert.equal(media.transforms.find(x=>x.target.key==='cookie').op,'delete');
});
test('Submitting the sign-in form asks Supabase to return to /cosmos/cuenta.html',async()=>{
 let submitted;const events={};
 const root={addEventListener:(t,fn)=>events[t]=fn,querySelector:()=>null,focus:()=>{},innerHTML:''};
 const win={scrollTo:()=>{},CosmosAccount:{client:{auth:{onAuthStateChange:()=>{},signInWithOtp:async x=>{submitted=x;return {error:null}}}},getUser:async()=>null}};
 const ctx={window:win,document:{querySelector:()=>root,addEventListener:()=>{}},location:{href:'https://www.barbiebeiles.com/cosmos/cuenta.html?mode=login',search:'?mode=login',hash:''},URL,URLSearchParams,setInterval:()=>{},sessionStorage:{getItem:()=>JSON.stringify({email:'test@example.invalid'})}};
 vm.runInNewContext(read('cosmos/account.js'),ctx);
 await new Promise(resolve=>setImmediate(resolve));
 events.submit({preventDefault(){},target:{id:'account-email-form'}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(submitted.options.emailRedirectTo,'https://www.barbiebeiles.com/cosmos/cuenta.html');
 assert.equal(submitted.options.shouldCreateUser,false);
 assert.match(root.innerHTML,/REVISA/);
});
test('All 21 tracks continue to use the original recorded files',()=>{
 const inputs=['cosmos/app.js','cosmos/content.js','cosmos/index.html'].map(read).join('\n');
 const tracks=new Set(inputs.match(/https:\/\/auro-momento-demo\.the-bro-medi-4874\.chatgpt\.site\/assets\/(?:practicas\/)?[a-z0-9-]+\.mp3/g));
 assert.equal(tracks.size,21);
});
