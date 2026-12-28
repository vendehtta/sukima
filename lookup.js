// Finds the longest dictionary word starting at a point in a text, undoing conjugation. Data: dict/, made by tools/build-dict.py
window.Lookup=(()=>{
const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)),shards=new Map();
function shard(ch){const n=hira(ch).charCodeAt(0)%128;
  if(!shards.has(n)){const p=fetch(`dict/${n}.txt`).then(r=>{if(!r.ok)throw Error('dict');return r.text()}).then(t=>{const m=new Map();
      for(const l of t.split('\n')){const [k,r,c,s,u]=l.split('\t');if(!r)continue;const e={l,k:k?k.split(';'):[],r:r.split(';').map(x=>{const [a,b]=x.split('=');return{t:a,only:b?b.split(','):null}}),c,s:+s,uk:u==='1'};
        for(const f of new Set([...e.k,...e.r.map(x=>x.t)].map(hira)))m.has(f)?m.get(f).push(e):m.set(f,[e])}return m});
    p.catch(()=>shards.delete(n));shards.set(n,p)}
  return shards.get(n)}
// Rules: [ending, replacement, types the ending may have, type it becomes]. 1 ichidan, 5 godan, i adjective, s する, k 来る, t て-form, m ます, x final only.
const R=[],add=(f,t,i,o)=>R.push([f,t,i,o]);
for(const [u,a,i,e,o,T,D] of ['うわいえおってった','くかきけこいていた','ぐがぎげごいでいだ','すさしせそしてした','つたちてとってった','ぬなにねのんでんだ','ぶばびべぼんでんだ','むまみめもんでんだ','るらりれろってった'].map(x=>[x[0],x[1],x[2],x[3],x[4],x.slice(5,7),x.slice(7)])){
  add(a+'ない',u,'i','5');add(a+'ず',u,'x','5');add(a+'ん',u,'x','5');add(a+'れる',u,'1','5');add(a+'せる',u,'1','5');add(a+'される',u,'1','5');
  add(i+'ます',u,'m','5');add(i+'たい',u,'i','5');add(i+'やすい',u,'i','5');add(i+'にくい',u,'i','5');add(i+'すぎる',u,'1','5');add(i+'ながら',u,'x','5');add(i+'そう',u,'x','5');add(i+'なさい',u,'x','5');add(i,u,'x','5');
  add(e+'る',u,'1','5');add(e+'ば',u,'x','5');add(e,u,'x','5');add(o+'う',u,'x','5');add(T,u,'t','5');add(D,u,'x','5');for(const z of['ら','り'])add(D+z,u,'x','5')}
for(const [T,D] of[['行って','行った'],['いって','いった']]){const u=T[0]+'く';add(T,u,'t','5');add(D,u,'x','5');add(D+'ら',u,'x','5')}
const stem=(p,to,o)=>{for(const [f,i] of[['ない','i'],['ず','x'],['ます','m'],['たい','i'],['やすい','i'],['にくい','i'],['すぎる','1'],['ながら','x'],['そう','x'],['なさい','x'],['て','t'],['た','x'],['たら','x'],['たり','x']])add(p+f,to,i,o);if(p)add(p,to,'x',o)};
stem('','る','1');for(const [f,i] of[['られる','1'],['れる','1'],['させる','1'],['れば','x'],['よう','x'],['ろ','x'],['ん','x']])add(f,'る',i,'1');
stem('し','する','s');for(const [f,i] of[['される','1'],['させる','1'],['せず','x'],['すれば','x'],['しよう','x'],['しろ','x']])add(f,'する',i,'s');
for(const [p,q,r,w] of[['来','来','来','来る'],['き','こ','く','くる']]){stem(p,w,'k');for(const [f,i] of[['ない','i'],['られる','1'],['れる','1'],['させる','1'],['よう','x'],['い','x'],['ず','x']])add(q+f,w,i,'k');add(r+'れば',w,'x','k')}
for(const [f,i] of[['かった','x'],['くない','i'],['くて','x'],['く','x'],['ければ','x'],['かったら','x'],['さ','x'],['そう','x'],['すぎる','1'],['きゃ','x']])add(f,'い',i,'i');
add('なきゃ','ない','x','i');add('なくちゃ','ない','x','i');add('ないで','ない','x','i');
for(const f of['ました','ません','ましょう','ませんでした','まして'])add(f,'ます','x','m');
for(const [v,o] of[['て','て'],['で','で']]){add(v+'いる',o,'1','t');add(v+'る',o,'1','t');add(v+'しまう',o,'5','t');add(v+'みる',o,'1','t');add(v+'おく',o,'5','t');add(v+'ある',o,'5','t');add(v+'ください',o,'x','t');add(v+'くれる',o,'1','t');add(v+'もらう',o,'5','t');add(v+'は',o,'x','t');add(v+'も',o,'x','t')}
add('ちゃう','て','5','t');add('じゃう','で','5','t');add('とく','て','5','t');add('どく','で','5','t');
const by={};for(const r of R)(by[r[0].at(-1)]??=[]).push(r);
function forms(w){const out=[{w,t:''}],had=new Set([w]);for(let n=0;n<out.length&&n<400;n++){const x=out[n];
    for(const [f,to,i,o] of by[x.w.at(-1)]||[]){if(!x.w.endsWith(f)||x.t&&x.t!==i)continue;const b=x.w.slice(0,-f.length)+to;if(b.length<2&&!/[一-龯]/.test(b)&&b!=='て')continue;const k=b+o;if(had.has(k))continue;had.add(k);out.push({w:b,t:o})}}
  return out.filter(x=>!x.t||'15isk'.includes(x.t))}
const JA=/[ぁ-んァ-ヶー一-龯々〆A-Za-zＡ-Ｚａ-ｚ0-9０-９]/;
async function at(text,from){let run='';for(const c of text.slice(from,from+16)){if(!JA.test(c))break;run+=c}if(!run)return null;
  const need=[run[0]];if(/[しさせ]/.test(run[0]))need.push('す');if(/[きこ]/.test(run[0]))need.push('く');
  const maps=new Map(await Promise.all([...new Set(need)].map(async c=>[c,await shard(c)])));
  for(let n=run.length;n;n--){const s=run.slice(0,n);if(/^[A-Za-z]/.test(s)&&/^[A-Za-z]/.test(run[n]||''))continue;const hits=new Map();
    for(const f of forms(s)){const m=maps.get(f.w[0])||[...maps.values()][0];for(const e of m.get(hira(f.w))||[]){if(f.t&&!e.c.includes(f.t)||hits.has(e.l))continue;
        const kj=e.k.find(k=>k===f.w)||e.k.find(k=>hira(k)===hira(f.w)),kn=!kj;const rs=e.r.filter(r=>!kj||!r.only||r.only.includes(kj)).map(r=>r.t);
        const exact=kj===f.w||e.r.some(r=>r.t===f.w);
        const head=kj||(e.uk||!e.k.length?rs.find(r=>r===f.w)||rs.find(r=>hira(r)===hira(f.w)):e.k[0]);
        const irr=f.t==='s'||f.t==='k'||f.t==='5'&&(f.w==='行く'||f.w==='いく');
        hits.set(e.l,{w:head,r:kn&&head!==e.k[0]?'':(kn?rs.find(r=>hira(r)===hira(f.w)):rs[0]),m:e.l.split('\t')[5].split('|'),from:f.t?s:'',
          score:e.s+(f.t?0:4)+(exact?3:0)+(kn&&e.k.length&&!e.uk?-5:0)+(irr?5:0)+(e.uk&&kn?1:0)})}}
    if(hits.size)return{len:n,text:s,hits:[...hits.values()].sort((a,b)=>b.score-a.score).slice(0,3)}}
  return{len:0,text:run,hits:[]}}
const cut=t=>window.Intl?.Segmenter?[...new Intl.Segmenter('ja',{granularity:'word'}).segment(t)].map(x=>x.segment):[...t];
return{at,cut,word:s=>JA.test(s)}})();
