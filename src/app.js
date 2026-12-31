firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),db=firebase.firestore();
db.settings({experimentalForceLongPolling:true,experimentalAutoDetectLongPolling:false,merge:true});
db.enablePersistence().catch(()=>{});
const $=s=>document.querySelector(s),DOM='@qcsasirangan.com',VER='1.8.0',TS=()=>firebase.firestore.FieldValue.serverTimestamp();
const IC={back:'M15 18l-6-6 6-6',chev:'M9 6l6 6-6 6',out:'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',plus:'M12 5v14M5 12h14',x:'M18 6L6 18M6 6l12 12',pdf:'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6',check:'M20 6L9 17l-5-5',lock:'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z',unlock:'M7 11V8a5 5 0 019.5-2M5 11h14v10H5z',clock:'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18',dl:'M12 3v12m0 0l-4-4m4 4l4-4M5 21h14',flask:'M9 3h6M10 3v6L5 19a2 2 0 002 2h10a2 2 0 002-2l-5-10V3',box:'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',grain:'M12 21V8M12 8c0-3 2-5 4-5 0 3-1 5-4 5zM12 8C12 5 10 3 8 3c0 3 1 5 4 5zM12 14c0-3 2-5 4-5 0 3-1 5-4 5zM12 14c0-3-2-5-4-5 0 3 1 5 4 5z',fac:'M3 21V10l6 4v-4l6 4V6h3v15z',sl:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6',hist:'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5M12 7v5l3 2',drop:'M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',wave:'M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0',pulse:'M3 12h4l3-8 4 16 3-8h4',bolt:'M13 2L4 14h7l-1 8 9-12h-7z'};
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const FULL='Program Aplikasi Manajemen Analisis Quality Control';
const DIV={fg:['box','Finished Good (FG)'],rm:['grain','Raw Material (RM)'],process:['fac','Process']};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isNaN(n)?null:n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fdate=s=>s?s.split('-').reverse().join('/'):'';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const autoN=d=>new Date(d+'T00:00').getDay()==1?3:2;
let bgSel=null,pv={},arc=null,me=null,settings={},view={name:'login'},S=null,unsub=null,timer=null,last='[]',pend=null,hist=null,cur=[],hf={t:'',s:''},pk={},fls=[],als=[],loadErr='',nms=[],rs={},rdate='',rml=null;
const DV=t=>t.div||'process',COL=t=>DV(t)=='rm'?'rm_data':'process_sheets';
const mk=(p,t)=>({p,t,u:'%',lbl:p+'b',f:[[p+'k','Botol kosong (g)'],[p+'s','Sampel (g)'],[p+'a','Botol akhir (g)']],c:o=>{const k=num(o[p+'k']),s=num(o[p+'s']),a=num(o[p+'a']);return s>0&&k!==null&&a!==null?(k+s-a)/s*100:null}});
const rtb=(t,k,l)=>({t,u:'',f:[[k,l]],c:o=>num(o[k])});
const T={
ffa:{name:'Free Fatty Acid (FFA)',s:'FFA',rsm:1,ico:'drop',rl:'Line',n:9,multi:1,koh:1,rm:'FFA (%) = 25,6 × N KOH × Volume titrasi ÷ Berat sampel',B:[{u:'%',f:[['s','Berat sampel (g)'],['v','Volume titrasi (mL)']],c:(o,N)=>{const s=num(o.s),v=num(o.v);return N>0&&s>0&&v!==null?25.6*N*v/s:null}}]},
av:{name:'Acid Value (AV)',s:'AV',rsm:1,ico:'flask',rl:'Line',n:9,koh:1,flv:1,sm:1,rm:'Berat sampel terisi otomatis = Labu akhir − Labu kosong\nAV = 56,1 × N KOH × Volume ÷ Berat sampel\nSatu line boleh berisi lebih dari satu flavour (tombol Tambah sampel). Standar sesuai kode flavour (Pengaturan).',B:[{u:'mg KOH/g',au:{w:o=>{const k=num(o.k),a=num(o.a);return a!==null&&k!==null?a-k:null}},f:[['k','Labu kosong (g)'],['a','Labu akhir (g)'],['w','Berat sampel (g) • otomatis','auto'],['v','Volume KOH (mL)']],c:(o,N)=>{const k=num(o.k),a=num(o.a),v=num(o.v),w=a-k;return N>0&&v!==null&&w>0?56.1*N*v/w:null}}]},
fc:{name:'Kadar Lemak (Fat Containt)',s:'FC',rsm:1,ico:'layers',rl:'Line',n:9,flv:1,sm:1,rm:'FC (%) = (Berat akhir − Berat awal) ÷ Berat sampel × 100\nSatu line boleh berisi lebih dari satu flavour (tombol Tambah sampel). Standar sesuai kode flavour (Pengaturan).',B:[{u:'%',f:[['s','Berat sampel (g)'],['a','Berat awal (g)'],['b','Berat akhir (g)']],c:o=>{const s=num(o.s),a=num(o.a),b=num(o.b);return s>0&&a!==null&&b!==null?(b-a)/s*100:null}}]},
ka:{name:'Kadar Air (Moisture Containt)',s:'KA',rsm:1,ico:'wave',rl:'Line',n:9,flv:1,sm:1,rm:'KA (%) = (Botol kosong + Sampel − Botol akhir) ÷ Sampel × 100\nDihitung terpisah: Adonan Mie dan Finished Good. Satu line boleh berisi beberapa flavour.',B:[mk('ad_','Adonan Mie'),mk('mi_','Finished Good')]},
rt:{name:'Rapid Test',s:'RT',ico:'check',rl:'Line',n:9,flv:1,raw:1,rt:1,rm:'Isi Hasil Rapid Test tiap line. Di atas standar maksimal flavour → lakukan resampling (sampai 3 kali) dan isi hasilnya.',B:[rtb('Rapid Test','h','Rapid Test'),rtb('Resampling 1','rs','Hasil resampling 1'),rtb('Resampling 2','rs2','Hasil resampling 2'),rtb('Resampling 3','rs3','Hasil resampling 3')]},
alk:{name:'Alkali',s:'ALK',lb:'Alkali',ico:'pulse',rl:'Kolom',n:9,multi:1,dn:2,alk:1,rm:'Isi OPR/JA, lalu data tiap kolom (tangki): Kd. Lot, formula, volume, viskositas, pH, SG.\nNilai di luar standar formula ditandai merah.',B:[]},
tp:{name:'Tepung',s:'TP',div:'rm',ico:'grain',ns:1,cust:1,rl:'Baris',rm:'Bagian atas: Kadar Gluten & Iron Spot. Bagian bawah: Kadar Abu. Kode tepung dan standar diatur di Pengaturan RM.',B:[]},
mg:{name:'Minyak Goreng',s:'MG',div:'rm',ico:'drop',ns:1,rl:'Uji',n:4,koh:1,tio:1,side:1,numt:1,rm:'FFA (%) = 25,6 × N KOH × Volume titrasi ÷ Berat sampel\nPOV = (Volume titrasi × N Tiosulfat × 1000) ÷ Berat sampel',B:[{t:'FFA',u:'%',f:[['s','Berat sampel (g)'],['v','Volume titrasi (mL)']],c:(o,N)=>{const s=num(o.s),v=num(o.v);return N>0&&s>0&&v!==null?25.6*N*v/s:null}},{t:'POV',u:'meq/kg',f:[['ps','Berat sampel (g)'],['pv','Volume titrasi (mL)']],c:(o,N,X)=>{const s=num(o.ps),v=num(o.pv);return X>0&&s>0&&v!==null?v*X*1000/s:null}}]},
sn:{name:'Seasoning',s:'SN',div:'rm',ico:'layers',ns:1,rl:'Baris',n:4,sm:1,rowin:1,rm:'KA (%) = (Berat kosong + Sampel − Berat akhir) ÷ Sampel × 100\nIsi Lot dan kode flavour, lalu sampel per jenis (B, C, Si, K, mix). Satu baris bisa banyak sampel.',B:[{u:'%',lbl:'nb',f:[['k','Berat kosong (g)'],['s','Berat sampel (g)'],['a','Berat akhir (g)']],c:o=>{const k=num(o.k),s=num(o.s),a=num(o.a);return s>0&&k!==null&&a!==null?(k+s-a)/s*100:null}}]}
};
Object.entries(T).forEach(([k,t])=>t.k=k);
const DA=`A040|Kuning bening|10|11.5|1.02|1.035|2|9
A146|Kuning|9|11|1.02|1.04|5|80
A332|Kuning krem|9|12|1.02|1.04|5|95
A335|Kuning kehijauan|10|12|1.02|1.035|4|150
A336|Kuning bening|10.5|12|1.02|1.035|7|180
A343|Kuning bening|10|12|1.02|1.035|7|150
A353|Kuning kepulihan|9.5|11.5|1.02|1.035|8|110
A423|Kuning kepulihan|9|12|1.02|1.035|6|95
A444|Kuning|9|11|1.02|1.045|2|9
A469|Kuning|9.5|11.5|1.02|1.06|2|50
A467|Kuning kepulihan|9|11.5|1.02|1.045|2|25
A474|Kuning pekat kehijauan|9.5|11|1.02|1.035|6|100
A475|Kuning|9.5|11.5|1.02|1.06|2.5|25
A491|Kuning kepulihan|9|11|1.02|1.04|5|200
A493|Kuning bening|10|12.5|1.02|1.045|150|250
A494|Kuning bening|10|12.5|1.02|1.045|150|250
A495|Putih|8.5|11|1.02|1.05|2|20
A497|Kuning kepulihan|7.5|9|1.02|1.03|3|50
A498|Hijau Tua|9|11|1.01|1.03|3|50
A503|Kekuningan|10|11.5|1|1.02|10|250
A506|Kuning kepulihan|7.5|10.5|1.02|1.04|1|20
A507|Kuning|9.5|11.5|1.01|1.05|1|60
A499|Kuning|10|12|1.02|1.045|1|25
A508|Kuning|8|11|1.02|1.06|1|10
A509|Kuning|9|11|1.02|1.06|1|10
A527|Kuning|8.5|11|1.02|1.05|1|10
A550|Kuning kepulihan|7.5|10.5|1.02|1.04|1|20
A551|Kuning kepulihan|7.5|10.5|1.02|1.04|1|20
A552|Kuning|8.5|10.5|1.03|1.045|1|10
A554|Kuning|9.5|11.5|1.03|1.045|2|20
A556|Kuning|9.5|11.5|1.025|1.04|2|10
A562|Kuning kehijauan|9|12|1.02|1.04|1|60
A569|Kuning|9.5|11.5|1.03|1.04|2|10`.split('\n').reduce((o,l)=>{const [c,k,a,b,e,f,g,h]=l.split('|');o[c]={color:k,phMin:a,phMax:b,sgMin:e,sgMax:f,viMin:g,viMax:h};return o},{});
const DFL={CAK:{name:'Cakra Kembar'},STH:{name:'Segitiga Hijau'},STB:{name:'Segitiga Biru'},TP:{name:'Tepung Payung'},TPK:{name:'Tapioka'}};
const DTY={B:'Bumbu',C:'Cabe',Si:'Solid Ingredient',K:'Kecap',mix:'Minyak dan Kecap'};
const RD={gl:2,ab:2,rffa:3,rpov:2,skr:2};
const P=()=>Object.assign({decimals:3,limits:{},flavours:{},alk:DA},settings.process);
const cfg=()=>P().limits._cfg||{},rc=()=>settings.rm?.cfg||{};
const RJN=[['B','Bumbu'],['C','Cabe'],['Si','Solid Ingredient'],['K','Kecap'],['mix','Minyak dan Kecap']].map(([c,n])=>({c,n}));
const RTP=[['CAK','Cakra Kembar'],['STH','Segitiga Hijau'],['STB','Segitiga Biru'],['TP','Tepung Payung'],['TPK','Tapioka']].map(([c,n])=>({c,n}));
const rjn=()=>rc().jn?.length?rc().jn:RJN,rtp=()=>rc().tp?.length?rc().tp:RTP,ris=()=>rc().is?.length?rc().is:['50','100','150','200'],rgl=()=>rc().gl||'Berat gluten',rnames=()=>rc().names?.length?rc().names:['FAJ','SUG','IMB'];
const tpStd=c=>rtp().find(x=>x.c==(c||'').toUpperCase())||{};
const dec=ty=>{const rm=['tpg','tpa','mg','sn'].includes(ty),m=rm?rc().dec:cfg().dec,v=m?.[ty];return v===undefined||v===''||isNaN(v)?(rm?2:Number(P().decimals)||3):+v};
const names=d=>{if(d=='rm')return rnames();const n=cfg().names;return Array.isArray(n)&&n.length?n:['FAJ','SUG','IMB']};
const defn=(sh,d)=>{const l=names(d);return l[(+sh||1)-1]||l[0]};
const fmt=(v,ty)=>v.toFixed(dec(ty)).replace('.',',');
const show=(v,t,b,o)=>t.raw?String(o[b.f[0][0]]).replace('.',','):fmt(v,t.k);
const aStd=fm=>{let k=(fm||'').toUpperCase().replace(/\s/g,'');if(/^\d+$/.test(k))k='A'+k;return P().alk[k]};
const aBad=r=>{const q=aStd(r.fm);if(!q)return{};return{vi:bad(num(r.vi),{min:q.viMin,max:q.viMax}),ph:bad(num(r.ph),{min:q.phMin,max:q.phMax}),sg:bad(num(r.sg),{min:q.sgMin,max:q.sgMax})}};
const rg=(a,b)=>`${a||'-'}–${b||'-'}`.replace(/\./g,',');
const bad=(v,l={})=>v!==null&&((num(l.min)!==null&&v<num(l.min))||(num(l.max)!==null&&v>num(l.max)));
const okR=(v,mn,mx)=>v===null||(num(mn)===null&&num(mx)===null)?null:!bad(v,{min:mn,max:mx});
const samples=r=>[r,...(r.x||[])];
const smFilled=o=>Object.entries(o).some(([k,v])=>!['x','rs','of','sid'].includes(k)&&!(o.rs&&k=='fl')&&String(v).trim()!=='');
const rowFilled=r=>samples(r).some(smFilled);
const hasData=s=>s.rows.some(rowFilled)||(s.rows2||[]).some(rowFilled);
const shl=s=>s.shift=='U'?'URGENT':s.shift?'Shift '+s.shift:'';
const limOf=(ty,o,b,r)=>{const f=P().flavours[(o.fl||'').toUpperCase()]||{},L=P().limits;
  if(ty=='sn'){const x=rc().sn?.find(z=>z.c==(r?.fl||'').toUpperCase());return{max:x?.std?.[o.jn]}}
  if(ty=='mg')return rc().mgStd?.[b.t=='FFA'?'ffa':'pov']||{};
  if(ty=='ka')return b.p=='ad_'?{min:f.adMin,max:f.adMax}:{min:f.miMin,max:f.miMax};
  if(ty=='rt')return{max:f.rtMax||L.rt?.max};
  if(ty=='av'||ty=='fc'){const g=L[ty]||{};return{min:f[ty+'Min']||g.min,max:f[ty+'Max']||g.max}}
  return L[ty]||{}};
const stdTxt=(t,o,r)=>{const p=t.B.map((b,bi)=>{if(t.rt&&bi>0)return'';const l=limOf(t.k,o,b,r),mn=num(l.min)!==null,mx=num(l.max)!==null;if(!mn&&!mx)return'';return(b.t&&!t.rt&&!t.rowin?b.t+' ':'')+(mn&&mx?l.min+'–'+l.max:mx?'maks '+l.max:'min '+l.min)}).filter(Boolean);return p.length?('Std: '+p.join(' • ')).replace(/\./g,','):''};
const access=k=>me.role==k||me.role=='spv';
const canEdit=k=>me.role==k||(me.role=='spv'&&settings[k]?.spvCanEdit===true);
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',2800)};
const typing=()=>/\b(cell|fi|ai|ni|ri)\b/.test(document.activeElement?.className||'');
const btn=(i,l,c,a,x='')=>`<button class="btn ${c}" data-a=${a} ${x}>${ic(i,18)}<span>${l}</span></button>`;
const mc=(i,t,s,a,c='')=>`<button class="mc ${c}" ${a}><span class=tile>${ic(i,22)}</span><span class=tx><b>${t}</b><small>${s}</small></span>${ic('chev',18)}</button>`;

auth.onAuthStateChanged(async u=>{
  if(!u){me=null;return go('login')}
  try{const d=await db.collection('users').doc(u.uid).get();
    if(!d.exists){toast('Akun belum diatur role-nya');return auth.signOut()}
    me={uid:u.uid,...d.data()};me.role=String(me.role||'').trim().toLowerCase();me.role=String(me.role||'').trim().toLowerCase();
    db.collection('settings').onSnapshot(q=>{q.forEach(d=>settings[d.id]=d.data());if(S&&view.name=='sheet')render()},err=>toast('Pengaturan gagal dimuat: '+(err.code||err.message)));
    go('home')}catch(e){toast('Gagal memuat akun: '+e.message);auth.signOut()}
});

const hdr=(t,sub)=>`<div class=top>${view.name!='home'?`<button class=bk data-a=back>${ic('back')}</button>`:''}<div><b>${t}</b><small>${sub||''}</small></div>${view.name=='home'?`<button class=bk data-a=out>${ic('out',18)}</button>`:''}</div>`;
const PAL=[['#0e5230','Hijau'],['#0b3a66','Biru'],['#4a1d6b','Ungu'],['#6b1d1d','Marun'],['#5a3b12','Cokelat'],['#1f2a30','Abu gelap'],['#000000','Hitam']];
const PV=['process','analys','pick','sheet','history','shiftrep','psettings','urgent'];
const isRm=()=>{const v=view,t=T[v.type];return['rmmenu','rmset','rmrep'].includes(v.name)||(['pick','sheet'].includes(v.name)&&t&&DV(t)=='rm')||(v.name=='urgent'&&v.dv=='rm')};
const mode=()=>{try{return localStorage.getItem('mode')}catch(e){return null}};
const applyBg=()=>{const rm=isRm(),m=mode(),lt=m?m=='light':rm,c=bgSel!==null?bgSel:cfg().bg;document.body.classList.toggle('lt',lt);document.body.style.background=(!lt&&!rm&&PV.includes(view.name)&&c)?`linear-gradient(165deg,${c},#05080a 60%,#000) fixed`:''};
const FG=[['Kadar Air Adonan (%)','ad'],['Kadar Air Finished Good (%)','mi'],['Acid Value (AV)','av'],['Kadar Lemak (%)','fc']];
const FK=['name','adMin','adMax','miMin','miMax','avMin','avMax','fcMin','fcMax','rtMax'];
const DK=['ffa','av','fc','ka','rt'],ORD=['ffa','av','fc','ka','rt','alk'];
const pvv=(id,d)=>pv[id]!==undefined?pv[id]:d;
const jsel=(o,i,j,dis)=>`<select class=cell data-i=${i} data-j=${j} data-k=jn ${dis}><option value="">Jenis</option>${rjn().map(x=>`<option value="${esc(x.c)}" ${o.jn==x.c?'selected':''}>${esc(x.c)}${x.n?' — '+esc(x.n):''}</option>`).join('')}</select>`;
const flsel=(o,i,j,dis)=>{const l=Object.entries(P().flavours),cur=(o.fl||'').toUpperCase();if(!l.length)return `<input class="cell fl" data-i=${i} data-j=${j} data-k=fl placeholder="Kode flavour (isi di Pengaturan)" value="${esc(o.fl)}" ${dis}>`;const op=!cur||l.some(([c])=>c==cur)?l:[[cur,{}],...l];return `<select class="cell fl" data-i=${i} data-j=${j} data-k=fl ${dis}><option value="">Kode flavour</option>${op.map(([c,v])=>`<option value="${esc(c)}" ${c==cur?'selected':''}>${esc(c)}${v.name?' — '+esc(v.name):''}</option>`).join('')}</select>`};
const modeCard=()=>{const m=mode()||(isRm()?'light':'dark');return `<div class=card><h3>Mode Tampilan</h3><p style="margin-bottom:10px">Gelap atau terang untuk seluruh aplikasi di HP ini.</p><div class=btns>${btn('clock','Gelap',m=='dark'?'':'alt','mode','data-m=dark')}${btn('check','Terang',m=='light'?'':'alt','mode','data-m=light')}</div></div>`};
const smp=(o,i,j,t,dis,ro,r)=>{const sm=samples(r),orig=o.of?sm.findIndex(z=>z.sid==o.of)+1:0,lab=o.rs?`<span class="no rl" style="font-size:12px;white-space:nowrap">R${o.rs} • S${orig}</span>`:t.sm?`<span class=no style="font-size:12px;opacity:.8">S${j+1}</span>`:'';
 return `<div class=smp${j?` style="border-top:1px solid var(--ln);margin-top:12px;padding-top:10px${o.rs?';border-left:3px solid #ffb74d;padding-left:8px':''}"`:''}><div class=rh style="margin-bottom:4px">${t.flv?`${lab}${flsel(o,i,j,dis)}`:t.rowin?`<span class=no style="font-size:12px;opacity:.8">S${j+1}</span>${jsel(o,i,j,dis)}`:`${lab}<span class=fn style="margin:0">${o.rs?'Hasil resampling':'Hasil'}</span>`}${t.B.length==1?`<span class=res id=r${i}_${j}_0>—</span>`:''}${j&&!ro?`<button class=ix data-a=sdel data-i=${i} data-j=${j}>${ic('x',16)}</button>`:''}</div>${t.flv||t.rowin||t.rsm?`<div class=fn id=fn${i}_${j}></div>`:''}<div class="${t.side?'g g2':''}">${t.B.map((b,bi)=>`<div class=blk>${b.t?`<div class=bh><span>${b.t}${t.numt?' '+(i+1):''}</span><span class=res id=r${i}_${j}_${bi}>—</span></div>`:''}${b.lbl?`<input class="cell lbl" data-i=${i} data-j=${j} data-k=${b.lbl} placeholder="No. botol" value="${esc(o[b.lbl])}" ${dis}>`:''}<div class="g ${t.side?'g1':b.f.length>3?'g2':'g'+b.f.length}">${b.f.map(([k,l,ty])=>ty=='auto'?`<label>${l}<input readonly class=auto id=au${i}_${j}_${bi} style="border-style:dashed;opacity:.9" placeholder="otomatis"></label>`:`<label>${l}<input class=cell data-i=${i} data-j=${j} data-k=${k} inputmode=decimal value="${esc(o[k])}" ${dis}></label>`).join('')}</div></div>`).join('')}</div>${t.rsm&&!o.rs&&!ro?`<button class="btn alt rsb" id=rb${i}_${j} data-a=rsmp data-i=${i} data-j=${j} style="display:none">${ic('pulse',18)}<span id=rbt${i}_${j}>Resampling</span></button>`:''}</div>`};
const row=(r,i,t,dis,ro)=>`<div class=row><div class=rh><span class=no>${t.rl} ${i+1}</span>${t.rowin?`<input class=cell style="max-width:84px;min-height:40px" data-i=${i} data-k=lot placeholder="Lot" value="${esc(r.lot)}" ${dis}><input class="cell fl" list=fdl data-i=${i} data-k=fl placeholder="Kode flavour" value="${esc(r.fl)}" ${dis}>`:''}${ro?'':`<button class=ix style="margin-left:auto" data-a=del data-i=${i}>${ic('x',18)}</button>`}</div>${t.rowin?`<div class=fn id=fnr${i}></div>`:''}${samples(r).map((o,j)=>smp(o,i,j,t,dis,ro,r)).join('')}${t.sm&&!ro?btn('plus','Tambah sampel di line ini','alt','sadd','data-i='+i):''}</div>`;
const tpin=(sec,i,k,l,v,dis,x='')=>`<label>${l}<input class=cell data-sec=${sec} data-i=${i} data-k=${k} ${x} value="${esc(v)}" ${dis}></label>`;
const tpUI=(dis,ro)=>{const isO=ris(),gl=rgl(),dl=`<datalist id=tpl>${rtp().map(x=>`<option value="${esc(x.c)}">${esc(x.n)}</option>`).join('')}</datalist>`,del=(s,i)=>ro?'':`<button class=ix style="margin-left:auto" data-a=tdel data-sec=${s} data-i=${i}>${ic('x',18)}</button>`;
 return dl+`<div class=sec>Kadar Gluten & Iron Spot</div>${S.rows.map((r,i)=>`<div class=row><div class=rh><span class=no>Gluten ${i+1}</span>${del(1,i)}</div><div class="g g2">${tpin(1,i,'kd','Kode tepung',r.kd,dis,'list=tpl style="text-transform:uppercase"')}<label>Iron Spot<select class=cell data-sec=1 data-i=${i} data-k=is ${dis}><option value=""></option>${[...new Set([...isO,...(r.is?[r.is]:[])])].map(x=>`<option ${x==r.is?'selected':''}>${esc(x)}</option>`).join('')}</select></label></div><div class=fn id=tn1_${i}></div><div class="g g2" style="margin-top:8px">${tpin(1,i,'s','Berat sampel (g)',r.s,dis,'inputmode=decimal')}${tpin(1,i,'g',esc(gl)+' (g)',r.g,dis,'inputmode=decimal')}</div><div class=rh style="margin-top:8px"><span class=fn style="margin:0">Kadar gluten (%)</span><span class=res id=tg${i}>—</span></div></div>`).join('')}${ro?'':btn('plus','Tambah baris gluten','alt','tadd','data-sec=1')}
 <div class=sec>Kadar Abu</div>${(S.rows2||[]).map((r,i)=>`<div class=row><div class=rh><span class=no>Abu ${i+1}</span>${del(2,i)}</div><div class="g g2">${tpin(2,i,'kd','Kode tepung',r.kd,dis,'list=tpl style="text-transform:uppercase"')}${tpin(2,i,'no','No. sampel',r.no,dis)}</div><div class=fn id=tn2_${i}></div><div class="g g3" style="margin-top:8px">${tpin(2,i,'a','Berat akhir (g)',r.a,dis,'inputmode=decimal')}${tpin(2,i,'k','Berat cawan kosong (g)',r.k,dis,'inputmode=decimal')}${tpin(2,i,'s','Berat sampel (g)',r.s,dis,'inputmode=decimal')}</div><div class=rh style="margin-top:8px"><span class=fn style="margin:0">Kadar abu (%)</span><span class=res id=ta${i}>—</span></div></div>`).join('')}${ro?'':btn('plus','Tambah baris abu','alt','tadd','data-sec=2')}`};
const rowA=(r,i,dis,ro)=>`<div class=row><div class=rh><span class=no>Kolom ${i+1}</span><input class="cell fl" data-i=${i} data-k=lot placeholder="Kd. Lot (T02)" value="${esc(r.lot)}" ${dis}>${ro?'':`<button class=ix data-a=del data-i=${i}>${ic('x',18)}</button>`}</div><div class="g g2"><label>Formula<input class=cell style="text-transform:uppercase" list=adl data-i=${i} data-k=fm value="${esc(r.fm)}" ${dis}></label><label>Volume (L)<input class=cell inputmode=decimal data-i=${i} data-k=vol value="${esc(r.vol)}" ${dis}></label></div><div class=fn id=fn${i} style="margin:8px 0 0"></div><div class="g g3" style="margin-top:8px">${[['vi','Viskositas'],['ph','pH'],['sg','SG']].map(([k,l])=>`<label>${l}<input class=cell inputmode=decimal data-i=${i} data-k=${k} value="${esc(r[k])}" ${dis}></label>`).join('')}</div><div class=fn id=st${i} style="margin:8px 0 0"></div></div>`;
function recalcAlk(){S.rows.forEach((r,i)=>{const b=aBad(r),q=aStd(r.fm);['vi','ph','sg'].forEach(k=>{const el=document.querySelector(`[data-i="${i}"][data-k="${k}"]`);if(el)el.classList.toggle('bad',!!b[k])});const st=$('#st'+i),fn=$('#fn'+i);if(fn)fn.textContent=q?q.color:(r.fm?'Formula tidak ada di standar':'');if(st)st.textContent=q?`Std • Visk ${rg(q.viMin,q.viMax)} • pH ${rg(q.phMin,q.phMax)} • SG ${rg(q.sgMin,q.sgMax)}`:''});const a=$('#avg');if(a)a.textContent=''}
const SUB={ffa:'Beberapa uji per shift • otomatis',av:'9 line • flavour & sampel ganda',fc:'9 line • flavour & sampel ganda',ka:'9 line • adonan & finished good',rt:'Maksimal per flavour • resampling 1–3x',alk:'Beberapa uji per shift • cek standar formula'};
const rin=(g,i,k,ph,v,x='')=>`<input class=ri data-g=${g} data-i=${i} data-k=${k} placeholder="${ph}" value="${esc(v)}" ${x}>`;
const rdl=(g,t)=>`<button class=ix data-a=rdel data-g=${g} data-i=${t}>${ic('x',18)}</button>`;
const V={
login:()=>`<div class=login><div class=logo style="width:104px;height:104px;background:#fff;overflow:hidden"><img src=logo.png width=72 height=72 alt=PAMAN></div><h1 style="letter-spacing:.14em;margin-bottom:8px">PAMAN QC</h1><p style="color:var(--gold);letter-spacing:.06em;text-transform:uppercase;font-size:11.5px;line-height:1.6;margin:0 8px 6px">${FULL}</p><p style="font-size:12px">v${VER}</p><input id=u placeholder="Username" autocapitalize=none><input id=p type=password placeholder="Password" autocapitalize=none autocorrect=off autocomplete=off><button class=btn data-a=login><span>Masuk</span></button></div>`,
home:()=>hdr('Beranda',`${esc(me.name)} • ${me.role=='spv'?'Supervisor':(DIV[me.role]||['','Role belum dikenal'])[1]}`)+`<div class=wrap>${Object.entries(DIV).map(([k,[i,n]])=>mc(i,n,access(k)?(k=='process'?'Process Analys & Field':k=='rm'?'Tepung, Minyak Goreng, Seasoning':'Segera hadir'):'Tidak ada akses',`data-a=div data-v=${k}`,access(k)?'':'lock')).join('')}${me.role=='spv'?mc('sl','Izin Supervisor','Atur hak edit Supervisor','data-a=go data-v=settings'):''}<div style="text-align:center;margin-top:26px;color:var(--mu);font-size:12px;line-height:1.7"><b style="color:var(--gold);letter-spacing:.2em">PAMAN QC</b><br>${FULL}<br>v${VER}</div></div>`,
soon:()=>hdr({field:'Process Field',cangkang:'Cangkang',ingredient:'Ingredient'}[view.type]||(DIV[view.type]||['',''])[1])+`<div class=wrap><div class=card style="text-align:center;padding:36px 16px"><div class=logo style="width:64px;height:64px">${ic('clock',28)}</div><h3 style="margin-top:18px">Segera hadir</h3><p>Menu ini sedang disiapkan.</p></div></div>`,
process:()=>hdr('Process')+`<div class=wrap>${mc('flask','Process Analys','FFA, AV, Lemak, Kadar Air, Rapid Test, Alkali','data-a=go data-v=analys')}${mc('sl','Pengaturan','Standar, flavour, nama analis & tampilan','data-a=go data-v=psettings')}${mc('fac','Process Field','Segera hadir','data-a=go data-v=soon data-t=field','soon')}</div>`,
analys:()=>hdr('Process Analys',canEdit('process')?'Bisa input & edit':'Hanya lihat')+`<div class=wrap>${Object.entries(T).filter(([k,t])=>DV(t)=='process').map(([k,t])=>mc(t.ico,t.name,SUB[k],`data-a=go data-v=pick data-t=${k}`)).join('')}${mc('bolt','Urgent','Uji mendadak di luar shift','data-a=urgent data-dv=process')}${mc('pdf','Laporan Shift','Gabungan semua analisa per shift','data-a=go data-v=shiftrep')}${mc('hist','Riwayat & Laporan','Filter, PDF, bagikan, ekspor CSV','data-a=hist')}${mc('box','Ruang Arsip','Lembar final yang diarsipkan','data-a=arsip')}</div>`,
urgent:()=>hdr('Urgent','Pilih jenis uji yang urgent')+`<div class=wrap><div class=note>Uji mendadak di luar shift. Lembar urgent tersimpan terpisah dan bertanda URGENT di laporan.</div>${(view.dv=='rm'?['tp','mg','sn']:ORD).map(k=>mc(T[k].ico,T[k].name,'Buka lembar urgent',`data-a=urg data-t=${k}`)).join('')}</div>`,
rmmenu:()=>hdr('Raw Material',esc(me.name))+`<div class=wrap>${mc('grain','Tepung','Kadar Abu, Gluten & Iron Spot','data-a=go data-v=pick data-t=tp')}${mc('drop','Minyak Goreng','FFA & POV','data-a=go data-v=pick data-t=mg')}${mc('layers','Seasoning','Kadar Air per lot & flavour','data-a=go data-v=pick data-t=sn')}${mc('box','Cangkang','Segera hadir','data-a=go data-v=soon data-t=cangkang','soon')}${mc('box','Ingredient','Segera hadir','data-a=go data-v=soon data-t=ingredient','soon')}${mc('bolt','Urgent','Uji mendadak','data-a=urgent data-dv=rm')}${mc('pdf','Laporan','Semua laporan RM per tanggal','data-a=rmrep')}${mc('sl','Pengaturan','Tepung, minyak, seasoning & nama analis','data-a=go data-v=rmset')}</div>`,
pick:()=>{const t=T[view.type],dv=DV(t),ur=!!pk.urgent,d=pk.date||today(),sh=pk.shift||'1',mu=t.multi||ur,nt=pk.nt||(ur?1:(t.dn||autoN(d)));return hdr(t.name+(ur?' • URGENT':''),ur||t.ns?'Pilih tanggal':'Pilih tanggal & shift')+`<div class=wrap><div class=note>${esc(t.rm)}</div><label>Tanggal<input id=d type=date value="${d}" data-c=pk></label>${t.ns||ur?'':`<label>Shift<select id=sh data-c=pk>${[1,2,3].map(n=>`<option ${n==sh?'selected':''}>${n}</option>`).join('')}</select></label>`}<label>Nama analis<select id=nm data-c=pk>${names(dv).map(n=>`<option ${n==(pk.nm||defn(sh,dv))?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
 ${mu?`<div class=sec>${ur?'Jumlah uji urgent':'Jumlah uji '+(t.lb||t.s)+' pada shift ini'}</div><div class=step><button class=sq data-a=nt data-n=-1>−</button><b>${nt} uji</b><button class=sq data-a=nt data-n=1>+</button></div><p style="color:var(--mu);font-size:12px;margin:4px 0 14px">${ur?'Tiap uji urgent punya lembar sendiri.':(t.dn?'Default 2 uji per shift.':'Otomatis: Senin 3 uji, hari lain 2 uji.')} Bisa ditambah atau dikurangi.</p>${Array.from({length:nt},(_,i)=>btn(ur?'bolt':'flask',(ur?'Urgent ':(t.lb||t.s)+' ')+(i+1),'alt','open','data-n='+(i+1))).join('')}`:btn('check','Buka lembar','','open')}</div>`},
sheet:()=>{if(!S)return hdr('Memuat…')+`<div class=wrap>${loadErr?'Gagal memuat ('+esc(loadErr)+'). Periksa Firestore Rules dan role akun.':'Memuat data…'}</div>`;const t=T[S.type],dv=DV(t),ro=!canEdit(dv)||S.status=='final',fin=S.status=='final',dis=ro?'disabled':'',fv=P().flavours;
 return hdr((t.lb||t.s)+(S.test?' '+S.test:'')+(S.shift?' • '+shl(S):''),fdate(S.date))+`<div class=wrap><div class=sw><span class="chip ${fin?'f':''}">${fin?'FINAL':'DRAFT'}</span><small style="color:var(--mu)">${esc(S.docNo)}</small></div><div class=note>${esc(t.rm)}</div>
 ${(()=>{const c=S.analis??S.createdBy??'',l=!c||names(dv).includes(c)?names(dv):[c,...names(dv)];return `<label>Nama analis<select class=cell data-k=analis ${dis}>${l.map(n=>`<option ${n==c?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`})()}
 ${t.alk?`<label>OPR/JA<input class=cell data-k=opr placeholder="mis. SH / 15.00 - 18.00" value="${esc(S.opr)}" ${dis}></label><datalist id=adl>${Object.entries(P().alk).map(([c,v])=>`<option value="${c}">${esc(v.color)}</option>`).join('')}</datalist>`:''}
 ${t.koh?`<label>Normalitas KOH<input class=cell data-k=koh inputmode=decimal value="${esc(S.koh)}" ${dis}></label>`:''}${t.tio?`<label>Normalitas Tiosulfat<input class=cell data-k=tio inputmode=decimal value="${esc(S.tio)}" ${dis}></label>`:''}
 ${t.flv?`<datalist id=fdl>${Object.entries(fv).map(([c,v])=>`<option value="${esc(c)}">${esc(v.name)}</option>`).join('')}</datalist>`:''}${t.rowin?`<datalist id=fdl>${(rc().sn||[]).map(x=>`<option value="${esc(x.c)}">${esc(x.n)}</option>`).join('')}</datalist>`:''}
 ${t.cust?tpUI(dis,ro):S.rows.map((r,i)=>t.alk?rowA(r,i,dis,ro):row(r,i,t,dis,ro)).join('')}
 <div class=btns>${ro||t.cust?'':btn('plus','Tambah '+t.rl.toLowerCase(),'alt','add')}${btn('pdf','PDF & Bagikan','gold','pdfS')}</div>
 ${canEdit(dv)?(fin?btn('unlock','Buka kunci','alt','reopen')+(dv=='process'?btn('box','Pindahkan ke Arsip','alt','arcS'):''):btn('check','Finalkan lembar','','final')):''}${btn('clock','Jejak perubahan','alt','audit')}<div id=aud></div></div>`},
history:()=>{const ar=!!view.arsip,src=ar?arc:hist,l=cur=(src||[]).filter(s=>!!s.archived==ar&&(!hf.t||s.type==hf.t)&&(!hf.s||s.shift==hf.s)&&(!hf.d||s.date==hf.d));
 return hdr(ar?'Ruang Arsip':'Riwayat',src?l.length+' lembar':'Memuat…')+`<div class=wrap><div class="g g3"><select data-c=flt data-f=t><option value="">Semua jenis</option>${Object.entries(T).filter(([k,t])=>DV(t)=='process').map(([k,t])=>`<option value=${k} ${hf.t==k?'selected':''}>${t.s}</option>`).join('')}</select><select data-c=flt data-f=s><option value="">Semua shift</option>${[1,2,3,'U'].map(n=>`<option value=${n} ${hf.s==n?'selected':''}>${n=='U'?'Urgent':n}</option>`).join('')}</select><input type=date data-c=flt data-f=d value="${hf.d||''}"></div>${ar?'':btn('dl','Ekspor CSV','alt','csv')}<div style="height:12px"></div>
 ${l.map((s,i)=>`<div class=card><div class=sw style="margin:0"><b style="font-family:Georgia,serif">${T[s.type].lb||T[s.type].s}${s.test?' '+s.test:''} • ${fdate(s.date)} • ${shl(s)}</b><span class="chip ${s.status=='final'?'f':''}">${s.status=='final'?'FINAL':'DRAFT'}</span></div><p>${esc(nmOf(s))} • ${s.rows.filter(rowFilled).length} baris terisi</p><div class=btns>${btn('check','Buka','alt','openH','data-i='+i)}${btn('pdf','PDF','gold','pdfH','data-i='+i)}${canEdit('process')&&(ar||s.status=='final')?btn(ar?'unlock':'box',ar?'Kembalikan':'Arsipkan','alt','arc','data-i='+i):''}</div></div>`).join('')}</div>`},
shiftrep:()=>hdr('Laporan Shift','Gabungan semua analisa')+`<div class=wrap><div class=note>Menggabungkan semua lembar pada tanggal dan shift terpilih menjadi satu PDF. Warna kolom hasil: hijau = sesuai standar, merah = tidak sesuai.</div><label>Tanggal<input id=sd type=date value="${today()}"></label><label>Shift<select id=ssh>${[1,2,3,'U'].map(n=>`<option value=${n}>${n=='U'?'Urgent':n}</option>`).join('')}</select></label><label>Nama analis<select id=snm>${names('process').map(n=>`<option>${esc(n)}</option>`).join('')}</select></label>${btn('pdf','Buat PDF & Bagikan','gold','shiftPdf')}${btn('pdf','PDF Alkali (format lembar)','alt','alkShift')}</div>`,
rmrep:()=>hdr('Laporan RM','Per tanggal')+`<div class=wrap><label>Tanggal<input id=rd type=date value="${rdate}" data-c=rdate></label>${rml?rml.length?btn('pdf','PDF semua laporan hari ini','gold','rmpdfAll')+rml.map((s,i)=>`<div class=card><div class=sw style="margin:0"><b>${T[s.type].name}${s.test?' '+s.test:''}${s.shift=='U'?' • URGENT':''}</b><span class="chip ${s.status=='final'?'f':''}">${s.status=='final'?'FINAL':'DRAFT'}</span></div><p>${esc(nmOf(s))}</p><div class=btns>${btn('check','Buka','alt','rmopen','data-i='+i)}${btn('pdf','PDF','gold','rmpdf','data-i='+i)}</div></div>`).join(''):'<div class=card><p>Belum ada lembar pada tanggal ini.</p></div>':'<p>Memuat…</p>'}</div>`,
settings:()=>hdr('Izin Supervisor','Khusus Supervisor')+`<div class=wrap><div class=card><h3>Izin edit Supervisor</h3>${Object.entries(DIV).map(([k,[i,n]])=>`<div class=sw><span>${n}</span><input class=tg type=checkbox data-c=tog data-d=${k} ${settings[k]?.spvCanEdit?'checked':''}></div>`).join('')}<p>Aktif = SPV boleh edit. Nonaktif = hanya lihat.</p></div></div>`,
psettings:()=>{const L=P().limits,bg=bgSel!==null?bgSel:(cfg().bg||'');return hdr('Pengaturan','Standar, flavour & tampilan')+`<div class=wrap>${modeCard()}
 <div class=card><h3>Warna Latar Menu Process</h3><p style="margin-bottom:10px">Hanya mengubah latar di dalam menu Process (mode gelap).</p><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${PAL.map(([c,n])=>`<button title="${n}" data-a=bg data-col="${c}" style="width:44px;height:44px;border-radius:50%;background:${c};border:${bg==c?'3px solid #d4b24c':'1px solid rgba(255,255,255,.3)'}"></button>`).join('')}<button data-a=bg data-col="" class="btn alt" style="width:auto;margin:0;padding:0 14px;min-height:44px">Bawaan</button><input type=color id=bgc data-c=bgc value="${/^#[0-9a-f]{6}$/i.test(bg)?bg:'#0e5230'}" style="width:56px;padding:2px"></div></div>
 <div class=card><h3>Parameter Analisa</h3><div class=sec style="margin-top:0">Angka di belakang koma</div><div class="g g2">${DK.map(k=>`<label>${T[k].s}<select id=dc_${k}>${[0,1,2,3,4,5].map(n=>`<option ${n==pvv('dc_'+k,dec(k))?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div>
 <label>Normalitas KOH default<input id=koh inputmode=decimal value="${esc(pvv('koh',P().koh||''))}"></label>
 <div class=sec>Nama analis (tambah / ubah)</div>${nms.map((n,i)=>`<div class=sw style="gap:8px;margin-bottom:8px"><input class=ni style="text-transform:uppercase" data-i=${i} placeholder="Kode nama" value="${esc(n)}"><button class=ix data-a=ndel data-i=${i}>${ic('x',18)}</button></div>`).join('')}${btn('plus','Tambah nama','alt','nadd')}
 <div class=sec>Standar umum (di luar standar ditandai)</div>${['ffa','av','fc'].map(k=>`<label>${T[k].name}</label><div class="g g2"><input id=lm_${k} inputmode=decimal placeholder="Min" value="${esc(pvv('lm_'+k,L[k]?.min))}"><input id=lx_${k} inputmode=decimal placeholder="Maks" value="${esc(pvv('lx_'+k,L[k]?.max))}"></div><div style="height:10px"></div>`).join('')}<label>Rapid Test — maksimal umum</label><input id=lx_rt inputmode=decimal placeholder="Maks" value="${esc(pvv('lx_rt',L.rt?.max))}"><p>AV, Lemak, Kadar Air, dan Rapid Test diutamakan memakai standar per flavour di bawah.</p></div>
 <div class=card><h3>Flavour</h3><p>Kode, nama, dan standar tiap flavour: Kadar Air, AV, Kadar Lemak, Rapid Test.</p>${fls.map((f,i)=>`<details class=fr ${f.code?'':'open'}><summary>${esc(f.code||'Flavour baru')} • ${esc(f.name)}${f.rtMax?' • Rapid ≤ '+esc(f.rtMax):''}</summary><div class=g style="grid-template-columns:1fr 2fr 38px;margin-top:10px"><input class=fi style="text-transform:uppercase" data-i=${i} data-k=code placeholder="Kode" value="${esc(f.code)}"><input class=fi data-i=${i} data-k=name placeholder="Nama lengkap" value="${esc(f.name)}"><button class=ix data-a=fdel data-i=${i}>${ic('x',18)}</button></div>${FG.map(([l,k])=>`<label style="margin-top:8px">${l}</label><div class="g g2"><input class=fi inputmode=decimal data-i=${i} data-k=${k}Min placeholder="Min" value="${esc(f[k+'Min'])}"><input class=fi inputmode=decimal data-i=${i} data-k=${k}Max placeholder="Maks" value="${esc(f[k+'Max'])}"></div>`).join('')}<label style="margin-top:8px">Rapid Test — maksimal</label><input class=fi inputmode=decimal data-i=${i} data-k=rtMax placeholder="Maks" value="${esc(f.rtMax)}"></details>`).join('')}${btn('plus','Tambah flavour','alt','fadd')}</div>
 <div class=card><h3>Standar Formula Alkali</h3><p>Warna, pH, SG, dan viskositas (cps) per formula. Nilai awal dari tabel standar larutan alkali.</p><input id=aq placeholder="Cari formula (mis. A494)">${als.map((f,i)=>`<details class=fr data-q="${esc((f.code||'')+' '+(f.color||''))}" ${f.code?'':'open'}><summary>${esc(f.code||'Formula baru')} • ${esc(f.color)}</summary><div class=g style="grid-template-columns:1fr 2fr 38px;margin-top:10px"><input class=ai style="text-transform:uppercase" data-i=${i} data-k=code placeholder="Kode" value="${esc(f.code)}"><input class=ai data-i=${i} data-k=color placeholder="Warna" value="${esc(f.color)}"><button class=ix data-a=adel data-i=${i}>${ic('x',18)}</button></div>${[['pH','ph'],['Specific Gravity','sg'],['Viskositas (cps)','vi']].map(([l,k])=>`<label style="margin-top:8px">${l}</label><div class="g g2"><input class=ai inputmode=decimal data-i=${i} data-k=${k}Min placeholder="Min" value="${esc(f[k+'Min'])}"><input class=ai inputmode=decimal data-i=${i} data-k=${k}Max placeholder="Maks" value="${esc(f[k+'Max'])}"></div>`).join('')}</details>`).join('')}${btn('plus','Tambah formula','alt','aadd')}${btn('hist','Kembalikan ke standar awal','alt','areset')}</div>
 ${btn('check','Simpan pengaturan','','saveSet')}</div>`},
rmset:()=>{const m=rc().mgStd||{},dc=rc().dec||{};return hdr('Pengaturan RM','Standar & parameter')+`<div class=wrap>${modeCard()}
 <div class=card><h3>Nama analis</h3>${rs.nm.map((n,i)=>`<div class=sw style="gap:8px;margin-bottom:8px">${rin('nm',i,'','Kode nama',n,'style="text-transform:uppercase"')}${rdl('nm',i)}</div>`).join('')}${btn('plus','Tambah nama','alt','radd','data-g=nm')}</div>
 <div class=card><h3>Parameter</h3><div class="g g2"><label>Normalitas KOH default<input id=rv_koh inputmode=decimal value="${esc(pvv('rv_koh',rc().koh||''))}"></label><label>Normalitas Tiosulfat default<input id=rv_tio inputmode=decimal value="${esc(pvv('rv_tio',rc().tio||''))}"></label></div><div class=sec>Angka di belakang koma</div><div class="g g2">${[['tpg','Gluten'],['tpa','Abu'],['mg','Minyak Goreng'],['sn','Seasoning']].map(([k,l])=>`<label>${l}<select id=rv_d_${k}>${[0,1,2,3,4,5].map(n=>`<option ${n==pvv('rv_d_'+k,dec(k))?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div></div>
 <div class=card><h3>Tepung</h3><label>Nama komponen berat gluten<input id=rv_gl value="${esc(pvv('rv_gl',rgl()))}"></label><label>Pilihan Iron Spot (pisahkan koma)<input id=rv_is value="${esc(pvv('rv_is',ris().join(', ')))}"></label>${rs.tp.map((f,i)=>`<details class=fr ${f.c?'':'open'}><summary>${esc(f.c||'Tepung baru')} • ${esc(f.n)}</summary><div class=g style="grid-template-columns:1fr 2fr 38px;margin-top:10px">${rin('tp',i,'c','Kode',f.c,'style="text-transform:uppercase"')}${rin('tp',i,'n','Nama tepung',f.n)}${rdl('tp',i)}</div><label style="margin-top:8px">Standar kadar gluten (%)</label><div class="g g2">${rin('tp',i,'gMin','Min',f.gMin,'inputmode=decimal')}${rin('tp',i,'gMax','Maks',f.gMax,'inputmode=decimal')}</div><label style="margin-top:8px">Standar kadar abu (%)</label><div class="g g2">${rin('tp',i,'aMin','Min',f.aMin,'inputmode=decimal')}${rin('tp',i,'aMax','Maks',f.aMax,'inputmode=decimal')}</div><label style="margin-top:8px">Standar Iron Spot — maksimal</label>${rin('tp',i,'iMax','Maks',f.iMax,'inputmode=decimal')}</details>`).join('')}${btn('plus','Tambah tepung','alt','radd','data-g=tp')}</div>
 <div class=card><h3>Minyak Goreng</h3><label>Standar FFA (%)</label><div class="g g2"><input id=rv_ffa_min inputmode=decimal placeholder="Min" value="${esc(pvv('rv_ffa_min',m.ffa?.min))}"><input id=rv_ffa_max inputmode=decimal placeholder="Maks" value="${esc(pvv('rv_ffa_max',m.ffa?.max))}"></div><label style="margin-top:8px">Standar POV (meq/kg)</label><div class="g g2"><input id=rv_pov_min inputmode=decimal placeholder="Min" value="${esc(pvv('rv_pov_min',m.pov?.min))}"><input id=rv_pov_max inputmode=decimal placeholder="Maks" value="${esc(pvv('rv_pov_max',m.pov?.max))}"></div></div>
 <div class=card><h3>Seasoning</h3><div class=sec style="margin-top:0">Jenis sampel</div>${rs.jn.map((f,i)=>`<div class=g style="grid-template-columns:1fr 2fr 38px;margin-bottom:8px">${rin('jn',i,'c','Kode (B)',f.c)}${rin('jn',i,'n','Nama (Bumbu)',f.n)}${rdl('jn',i)}</div>`).join('')}${btn('plus','Tambah jenis sampel','alt','radd','data-g=jn')}<div class=sec>Standar kadar air maksimal per flavour & jenis</div>${rs.sn.map((f,i)=>`<details class=fr ${f.c?'':'open'}><summary>${esc(f.c||'Flavour baru')} • ${esc(f.n)}</summary><div class=g style="grid-template-columns:1fr 2fr 38px;margin-top:10px">${rin('sn',i,'c','Kode flavour',f.c,'style="text-transform:uppercase"')}${rin('sn',i,'n','Nama flavour',f.n)}${rdl('sn',i)}</div>${rs.jn.filter(j=>j.c).map(j=>`<label style="margin-top:8px">${esc(j.c)}${j.n?' — '+esc(j.n):''}: maksimal (%)</label><input class=ri data-g=sn data-i=${i} data-k2="${esc(j.c)}" inputmode=decimal placeholder="Maks" value="${esc(f.std?.[j.c])}">`).join('')}</details>`).join('')}${btn('plus','Tambah flavour seasoning','alt','radd','data-g=sn')}</div>
 ${btn('check','Simpan pengaturan RM','','saveRm')}</div>`}
};
function go(n,t,dv){view={name:n,type:t,dv};if(n!='psettings'){bgSel=null;pv={}}if(n=='psettings'){fls=Object.entries(P().flavours).map(([code,v])=>({code,...v}));als=Object.entries(P().alk).map(([code,v])=>({code,...v}));nms=[...names('process')]}if(n=='rmset')rs={nm:[...rnames()],tp:rtp().map(x=>({...x})),jn:rjn().map(x=>({...x})),sn:(rc().sn||[]).map(x=>({c:x.c,n:x.n||'',std:{...(x.std||{})}}))};if(n!='sheet'&&unsub){unsub();unsub=null;S=null}render();scrollTo(0,0)}
function render(){try{applyBg();$('#app').innerHTML=(V[view.name]||V.login)();if(view.name=='sheet'&&S)recalc()}catch(e){$('#app').innerHTML='<div class=wrap><div class=card><h3>Terjadi kesalahan</h3><p>'+esc(e.message)+'</p></div></div>'}}
function recalcTp(){S.rows.forEach((r,i)=>{const s=num(r.s),g=num(r.g),v=s>0&&g!==null?g/s*100:null,sd=tpStd(r.kd),el=$('#tg'+i);if(el){el.textContent=v===null?'—':fmt(v,'tpg');el.className='res'+(bad(v,{min:sd.gMin,max:sd.gMax})?' bad':'')}const n=$('#tn1_'+i);if(n)n.textContent=[sd.n,(sd.gMin||sd.gMax)?'Std gluten '+rg(sd.gMin,sd.gMax):'',sd.iMax?'Iron spot maks '+sd.iMax:''].filter(Boolean).join(' • ');const se=document.querySelector(`select[data-sec="1"][data-i="${i}"]`);if(se)se.classList.toggle('bad',num(sd.iMax)!==null&&num(r.is)!==null&&num(r.is)>num(sd.iMax))});
  (S.rows2||[]).forEach((r,i)=>{const s=num(r.s),a=num(r.a),k=num(r.k),v=s>0&&a!==null&&k!==null?(a-k)/s*100:null,sd=tpStd(r.kd),el=$('#ta'+i);if(el){el.textContent=v===null?'—':fmt(v,'tpa');el.className='res'+(bad(v,{min:sd.aMin,max:sd.aMax})?' bad':'')}const n=$('#tn2_'+i);if(n)n.textContent=[sd.n,(sd.aMin||sd.aMax)?'Std abu '+rg(sd.aMin,sd.aMax):''].filter(Boolean).join(' • ')})}
function recalc(){const t=T[S.type];if(t.alk)return recalcAlk();if(t.cust)return recalcTp();const N=num(S.koh),X=num(S.tio);
  S.rows.forEach((r,i)=>{if(t.rowin){const x=rc().sn?.find(z=>z.c==(r.fl||'').toUpperCase()),e=$('#fnr'+i);if(e)e.textContent=x?.n||''}
   const sm=samples(r);
   sm.forEach((o,j)=>{t.B.forEach((b,bi)=>{const v=b.c(o,N,X),el=$(`#r${i}_${j}_${bi}`);if(el){el.textContent=v===null?'—':show(v,t,b,o);el.className='res'+(bad(v,limOf(t.k,o,b,r))?' bad':'')}
      if(b.au)Object.keys(b.au).forEach(k=>{const e=$(`#au${i}_${j}_${bi}`);if(e){const x=b.au[k](o);e.value=x===null?'':x.toFixed(4).replace('.',',')}})});
    let msg='';
    if(t.rt){const vs=[o.h,o.rs,o.rs2,o.rs3].map(num);let la=-1;vs.forEach((v,k)=>{if(v!==null)la=k});if(la>=0&&bad(vs[la],limOf('rt',o)))msg=la<3?`DI ATAS STANDAR — LAKUKAN RESAMPLING ${la+1}`:'MASIH DI ATAS STANDAR SETELAH RESAMPLING 3'}
    else if(t.rsm){const bd=z=>t.B.some(b=>bad(b.c(z,N,X),limOf(t.k,z,b,r))),over=!o.rs&&bd(o),rl=over?sm.filter(z=>z.of&&z.of===o.sid):[],lastOk=rl.length>0&&!bd(rl[rl.length-1]),need=over&&!lastOk;
     const bt=$(`#rb${i}_${j}`);if(bt){bt.style.display=need&&rl.length<3?'':'none';const tx=$(`#rbt${i}_${j}`);if(tx)tx.textContent=`Resampling ke-${rl.length+1}`}
     if(need)msg=rl.length<3?`DI LUAR STANDAR — LAKUKAN RESAMPLING ${rl.length+1}`:'MASIH DI LUAR STANDAR SETELAH RESAMPLING 3'}
    const fn=$(`#fn${i}_${j}`);if(fn){fn.textContent=[t.flv?(P().flavours[(o.fl||'').toUpperCase()]?.name||''):'',stdTxt(t,o,r),msg].filter(Boolean).join(' • ');fn.className='fn'+(msg?' warn':'')}})})}

function openSheet(type,date,shift,n){
  if(!date)return toast('Pilih tanggal');
  const t=T[type],dv=DV(t),id=`${type}_${date}${shift?'_S'+shift:''}${n?'_T'+n:''}`;if(unsub)unsub();S=null;last='[]';pend=null;loadErr='';go('sheet',type);setTimeout(()=>{if(view.name=='sheet'&&!S&&!loadErr){loadErr='tidak ada respons dari server (cek internet / Rules)';render()}},10000);
  unsub=db.collection(COL(t)).doc(id).onSnapshot(snap=>{
    if(snap.metadata.hasPendingWrites)return;
    let d;if(snap.exists)d={...snap.data(),id};else if(S&&S.id==id)return;
    else d={id,type,date,shift:String(shift||''),...(n?{test:+n}:{}),docNo:`QC-${dv=='rm'?'RM':'PRC'}-${t.s}-${date.replace(/-/g,'')}${shift?'-S'+shift:''}${n?'-T'+n:''}`,koh:(dv=='rm'?rc().koh:P().koh)||'',...(t.tio?{tio:rc().tio||''}:{}),analis:pk.nm||defn(shift,dv),status:'draft',rows:Array.from({length:t.cust?5:t.n},()=>({})),...(t.cust?{rows2:Array.from({length:5},()=>({}))}:{})};
    if(!d.analis)d.analis=d.createdBy||defn(d.shift,dv);
    if(typing()){pend=d;return}
    S=d;last=stamp();render()},err=>{loadErr=err.code||err.message;toast('Gagal memuat: '+loadErr);render()});
}
document.addEventListener('focusout',()=>{if(pend&&view.name=='sheet'){const d=pend;pend=null;setTimeout(()=>{if(!typing()){S=d;last=stamp();render()}},60)}});
const stamp=()=>JSON.stringify([S.rows,S.koh||'',S.opr||'',S.analis||'',S.rows2||[],S.tio||'']);
function diff(){const [o=[],k0='',p0='',a0='',o2=[],t0='']=JSON.parse(last||'[]'),c=[],rl=T[S.type].rl;if((S.analis||'')!==a0)c.push(`Analis: ${a0||'-'}→${S.analis||'-'}`);if((S.koh||'')!==k0)c.push(`KOH: ${k0||'-'}→${S.koh||'-'}`);if((S.tio||'')!==t0)c.push(`Tiosulfat: ${t0||'-'}→${S.tio||'-'}`);if((S.opr||'')!==p0)c.push(`OPR/JA: ${p0||'-'}→${S.opr||'-'}`);
  const cmp=(a,b,lab)=>new Set([...Object.keys(a||{}),...Object.keys(b||{})]).forEach(k=>{if(k!='x'&&(a?.[k]??'')!==(b?.[k]??''))c.push(`${lab} ${k}: ${a?.[k]||'-'}→${b?.[k]||'-'}`)});
  S.rows.forEach((r,i)=>{cmp(o[i],r,`${rl} ${i+1}`);const m=Math.max((r.x||[]).length,(o[i]?.x||[]).length);for(let j=0;j<m;j++)cmp(o[i]?.x?.[j],r.x?.[j],`${rl} ${i+1} S${j+2}`)});
  (S.rows2||[]).forEach((r,i)=>cmp(o2[i],r,`Abu ${i+1}`));
  if(o.length!=S.rows.length)c.push(`jumlah baris ${o.length}→${S.rows.length}`);return c}
function save(act){
  if(!S||!canEdit(DV(T[S.type])))return;
  const c=diff();if(!c.length&&act=='Ubah data')return;
  if(!S.createdBy)S.createdBy=me.name;
  const ref=db.collection(COL(T[S.type])).doc(S.id);
  const dt={...S,updatedBy:me.name,updatedUid:me.uid,updatedAt:TS()};Object.keys(dt).forEach(k=>dt[k]===undefined&&delete dt[k]);ref.set(dt).catch(e=>toast(e.message));
  ref.collection('audit').add({by:me.name,at:TS(),action:act,detail:c.slice(0,25).join('; ')}).catch(()=>{});
  last=stamp();
}
document.addEventListener('input',e=>{const el=e.target;
  if(el.id=='aq'){const q=el.value.toLowerCase();document.querySelectorAll('details[data-q]').forEach(x=>x.style.display=x.dataset.q.toLowerCase().includes(q)?'':'none');return}
  if(el.classList.contains('fi')){fls[el.dataset.i][el.dataset.k]=el.value;return}
  if(el.classList.contains('ai')){als[el.dataset.i][el.dataset.k]=el.value;return}
  if(el.classList.contains('ni')){nms[el.dataset.i]=el.value;return}
  if(el.classList.contains('ri')){const g=el.dataset.g,i=el.dataset.i,k=el.dataset.k,k2=el.dataset.k2;if(g=='nm')rs.nm[i]=el.value;else if(k2){const r=rs[g][i];r.std=r.std||{};r.std[k2]=el.value}else rs[g][i][k]=el.value;return}
  if(!el.classList.contains('cell')||!S)return;const k=el.dataset.k,i=el.dataset.i;let v=el.value;
  if(k=='koh')S.koh=v;else if(k=='tio')S.tio=v;else if(k=='opr')S.opr=v;else if(k=='analis')S.analis=v;
  else if(el.dataset.sec){if(k=='kd')v=v.toUpperCase();(el.dataset.sec=='2'?S.rows2:S.rows)[i][k]=v}
  else{const j=+(el.dataset.j||0),o=j?S.rows[i].x[j-1]:S.rows[i];if(k=='fl')v=v.toUpperCase();if(k=='fm'||k=='lot')v=v.toUpperCase();o[k]=v}
  recalc();clearTimeout(timer);timer=setTimeout(()=>save('Ubah data'),800)});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(!b)return;const d=b.dataset;
  if(d.c=='flt'){hf[d.f]=b.value;render()}
  if(d.c=='pk'){pk.date=$('#d').value;pk.shift=$('#sh')?.value||pk.shift;pk.nm=b.id=='sh'?null:$('#nm').value;if(b.id=='d')pk.nt=null;render()}
  if(d.c=='rdate'){rdate=b.value;A.loadRm()}
  if(d.c=='bgc'){bgSel=b.value;applyBg()}
  if(d.c=='tog')db.collection('settings').doc(d.d).set({spvCanEdit:b.checked},{merge:true}).then(()=>toast('Tersimpan')).catch(e=>toast(e.message))});
const keep=()=>{pv={};document.querySelectorAll('#app [id]').forEach(e=>{if(/^(dc_|koh$|lm_|lx_|rv_)/.test(e.id))pv[e.id]=e.value})};

const sibs=async s=>{if(!T[s.type].multi&&s.shift!='U')return[s];try{const q=await db.collection('process_sheets').where('date','==',s.date).get();return q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.type==s.type&&x.shift==s.shift&&x.id!=s.id&&x.rows.some(rowFilled)).concat([s]).sort((a,b)=>(a.test||0)-(b.test||0))}catch(e){return[s]}};
const sharePdf=l=>{const s=l[0],t=T[s.type],nm=nmOf(s),d=DV(t)=='rm'?mkRmPdf(l):t.alk?alkPaper(l,s.date,s.shift,l.length==1?s.docNo:'',nm):mkPdf(l,{title:'LAPORAN ANALISA '+t.name.toUpperCase(),date:s.date,sh:s.shift,nm});return shareFile(`${t.s}${s.shift=='U'?'-Urgent':s.shift?'-Shift'+s.shift:''}-${s.date}.pdf`,d.output('datauristring').split(',')[1],'application/pdf')};
const A={
login:async()=>{const u=$('#u').value.trim().toLowerCase(),p=$('#p').value.trim();try{await auth.signInWithEmailAndPassword(u.includes('@')?u:u+DOM,p)}catch(e){toast('Login gagal ('+(e.code||e.message)+')')}},
out:()=>auth.signOut(),
go:d=>{if(d.v=='pick')pk={};go(d.v,d.t)},
div:d=>access(d.v)?go(d.v=='process'?'process':d.v=='rm'?'rmmenu':'soon',d.v):toast('Akun ini tidak punya akses ke divisi tersebut'),
urgent:d=>go('urgent',null,d.dv),
urg:d=>{pk={urgent:1};go('pick',d.t)},
back:()=>{const v=view,t=T[v.type],dv=t?DV(t):v.dv||'process',m={sheet:['pick',v.type],pick:pk.urgent?['urgent',null,dv]:[dv=='rm'?'rmmenu':'analys'],urgent:[dv=='rm'?'rmmenu':'analys'],history:['analys'],shiftrep:['analys'],analys:['process'],process:['home'],soon:[['field'].includes(v.type)?'process':['cangkang','ingredient'].includes(v.type)?'rmmenu':'home'],settings:['home'],psettings:['process'],rmmenu:['home'],rmset:['rmmenu'],rmrep:['rmmenu']}[v.name]||['home'];go(m[0],m[1],m[2])},
nt:d=>{pk.date=$('#d').value;pk.shift=$('#sh')?.value||pk.shift;pk.nm=$('#nm').value;pk.nt=Math.max(1,Math.min(8,(pk.nt||(pk.urgent?1:(T[view.type].dn||autoN(pk.date))))+ +d.n));render()},
open:d=>{const t=T[view.type];pk.date=$('#d').value;pk.shift=$('#sh')?.value||pk.shift||'1';pk.nm=$('#nm').value;openSheet(view.type,pk.date,pk.urgent?'U':t.ns?'':pk.shift,d.n)},
add:()=>{S.rows.push({});save('Tambah baris');render()},
tadd:d=>{const k=d.sec=='2'?'rows2':'rows';S[k].push({});save('Tambah baris');render()},
tdel:d=>{const k=d.sec=='2'?'rows2':'rows';if(S[k].length<2)return toast('Minimal 1 baris');if(rowFilled(S[k][d.i])&&!confirm('Hapus baris ini?'))return;S[k].splice(d.i,1);save('Hapus baris');render()},
del:d=>{if(S.rows.length<2)return toast('Minimal 1 baris');if(rowFilled(S.rows[d.i])&&!confirm('Hapus '+T[S.type].rl+' '+(+d.i+1)+'? Nomor berikutnya akan bergeser.'))return;S.rows.splice(d.i,1);save('Hapus baris');render()},
rsmp:d=>{const r=S.rows[d.i],sm=samples(r),j=+d.j,o=sm[j];if(!o.sid)o.sid=Math.random().toString(36).slice(2,8);const n=sm.filter(z=>z.of===o.sid).length+1;if(n>3)return toast('Resampling maksimal 3 kali');let pos=j;sm.forEach((z,k)=>{if(z.of===o.sid)pos=k});const nw={rs:n,of:o.sid};if(o.fl)nw.fl=o.fl;const x=[...(r.x||[])];x.splice(pos,0,nw);r.x=x;save('Resampling');render()},
mode:d=>{keep();try{localStorage.setItem('mode',d.m)}catch(e){}render()},
sadd:d=>{const r=S.rows[d.i];r.x=[...(r.x||[]),{}];save('Tambah sampel');render()},
sdel:d=>{const r=S.rows[d.i],o=r.x[d.j-1];if(smFilled(o)&&!confirm('Hapus sampel ini?'))return;r.x.splice(d.j-1,1);if(!r.x.length)delete r.x;save('Hapus sampel');render()},
final:()=>{if(!confirm('Finalkan lembar ini? Data akan dikunci.'))return;S.status='final';S.finalBy=me.name;save('Finalisasi');render()},
reopen:()=>{if(!confirm('Buka kunci lembar ini? Aksi dicatat.'))return;S.status='draft';save('Buka kunci');render()},
audit:async()=>{try{const q=await db.collection(COL(T[S.type])).doc(S.id).collection('audit').orderBy('at','desc').limit(30).get();$('#aud').innerHTML=q.docs.map(d=>{const x=d.data();return `<div class=au><b>${esc(x.action)}</b> • ${esc(x.by)} • ${x.at?.toDate?x.at.toDate().toLocaleString('id-ID'):'…'}<br><small>${esc(x.detail)}</small></div>`}).join('')||'Belum ada catatan'}catch(e){toast(e.message)}},
pdfS:async()=>{try{await sharePdf(await sibs(S))}catch(e){toast(e.message)}},
pdfH:async d=>{try{await sharePdf(await sibs(cur[d.i]))}catch(e){toast(e.message)}},
hist:()=>{hist=null;go('history');db.collection('process_sheets').orderBy('date','desc').limit(300).get().then(q=>{hist=q.docs.map(d=>({...d.data(),id:d.id}));render()}).catch(e=>toast(e.message))},
arsip:()=>{arc=null;go('history');view.arsip=1;render();db.collection('process_sheets').where('archived','==',true).get().then(q=>{arc=q.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.date.localeCompare(a.date));render()}).catch(e=>toast(e.message))},
arc:d=>{const s=cur[d.i],on=!s.archived;if(on&&s.status!='final')return toast('Hanya lembar FINAL yang bisa diarsipkan');const ref=db.collection('process_sheets').doc(s.id);ref.update({archived:on,archivedBy:me.name}).then(()=>{s.archived=on;toast(on?'Dipindahkan ke Ruang Arsip':'Dikembalikan ke Riwayat');render()}).catch(e=>toast(e.message));ref.collection('audit').add({by:me.name,at:TS(),action:on?'Arsipkan':'Kembalikan dari arsip',detail:''}).catch(()=>{})},
arcS:()=>{if(S.status!='final')return toast('Hanya lembar FINAL yang bisa diarsipkan');S.archived=true;save('Arsipkan');toast('Dipindahkan ke Ruang Arsip');go('analys')},
openH:d=>{const s=cur[d.i];openSheet(s.type,s.date,s.shift,s.test)},
rmrep:()=>{rdate=today();go('rmrep');A.loadRm()},
loadRm:()=>{rml=null;render();db.collection('rm_data').where('date','==',rdate).get().then(q=>{rml=q.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>a.type.localeCompare(b.type)||(a.test||0)-(b.test||0));render()}).catch(e=>{rml=[];render();toast(e.message)})},
rmopen:d=>{const s=rml[d.i];openSheet(s.type,s.date,s.shift,s.test)},
rmpdf:d=>sharePdf([rml[d.i]]),
rmpdfAll:()=>{const l=rml.filter(hasData);if(!l.length)return toast('Belum ada data terisi');shareFile(`Laporan-RM-${rdate}.pdf`,mkRmPdf(l).output('datauristring').split(',')[1],'application/pdf')},
alkShift:async()=>{const date=$('#sd').value,sh=$('#ssh').value;if(!date)return toast('Pilih tanggal');try{const q=await db.collection('process_sheets').where('date','==',date).get();const ls=q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.type=='alk'&&x.shift==sh&&x.rows.some(rowFilled)).sort((a,b)=>(a.test||0)-(b.test||0));if(!ls.length)return toast('Tidak ada lembar Alkali terisi pada tanggal & shift ini');shareFile(`Alkali-Shift${sh}-${date}.pdf`,alkPaper(ls,date,sh,'',$('#snm').value).output('datauristring').split(',')[1],'application/pdf')}catch(e){toast(e.message)}},
shiftPdf:async()=>{const date=$('#sd').value,sh=$('#ssh').value,nm=$('#snm').value.trim();if(!date)return toast('Pilih tanggal');try{const q=await db.collection('process_sheets').where('date','==',date).get();const ls=q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.shift==sh&&x.rows.some(rowFilled)).sort((a,b)=>ORD.indexOf(a.type)-ORD.indexOf(b.type)||(a.test||0)-(b.test||0));if(!ls.length)return toast('Tidak ada lembar terisi pada tanggal & shift ini');shareFile(`Laporan-Shift${sh}-${date}.pdf`,mkPdf(ls,{title:'LAPORAN HASIL ANALISA',date,sh,nm:nm||nmOf(ls[0])}).output('datauristring').split(',')[1],'application/pdf')}catch(e){toast(e.message)}},
csv:()=>{const R=[['Dokumen','Tanggal','Shift','Uji','Jenis','Baris','Flavour','Bagian','Botol','Input1','Input2','Input3','Hasil','Satuan','Status','Analis']];
  cur.forEach(s=>{const t=T[s.type];s.rows.forEach((r,i)=>{if(!rowFilled(r))return;if(t.alk){R.push([s.docNo,s.date,s.shift,s.test||'',t.s,i+1,r.fm||'','OPR/JA: '+(s.opr||''),r.lot||'',r.vi||'',r.ph||'',r.sg||'',r.vol||'','Hasil=Volume(L)',s.status,nmOf(s)]);return}
    samples(r).forEach((o,j)=>{if(!smFilled(o))return;t.B.forEach(b=>{const v=b.c(o,num(s.koh)),ins=b.f.map(([k])=>o[k]||'');while(ins.length<3)ins.push('');R.push([s.docNo,s.date,s.shift,s.test||'',t.s,(i+1)+(j?'.'+(j+1):''),o.fl||'',(b.t||'')+(o.rs?' Resampling '+o.rs:''),b.lbl?o[b.lbl]||'':'',...ins,v===null?'':show(v,t,b,o),b.u,s.status,nmOf(s)])})})})});
  shareFile('QC-Riwayat.csv',btoa(unescape(encodeURIComponent('\ufeff'+R.map(r=>r.join(';')).join('\n')))),'text/csv')},
fadd:()=>{keep();fls.push({});render()},fdel:d=>{keep();fls.splice(d.i,1);render()},
aadd:()=>{keep();als.push({});render()},adel:d=>{keep();als.splice(d.i,1);render()},
nadd:()=>{keep();nms.push('');render()},ndel:d=>{keep();nms.splice(d.i,1);render()},
radd:d=>{keep();const g=d.g;rs[g].push(g=='nm'?'':g=='sn'?{c:'',n:'',std:{}}:{c:'',n:''});render()},
rdel:d=>{keep();rs[d.g].splice(d.i,1);render()},
areset:()=>{if(confirm('Kembalikan semua standar alkali ke nilai awal?')){keep();als=Object.entries(DA).map(([code,v])=>({code,...v}));render()}},
bg:d=>{bgSel=d.col;applyBg();document.querySelectorAll('[data-a=bg][data-col]').forEach(b=>{if(b.dataset.col)b.style.border=b.dataset.col==d.col?'3px solid #d4b24c':'1px solid rgba(255,255,255,.3)'})},
saveSet:()=>{const limits={};['ffa','av','fc'].forEach(k=>limits[k]={min:$('#lm_'+k).value,max:$('#lx_'+k).value});limits.rt={max:$('#lx_rt').value};
  const nm=nms.map(x=>(x||'').trim().toUpperCase()).filter(Boolean);limits._cfg={dec:Object.fromEntries(DK.map(k=>[k,+$('#dc_'+k).value])),names:nm.length?[...new Set(nm)]:['FAJ','SUG','IMB'],bg:bgSel!==null?bgSel:(cfg().bg||'')};
  const alk={};als.forEach(f=>{const c=(f.code||'').toUpperCase().replace(/[^A-Z0-9_-]/g,'');if(c)alk[c]={color:f.color||'',phMin:f.phMin||'',phMax:f.phMax||'',sgMin:f.sgMin||'',sgMax:f.sgMax||'',viMin:f.viMin||'',viMax:f.viMax||''}});
  const flavours={};fls.forEach(f=>{const c=(f.code||'').toUpperCase().replace(/[^A-Z0-9_-]/g,'');if(c){const o={};FK.forEach(k=>o[k]=f[k]||'');flavours[c]=o}});
  db.collection('settings').doc('process').set({koh:$('#koh').value,limits,flavours,alk},{mergeFields:['koh','limits','flavours','alk']}).then(()=>{pv={};toast('Pengaturan tersimpan')}).catch(e=>toast(e.message))},
saveRm:()=>{const C=s=>(s||'').toUpperCase().replace(/[^A-Z0-9_-]/g,''),v=id=>$('#'+id).value.trim(),nm=rs.nm.map(x=>(x||'').trim().toUpperCase()).filter(Boolean);
  const cfg={koh:v('rv_koh'),tio:v('rv_tio'),gl:v('rv_gl')||'Berat gluten',is:v('rv_is').split(',').map(x=>x.trim()).filter(Boolean),names:nm.length?[...new Set(nm)]:['FAJ','SUG','IMB'],dec:Object.fromEntries(['tpg','tpa','mg','sn'].map(k=>[k,+$('#rv_d_'+k).value])),
   tp:rs.tp.filter(x=>C(x.c)).map(x=>({c:C(x.c),n:x.n||'',gMin:x.gMin||'',gMax:x.gMax||'',aMin:x.aMin||'',aMax:x.aMax||'',iMax:x.iMax||''})),
   jn:rs.jn.filter(x=>(x.c||'').trim()).map(x=>({c:x.c.trim(),n:x.n||''})),
   sn:rs.sn.filter(x=>C(x.c)).map(x=>({c:C(x.c),n:x.n||'',std:Object.fromEntries(Object.entries(x.std||{}).filter(([k,z])=>String(z).trim()!==''))})),
   mgStd:{ffa:{min:v('rv_ffa_min'),max:v('rv_ffa_max')},pov:{min:v('rv_pov_min'),max:v('rv_pov_max')}}};
  db.collection('settings').doc('rm').set({cfg},{mergeFields:['cfg']}).then(()=>{pv={};toast('Pengaturan RM tersimpan')}).catch(e=>toast(e.message))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset)});

const nmOf=s=>s.analis||s.createdBy||'';
const ST={fontSize:9,textColor:0,lineColor:0,lineWidth:.2,halign:'center',valign:'middle'},HS={fillColor:255,textColor:0,fontStyle:'bold'},GR=[228,228,228],GRN=[198,239,206],RED=[255,199,206];
const fv=(b,f,o)=>f[2]=='auto'?(x=>x===null?'':x.toFixed(4).replace('.',','))(b.au[f[0]](o)):(o[f[0]]||'');
function sheetTable(d,s,y){
  const t=T[s.type],N=num(s.koh),X=num(s.tio),multi=t.B.length>1,h1=[],h2=[],cols=[];let ci=0;
  const lines=s.rows.map((r,i)=>({r,i,sm:samples(r).filter(smFilled)})).filter(x=>x.sm.length),ket=!t.flv&&lines.some(x=>x.sm.some(o=>o.rs));
  h1.push({content:t.rl,rowSpan:multi?2:1});ci++;if(t.flv){h1.push({content:'Flavour',rowSpan:multi?2:1});ci++}if(ket){h1.push({content:'Ket.',rowSpan:multi?2:1});ci++}
  t.B.forEach(b=>{const lab=[...(b.lbl?['No. Botol']:[]),...(t.raw?[]:b.f.map(f=>f[1].replace(' • otomatis',''))),t.raw?'Hasil':(s.type=='ka'?'KA (%)':`Hasil (${b.u})`)],tg=multi?h2:h1;lab.forEach(l=>{tg.push(l);ci++});cols.push(ci-1);if(multi)h1.push({content:(b.t||'').toUpperCase(),colSpan:lab.length})});
  const body=[],meta=[];
  lines.forEach(({r,i,sm})=>sm.forEach((o,j)=>{const row=[];if(j==0)row.push({content:i+1,rowSpan:sm.length});if(t.flv)row.push((o.fl||'')+(o.rs?' • Resampling '+o.rs:''));if(ket)row.push(o.rs?'Resampling '+o.rs:'');const mm=[];
    t.B.forEach(b=>{if(b.lbl)row.push(o[b.lbl]||'');if(!t.raw)b.f.forEach(f=>row.push(fv(b,f,o)));const v=b.c(o,N,X),l=limOf(t.k,o,b,r),has=num(l.min)!==null||num(l.max)!==null;row.push(v===null?'':show(v,t,b,o));mm.push(v!==null&&has?!bad(v,l):null)});body.push(row);meta.push(mm)}));
  const cs={0:{fontStyle:'bold'}};cols.forEach(c=>{cs[c]={fillColor:GR,fontStyle:'bold'}});
  d.autoTable({startY:y,head:multi?[h1,h2]:[h1],body,theme:'grid',margin:{left:14,right:14},styles:{...ST,fontSize:multi&&!t.raw?7.5:9,cellPadding:1.6},headStyles:HS,columnStyles:cs,
    didParseCell:h=>{if(h.section!='body')return;const m=meta[h.row.index];if(m)cols.forEach((c,bi)=>{if(h.column.index==c&&m[bi]!==null&&m[bi]!==undefined)h.cell.styles.fillColor=m[bi]?GRN:RED})}});
  return d.lastAutoTable.finalY}
function alkBlock(d,ls,y){
  ls.forEach(s=>{const cols=s.rows.filter(rowFilled);if(!cols.length)return;if(y>215){d.addPage();y=20}
    d.setFont('helvetica','bold');d.setFontSize(12);d.roundedRect(14,y,96,10,4,4);d.text('OPR/JA : '+(s.opr||''),18,y+6.8);
    const bm=cols.map(aBad),sr=bm.some(b=>b.vi||b.ph||b.sg),f=(k,ci)=>(cols[ci][k]||'')+(bm[ci][k]?' *':'');
    d.autoTable({startY:y+14,body:[['Kd. Lot',...cols.map(r=>r.lot||'')],['',...cols.map(r=>r.fm||'')],['',...cols.map(r=>r.vol||'')],['VISC =',...cols.map((r,i)=>f('vi',i))],['PH   =',...cols.map((r,i)=>f('ph',i))],['SG   =',...cols.map((r,i)=>f('sg',i))]],theme:'grid',tableWidth:'wrap',margin:{left:14,right:14},styles:{fontSize:cols.length>9?8:10,textColor:0,lineColor:0,lineWidth:.2,halign:'center',cellPadding:2},columnStyles:Object.fromEntries([[0,{halign:'left',cellWidth:22,fontStyle:'bold'}],...cols.map((_,i)=>[i+1,{cellWidth:Math.min(20,Math.floor(160/cols.length))}])]),
      didParseCell:h=>{if(h.section=='body'&&h.column.index>0&&h.row.index>=3)h.cell.styles.fontStyle='bold'}});
    y=d.lastAutoTable.finalY+(sr?5:14);if(sr){d.setFont('helvetica','normal');d.setFontSize(8);d.text('* di luar standar',14,y);y+=9}});
  return y}
function alkPaper(ls,date,sh,no,nm){
  const {jsPDF}=window.jspdf,d=new jsPDF({unit:'mm',format:'a4'});d.setTextColor(0);d.setDrawColor(0);d.setLineWidth(.2);d.setFont('helvetica','normal');d.setFontSize(10);
  d.text('No.   :',138,14);d.line(152,15,196,15);d.setFontSize(8);d.text(String(no||''),153,13.5);d.setFontSize(10);d.text('Date :',138,22);d.line(152,23,196,23);d.text(fdate(date),153,21.5);
  const title=sh=='U'?'URGENT':'SH '+(['','I','II','III'][+sh]||sh);d.setFont('helvetica','bold');d.setFontSize(22);d.text(title,105,40,{align:'center'});const tw=d.getTextWidth(title);d.setLineWidth(.8);d.line(105-tw/2,43,105+tw/2,43);d.setLineWidth(.2);
  let y=alkBlock(d,ls,54);if(y>270){d.addPage();y=20}
  d.setFont('helvetica','normal');d.setFontSize(10);d.text('Analis : '+(nm||nmOf(ls[0])||'-'),14,y);return d}
function mkPdf(ls,{title,date,sh,nm}){
  const {jsPDF}=window.jspdf,wide=ls.some(s=>s.type=='ka'),H=wide?210:297,d=new jsPDF({unit:'mm',format:'a4',orientation:wide?'l':'p'});d.setTextColor(0);d.setDrawColor(0);
  d.setFont('helvetica','bold');d.setFontSize(14);d.text(title,14,18);d.setFont('helvetica','normal');d.setFontSize(10);
  [['Tanggal',fdate(date)],['Shift',sh=='U'?'URGENT':sh],['Analis',nm]].forEach((x,i)=>{d.text(x[0],14,28+i*6);d.text(': '+x[1],34,28+i*6)});
  let y=50;
  ls.forEach(s=>{const t=T[s.type];if(y>H-55){d.addPage();y=18}
    if(t.alk){y=alkBlock(d,[s],y);return}
    d.setFont('helvetica','bold');d.setFontSize(11);d.text((t.lb||t.s)+(s.test?' '+s.test:'')+(t.koh&&s.koh?'   (N KOH '+s.koh+')':''),14,y);
    y=sheetTable(d,s,y+2)+9});
  return d}
// ---------- laporan RM ----------
function rmHead(d,s,title){d.setTextColor(0);d.setDrawColor(0);d.setLineWidth(.2);d.setFont('helvetica','bold');d.setFontSize(15);d.text(title,14,20);if(s.shift=='U'){d.setFontSize(11);d.text('URGENT',14,27)}
  d.setFont('helvetica','normal');d.setFontSize(10);d.text('No.   :',138,14);d.line(152,15,196,15);d.setFontSize(8);d.text(String(s.docNo||''),153,13.5);d.setFontSize(10);d.text('Date :',138,22);d.line(152,23,196,23);d.text(fdate(s.date),153,21.5)}
const rmFoot=(d,s,y)=>{d.setFont('helvetica','normal');d.setFontSize(10);d.setTextColor(0);d.text('Analis : '+(nmOf(s)||'-'),14,Math.min(y,285))};
function colTable(d,y,labels,cols,fn,boldRows){
  const okm=labels.map((_,ri)=>cols.map(c=>fn(c,ri).ok)),body=labels.map((l,ri)=>[l,...cols.map(c=>fn(c,ri).t)]);
  d.autoTable({startY:y,body,theme:'grid',tableWidth:'wrap',margin:{left:14,right:14},styles:{fontSize:cols.length>6?8:9.5,textColor:0,lineColor:0,lineWidth:.2,halign:'center',valign:'middle',cellPadding:2},columnStyles:{0:{halign:'left',cellWidth:40,fontSize:8,textColor:[70,70,70]}},
    didParseCell:h=>{if(h.section=='body'&&h.column.index>0){const ok=okm[h.row.index][h.column.index-1];if(boldRows.includes(h.row.index))h.cell.styles.fontStyle='bold';if(ok!==null&&ok!==undefined)h.cell.styles.fillColor=ok?GRN:RED}}});return d.lastAutoTable.finalY}
function tpPage(d,s){rmHead(d,s,'KADAR ABU, GLUTEN & IRON SPOT');const gl=rgl(),G=s.rows.filter(rowFilled),A=(s.rows2||[]).filter(rowFilled);let y=34;
  if(G.length){d.setFont('helvetica','bold');d.setFontSize(11);d.text('KADAR GLUTEN & IRON SPOT',14,y);y=colTable(d,y+3,['Tepung (Iron Spot)','Berat sampel (g)',gl+' (g)','Kadar gluten (%)'],G,(r,ri)=>{const sd=tpStd(r.kd),sv=num(r.s),gv=num(r.g),v=sv>0&&gv!==null?gv/sv*100:null;
    return[{t:`${r.kd||''}${r.is?' ('+r.is+')':''}`,ok:r.is&&num(sd.iMax)!==null?!(num(r.is)>num(sd.iMax)):null},{t:r.s||''},{t:r.g||''},{t:v===null?'':fmt(v,'tpg'),ok:okR(v,sd.gMin,sd.gMax)}][ri]},[0,3])+10}
  if(A.length){if(y>200){d.addPage();y=20}d.setFont('helvetica','bold');d.setFontSize(11);d.text('KADAR ABU',14,y);y=colTable(d,y+3,['Tepung / No. sampel','Berat akhir (g)','Berat cawan kosong (g)','Berat sampel (g)','Kadar abu (%)'],A,(r,ri)=>{const sd=tpStd(r.kd),sv=num(r.s),a=num(r.a),k=num(r.k),v=sv>0&&a!==null&&k!==null?(a-k)/sv*100:null;
    return[{t:`${r.kd||''} ${r.no||''}`.trim()},{t:r.a||''},{t:r.k||''},{t:r.s||''},{t:v===null?'':fmt(v,'tpa'),ok:okR(v,sd.aMin,sd.aMax)}][ri]},[0,4])+10}
  rmFoot(d,s,y+4)}
function mgPage(d,s){rmHead(d,s,'MINYAK GORENG');d.setFont('helvetica','normal');d.setFontSize(10);d.text('N KOH : '+(s.koh||'-')+'      N Tiosulfat : '+(s.tio||'-'),14,30);
  const [bf,bp]=T.mg.B,N=num(s.koh),X=num(s.tio),body=[],okm=[],hd={fontStyle:'bold',fillColor:[240,240,240]};
  s.rows.forEach((r,i)=>{if(!rowFilled(r))return;const vf=bf.c(r,N,X),vp=bp.c(r,N,X),lf=limOf('mg',r,bf),lp=limOf('mg',r,bp);
    body.push([{content:`FFA ${i+1}`,colSpan:2,styles:hd},{content:`POV ${i+1}`,colSpan:2,styles:hd}]);okm.push(null);
    body.push(['Berat sampel (g)',r.s||'','Berat sampel (g)',r.ps||'']);okm.push(null);
    body.push(['Volume titrasi (mL)',r.v||'','Volume titrasi (mL)',r.pv||'']);okm.push(null);
    body.push(['Hasil (%)',vf===null?'':fmt(vf,'mg'),'Hasil (meq/kg)',vp===null?'':fmt(vp,'mg')]);okm.push([okR(vf,lf.min,lf.max),okR(vp,lp.min,lp.max)])});
  d.autoTable({startY:36,body,theme:'grid',margin:{left:14,right:14},styles:{...ST,fontSize:9.5,cellPadding:2},columnStyles:{0:{halign:'left',cellWidth:44},2:{halign:'left',cellWidth:44}},
    didParseCell:h=>{const o=okm[h.row.index];if(o&&h.section=='body'&&(h.column.index==1||h.column.index==3)){h.cell.styles.fontStyle='bold';const k=o[h.column.index==1?0:1];if(k!==null)h.cell.styles.fillColor=k?GRN:RED}}});
  rmFoot(d,s,d.lastAutoTable.finalY+10)}
function snPage(d,s){rmHead(d,s,'KADAR AIR');let y=34;const lots=[],b=T.sn.B[0];
  s.rows.forEach(r=>{if(!rowFilled(r))return;const lt=(r.lot||'').trim();let g=lots.find(x=>x.lt==lt);if(!g){g={lt,rs:[]};lots.push(g)}g.rs.push(r)});
  lots.forEach(g=>{if(y>245){d.addPage();y=20}d.setFont('helvetica','bold');d.setFontSize(12);d.text(g.lt?'Lot '+g.lt+'.':'Lot -',14,y);y+=3;
    g.rs.forEach(r=>{const sm=samples(r).filter(smFilled);if(y>245){d.addPage();y=20}
      const body=[[(r.fl||'').toUpperCase(),...sm.map(o=>`${o.k||''}${o.nb?' ('+o.nb+')':''}`)],['Sampel',...sm.map(o=>o.s||'')],['Akhir',...sm.map(o=>o.a||'')],['KA (%)',...sm.map(o=>{const v=b.c(o);return(o.jn?o.jn+'. ':'')+(v===null?'':fmt(v,'sn'))})]],oks=sm.map(o=>{const v=b.c(o),l=limOf('sn',o,b,r);return okR(v,null,l.max)});
      d.autoTable({startY:y,body,theme:'grid',tableWidth:'wrap',margin:{left:14,right:14},styles:{fontSize:9.5,textColor:0,lineColor:0,lineWidth:.2,halign:'center',cellPadding:2},columnStyles:{0:{halign:'left',cellWidth:22,fontStyle:'bold'}},
        didParseCell:h=>{if(h.section=='body'&&h.column.index>0&&h.row.index==3){h.cell.styles.fontStyle='bold';const k=oks[h.column.index-1];if(k!==null)h.cell.styles.fillColor=k?GRN:RED}}});y=d.lastAutoTable.finalY+7});y+=3});
  rmFoot(d,s,y+4)}
function mkRmPdf(ls){const {jsPDF}=window.jspdf,d=new jsPDF({unit:'mm',format:'a4'});ls.forEach((s,k)=>{if(k)d.addPage();({tp:tpPage,mg:mgPage,sn:snPage})[s.type](d,s)});return d}
async function shareFile(name,b64,mime){
  try{const C=window.Capacitor;
    if(C?.isNativePlatform?.()){const {Filesystem,Share}=C.Plugins;await Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});const u=await Filesystem.getUri({path:name,directory:'CACHE'});await Share.share({title:name,url:u.uri,dialogTitle:'Bagikan'})}
    else{const bin=atob(b64),f=new File([new Uint8Array(bin.length).map((_,i)=>bin.charCodeAt(i))],name,{type:mime});
      if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:name});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click()}}
  }catch(e){if(e.name!='AbortError')toast('Gagal membagikan: '+e.message)}
}
go('login');
