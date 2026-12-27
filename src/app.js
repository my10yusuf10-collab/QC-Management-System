firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),db=firebase.firestore();
db.settings({experimentalForceLongPolling:true,experimentalAutoDetectLongPolling:false,merge:true});
db.enablePersistence().catch(()=>{});
const $=s=>document.querySelector(s),DOM='@qcsasirangan.com',VER='1.6.0',TS=()=>firebase.firestore.FieldValue.serverTimestamp();
const IC={back:'M15 18l-6-6 6-6',chev:'M9 6l6 6-6 6',out:'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',plus:'M12 5v14M5 12h14',x:'M18 6L6 18M6 6l12 12',pdf:'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6',check:'M20 6L9 17l-5-5',lock:'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z',unlock:'M7 11V8a5 5 0 019.5-2M5 11h14v10H5z',clock:'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18',dl:'M12 3v12m0 0l-4-4m4 4l4-4M5 21h14',flask:'M9 3h6M10 3v6L5 19a2 2 0 002 2h10a2 2 0 002-2l-5-10V3',box:'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',grain:'M12 21V8M12 8c0-3 2-5 4-5 0 3-1 5-4 5zM12 8C12 5 10 3 8 3c0 3 1 5 4 5zM12 14c0-3 2-5 4-5 0 3-1 5-4 5zM12 14c0-3-2-5-4-5 0 3 1 5 4 5z',fac:'M3 21V10l6 4v-4l6 4V6h3v15z',sl:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6',hist:'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5M12 7v5l3 2',drop:'M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',wave:'M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0',pulse:'M3 12h4l3-8 4 16 3-8h4'};
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const FULL='Program Aplikasi Manajemen Analisis Quality Control';
const DIV={fg:['box','Finish Good (FG)'],rm:['grain','Raw Material (RM)'],process:['fac','Process']};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isNaN(n)?null:n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fdate=s=>s?s.split('-').reverse().join('/'):'';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const autoN=d=>new Date(d+'T00:00').getDay()==1?3:2;
let bgSel=null,pv={},arc=null,me=null,settings={},view={name:'login'},S=null,unsub=null,timer=null,last='[]',pend=null,hist=null,cur=[],hf={t:'',s:''},pk={},fls=[],als=[],loadErr='';
const mk=(p,t)=>({p,t,u:'%',lbl:p+'b',f:[[p+'k','Botol kosong (g)'],[p+'s','Sampel (g)'],[p+'a','Botol akhir (g)']],c:o=>{const k=num(o[p+'k']),s=num(o[p+'s']),a=num(o[p+'a']);return s>0&&k!==null&&a!==null?(k+s-a)/s*100:null}});
const T={
ffa:{name:'Free Fatty Acid (FFA)',s:'FFA',ico:'drop',rl:'Line',n:9,multi:1,koh:1,rm:'FFA (%) = 25,6 × N KOH × Volume titrasi ÷ Berat sampel',B:[{u:'%',f:[['s','Berat sampel (g)'],['v','Volume titrasi (mL)']],c:(o,N)=>{const s=num(o.s),v=num(o.v);return N>0&&s>0&&v!==null?25.6*N*v/s:null}}]},
av:{name:'Acid Value (AV)',s:'AV',ico:'flask',rl:'Line',n:9,koh:1,flv:1,sm:1,rm:'Berat sampel = Labu akhir − Labu kosong\nAV = 56,1 × N KOH × Volume ÷ Berat sampel\nSatu line boleh berisi lebih dari satu flavour (tombol Tambah sampel).',B:[{u:'mg KOH/g',f:[['k','Labu kosong (g)'],['a','Labu akhir (g)'],['v','Volume KOH (mL)']],c:(o,N)=>{const k=num(o.k),a=num(o.a),v=num(o.v),w=a-k;return N>0&&v!==null&&w>0?56.1*N*v/w:null}}]},
fc:{name:'Kadar Lemak (Fat Content)',s:'FC',ico:'layers',rl:'Line',n:9,flv:1,sm:1,rm:'FC (%) = (Berat akhir − Berat awal) ÷ Berat sampel × 100\nSatu line boleh berisi lebih dari satu flavour (tombol Tambah sampel).',B:[{u:'%',f:[['s','Berat sampel (g)'],['a','Berat awal (g)'],['b','Berat akhir (g)']],c:o=>{const s=num(o.s),a=num(o.a),b=num(o.b);return s>0&&a!==null&&b!==null?(b-a)/s*100:null}}]},
ka:{name:'Kadar Air (Moisture Content)',s:'KA',ico:'wave',rl:'Line',n:9,flv:1,sm:1,rm:'KA (%) = (Botol kosong + Sampel − Botol akhir) ÷ Sampel × 100\nDihitung terpisah: Adonan Mie dan Finish Good. Satu line boleh berisi beberapa flavour.',B:[mk('ad_','Adonan Mie'),mk('mi_','Finish Good')]},
rt:{name:'Rapid Test',s:'RT',ico:'check',rl:'Line',n:9,flv:1,raw:1,rt:1,rm:'Isi Hasil Rapid Test tiap line. Di atas standar maksimal → lakukan resampling dan isi hasilnya.',B:[{t:'Rapid Test',u:'',f:[['h','Rapid Test']],c:o=>num(o.h)},{t:'Resampling',u:'',f:[['rs','Hasil resampling']],c:o=>num(o.rs)}]},
alk:{name:'Alkali',s:'ALK',lb:'Alkali',ico:'pulse',rl:'Kolom',n:9,multi:1,dn:2,alk:1,rm:'Isi OPR/JA, lalu data tiap kolom (tangki): Kd. Lot, formula, volume, viskositas, pH, SG.\nNilai di luar standar formula ditandai merah.',B:[]}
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
const P=()=>Object.assign({decimals:3,limits:{},flavours:{},alk:DA},settings.process);
const cfg=()=>P().limits._cfg||{};
const dec=ty=>{const v=cfg().dec?.[ty];return v===undefined||v===''||isNaN(v)?(Number(P().decimals)||3):+v};
const names=()=>{const n=cfg().names;return Array.isArray(n)&&n.length?n:['FAJ','SUG','IMB']};
const defn=sh=>names()[(+sh||1)-1]||names()[0];
const fmt=(v,ty)=>v.toFixed(dec(ty)).replace('.',',');
const show=(v,t,b,o)=>t.raw?String(o[b.f[0][0]]).replace('.',','):fmt(v,t.k);
const aStd=fm=>{let k=(fm||'').toUpperCase().replace(/\s/g,'');if(/^\d+$/.test(k))k='A'+k;return P().alk[k]};
const aBad=r=>{const q=aStd(r.fm);if(!q)return{};return{vi:bad(num(r.vi),{min:q.viMin,max:q.viMax}),ph:bad(num(r.ph),{min:q.phMin,max:q.phMax}),sg:bad(num(r.sg),{min:q.sgMin,max:q.sgMax})}};
const rg=(a,b)=>`${a||'-'}–${b||'-'}`.replace(/\./g,',');
const bad=(v,l={})=>v!==null&&((num(l.min)!==null&&v<num(l.min))||(num(l.max)!==null&&v>num(l.max)));
const samples=r=>[r,...(r.x||[])];
const smFilled=o=>Object.entries(o).some(([k,v])=>k!='x'&&String(v).trim()!=='');
const rowFilled=r=>samples(r).some(smFilled);
const limOf=(ty,o,b)=>{const f=P().flavours[(o.fl||'').toUpperCase()]||{},L=P().limits;
  if(ty=='ka')return b.p=='ad_'?{min:f.adMin,max:f.adMax}:{min:f.miMin,max:f.miMax};
  if(ty=='rt')return{max:f.rtMax||L.rt?.max};
  if(ty=='av'||ty=='fc'){const g=L[ty]||{};return{min:f[ty+'Min']||g.min,max:f[ty+'Max']||g.max}}
  return L[ty]||{}};
const access=k=>me.role==k||me.role=='spv';
const canEdit=k=>me.role==k||(me.role=='spv'&&settings[k]?.spvCanEdit===true);
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',2800)};
const typing=()=>/\b(cell|fi|ai)\b/.test(document.activeElement?.className||'');
const btn=(i,l,c,a,x='')=>`<button class="btn ${c}" data-a=${a} ${x}>${ic(i,18)}<span>${l}</span></button>`;
const mc=(i,t,s,a,c='')=>`<button class="mc ${c}" ${a}><span class=tile>${ic(i,22)}</span><span class=tx><b>${t}</b><small>${s}</small></span>${ic('chev',18)}</button>`;

auth.onAuthStateChanged(async u=>{
  if(!u){me=null;return go('login')}
  try{const d=await db.collection('users').doc(u.uid).get();
    if(!d.exists){toast('Akun belum diatur role-nya');return auth.signOut()}
    me={uid:u.uid,...d.data()};me.role=String(me.role||'').trim().toLowerCase();
    db.collection('settings').onSnapshot(q=>{q.forEach(d=>settings[d.id]=d.data());if(S&&view.name=='sheet')render()},err=>toast('Pengaturan gagal dimuat: '+(err.code||err.message)));
    go('home')}catch(e){toast('Gagal memuat akun: '+e.message);auth.signOut()}
});

const BK={sheet:'pick',pick:'analys',history:'analys',analys:'process',process:'home',soon:'home',settings:'home',psettings:'process',shiftrep:'analys'};
const hdr=(t,sub)=>`<div class=top>${view.name!='home'?`<button class=bk data-a=back>${ic('back')}</button>`:''}<div><b>${t}</b><small>${sub||''}</small></div>${view.name=='home'?`<button class=bk data-a=out>${ic('out',18)}</button>`:''}</div>`;
const PAL=[['#0e5230','Hijau'],['#0b3a66','Biru'],['#4a1d6b','Ungu'],['#6b1d1d','Marun'],['#5a3b12','Cokelat'],['#1f2a30','Abu gelap'],['#000000','Hitam']];
const PV=['process','analys','pick','sheet','history','shiftrep','psettings'];
const applyBg=()=>{const c=bgSel!==null?bgSel:cfg().bg;document.body.style.background=(PV.includes(view.name)&&c)?`linear-gradient(165deg,${c},#05080a 60%,#000) fixed`:''};
const FG=[['Kadar Air Adonan (%)','ad'],['Kadar Air Finish Good (%)','mi'],['Acid Value (AV)','av'],['Kadar Lemak (%)','fc']];
const FK=['name','adMin','adMax','miMin','miMax','avMin','avMax','fcMin','fcMax','rtMax'];
const DK=['ffa','av','fc','ka','rt'],ORD=['ffa','av','fc','ka','rt','alk'];
const pvv=(id,d)=>pv[id]!==undefined?pv[id]:d;
const smp=(o,i,j,t,dis,ro,fv)=>`<div class=smp${j?' style="border-top:1px solid rgba(212,178,76,.35);margin-top:12px;padding-top:10px"':''}><div class=rh style="margin-bottom:4px">${t.flv?`${t.sm?`<span class=no style="font-size:12px;opacity:.8">S${j+1}</span>`:''}<input class="cell fl" list=fdl data-i=${i} data-j=${j} data-k=fl placeholder="Kode flavour" value="${esc(o.fl)}" ${dis}>`:`<span class=fn style="margin:0">Hasil</span>`}${t.B.length==1?`<span class=res id=r${i}_${j}_0>—</span>`:''}${j&&!ro?`<button class=ix data-a=sdel data-i=${i} data-j=${j}>${ic('x',16)}</button>`:''}</div>${t.flv?`<div class=fn id=fn${i}_${j}>${esc(fv[(o.fl||'').toUpperCase()]?.name||'')}</div>`:''}${t.B.map((b,bi)=>`<div class=blk>${b.t?`<div class=bh><span>${b.t}</span><span class=res id=r${i}_${j}_${bi}>—</span></div>`:''}${b.lbl?`<input class="cell lbl" data-i=${i} data-j=${j} data-k=${b.lbl} placeholder="No. botol" value="${esc(o[b.lbl])}" ${dis}>`:''}<div class="g g${b.f.length}">${b.f.map(([k,l])=>`<label>${l}<input class=cell data-i=${i} data-j=${j} data-k=${k} inputmode=decimal value="${esc(o[k])}" ${dis}></label>`).join('')}</div></div>`).join('')}</div>`;
const row=(r,i,t,dis,ro,fv)=>`<div class=row><div class=rh><span class=no>${t.rl} ${i+1}</span>${ro?'':`<button class=ix style="margin-left:auto" data-a=del data-i=${i}>${ic('x',18)}</button>`}</div>${samples(r).map((o,j)=>smp(o,i,j,t,dis,ro,fv)).join('')}${t.sm&&!ro?btn('plus','Tambah sampel di line ini','alt','sadd','data-i='+i):''}</div>`;
const rowA=(r,i,dis,ro)=>`<div class=row><div class=rh><span class=no>Kolom ${i+1}</span><input class="cell fl" data-i=${i} data-k=lot placeholder="Kd. Lot (T02)" value="${esc(r.lot)}" ${dis}>${ro?'':`<button class=ix data-a=del data-i=${i}>${ic('x',18)}</button>`}</div><div class="g g2"><label>Formula<input class=cell style="text-transform:uppercase" list=adl data-i=${i} data-k=fm value="${esc(r.fm)}" ${dis}></label><label>Volume (L)<input class=cell inputmode=decimal data-i=${i} data-k=vol value="${esc(r.vol)}" ${dis}></label></div><div class=fn id=fn${i} style="margin:8px 0 0"></div><div class="g g3" style="margin-top:8px">${[['vi','Viskositas'],['ph','pH'],['sg','SG']].map(([k,l])=>`<label>${l}<input class=cell inputmode=decimal data-i=${i} data-k=${k} value="${esc(r[k])}" ${dis}></label>`).join('')}</div><div class=fn id=st${i} style="margin:8px 0 0"></div></div>`;
function recalcAlk(){S.rows.forEach((r,i)=>{const b=aBad(r),q=aStd(r.fm);['vi','ph','sg'].forEach(k=>{const el=document.querySelector(`[data-i="${i}"][data-k="${k}"]`);if(el)el.classList.toggle('bad',!!b[k])});const st=$('#st'+i),fn=$('#fn'+i);if(fn)fn.textContent=q?q.color:(r.fm?'Formula tidak ada di standar':'');if(st)st.textContent=q?`Std • Visk ${rg(q.viMin,q.viMax)} • pH ${rg(q.phMin,q.phMax)} • SG ${rg(q.sgMin,q.sgMax)}`:''});const a=$('#avg');if(a)a.textContent=''}
const SUB={ffa:'Beberapa uji per shift • otomatis',av:'9 line • flavour & sampel ganda',fc:'9 line • flavour & sampel ganda',ka:'9 line • adonan & finish good',rt:'Batas maksimal & resampling',alk:'Beberapa uji per shift • cek standar formula'};
const V={
login:()=>`<div class=login><div class=logo style="width:104px;height:104px;background:#fff;overflow:hidden"><img src=logo.png width=72 height=72 alt=PAMAN></div><h1 style="letter-spacing:.14em;margin-bottom:8px">PAMAN QC</h1><p style="color:var(--gold);letter-spacing:.06em;text-transform:uppercase;font-size:11.5px;line-height:1.6;margin:0 8px 6px">${FULL}</p><p style="font-size:12px">v${VER}</p><input id=u placeholder="Username" autocapitalize=none><input id=p type=password placeholder="Password" autocapitalize=none autocorrect=off autocomplete=off><button class=btn data-a=login><span>Masuk</span></button></div>`,
home:()=>hdr('Beranda',`${esc(me.name)} • ${me.role=='spv'?'Supervisor':(DIV[me.role]||['','Role belum dikenal'])[1]}`)+`<div class=wrap>${Object.entries(DIV).map(([k,[i,n]])=>mc(i,n,access(k)?(k=='process'?'Process Analys & Field':'Segera hadir'):'Tidak ada akses',`data-a=div data-v=${k}`,access(k)?'':'lock')).join('')}${me.role=='spv'?mc('sl','Izin Supervisor','Atur hak edit Supervisor','data-a=go data-v=settings'):''}<div style="text-align:center;margin-top:26px;color:var(--mu);font-size:12px;line-height:1.7"><b style="color:var(--gold);letter-spacing:.2em">PAMAN QC</b><br>${FULL}<br>v${VER}</div></div>`,
soon:()=>hdr(view.type=='field'?'Process Field':(DIV[view.type]||['',''])[1])+`<div class=wrap><div class=card style="text-align:center;padding:36px 16px"><div class=logo style="width:64px;height:64px">${ic('clock',28)}</div><h3 style="margin-top:18px">Segera hadir</h3><p>Menu ini sedang disiapkan.</p></div></div>`,
process:()=>hdr('Process')+`<div class=wrap>${mc('flask','Process Analys','FFA, AV, Lemak, Kadar Air, Rapid Test, Alkali','data-a=go data-v=analys')}${mc('sl','Pengaturan','Standar, flavour, nama analis & tampilan','data-a=go data-v=psettings')}${mc('fac','Process Field','Segera hadir','data-a=go data-v=soon data-t=field','soon')}</div>`,
analys:()=>hdr('Process Analys',canEdit('process')?'Bisa input & edit':'Hanya lihat')+`<div class=wrap>${Object.entries(T).map(([k,t])=>mc(t.ico,t.name,SUB[k],`data-a=go data-v=pick data-t=${k}`)).join('')}${mc('pdf','Laporan Shift','Gabungan semua analisa per shift','data-a=go data-v=shiftrep')}${mc('hist','Riwayat & Laporan','Filter, PDF, bagikan, ekspor CSV','data-a=hist')}${mc('box','Ruang Arsip','Lembar final yang diarsipkan','data-a=arsip')}</div>`,
pick:()=>{const t=T[view.type],d=pk.date||today(),sh=pk.shift||'1',nt=pk.nt||(t.dn||autoN(d));return hdr(t.name,'Pilih tanggal & shift')+`<div class=wrap><div class=note>${esc(t.rm)}</div><label>Tanggal<input id=d type=date value="${d}" data-c=pk></label><label>Shift<select id=sh data-c=pk>${[1,2,3].map(n=>`<option ${n==sh?'selected':''}>${n}</option>`).join('')}</select></label><label>Nama analis<select id=nm data-c=pk>${names().map(n=>`<option ${n==(pk.nm||defn(sh))?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
 ${t.multi?`<div class=sec>Jumlah uji ${t.lb||t.s} pada shift ini</div><div class=step><button class=sq data-a=nt data-n=-1>−</button><b>${nt} uji</b><button class=sq data-a=nt data-n=1>+</button></div><p style="color:var(--mu);font-size:12px;margin:4px 0 14px">${t.dn?'Default 2 uji per shift.':'Otomatis: Senin 3 uji, hari lain 2 uji.'} Bisa ditambah atau dikurangi.</p>${Array.from({length:nt},(_,i)=>btn('flask',(t.lb||t.s)+' '+(i+1),'alt','open','data-n='+(i+1))).join('')}`:btn('check','Buka lembar','','open')}</div>`},
sheet:()=>{if(!S)return hdr('Memuat…')+`<div class=wrap>${loadErr?'Gagal memuat ('+esc(loadErr)+'). Periksa Firestore Rules dan role akun.':'Memuat data…'}</div>`;const t=T[S.type],ro=!canEdit('process')||S.status=='final',fin=S.status=='final',dis=ro?'disabled':'',fv=P().flavours;
 return hdr((t.lb||t.s)+(S.test?' '+S.test:'')+' • Shift '+S.shift,fdate(S.date))+`<div class=wrap><div class=sw><span class="chip ${fin?'f':''}">${fin?'FINAL':'DRAFT'}</span><small style="color:var(--mu)">${esc(S.docNo)}</small></div><div class=note>${esc(t.rm)}</div>
 ${(()=>{const c=S.analis??S.createdBy??'',l=!c||names().includes(c)?names():[c,...names()];return `<label>Nama analis<select class=cell data-k=analis ${dis}>${l.map(n=>`<option ${n==c?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`})()}
 ${t.alk?`<label>OPR/JA<input class=cell data-k=opr placeholder="mis. SH / 15.00 - 18.00" value="${esc(S.opr)}" ${dis}></label><datalist id=adl>${Object.entries(P().alk).map(([c,v])=>`<option value="${c}">${esc(v.color)}</option>`).join('')}</datalist>`:''}
 ${t.koh?`<label>Normalitas KOH<input class=cell data-k=koh inputmode=decimal value="${esc(S.koh)}" ${dis}></label>`:''}
 ${t.flv?`<datalist id=fdl>${Object.entries(fv).map(([c,v])=>`<option value="${esc(c)}">${esc(v.name)}</option>`).join('')}</datalist>`:''}
 ${S.rows.map((r,i)=>t.alk?rowA(r,i,dis,ro):row(r,i,t,dis,ro,fv)).join('')}
 <div class=btns>${ro?'':btn('plus','Tambah '+t.rl.toLowerCase(),'alt','add')}${btn('pdf','PDF & Bagikan','gold','pdfS')}</div>
 ${canEdit('process')?(fin?btn('unlock','Buka kunci','alt','reopen')+btn('box','Pindahkan ke Arsip','alt','arcS'):btn('check','Finalkan lembar','','final')):''}${btn('clock','Jejak perubahan','alt','audit')}<div id=aud></div></div>`},
history:()=>{const ar=!!view.arsip,src=ar?arc:hist,l=cur=(src||[]).filter(s=>!!s.archived==ar&&(!hf.t||s.type==hf.t)&&(!hf.s||s.shift==hf.s)&&(!hf.d||s.date==hf.d));
 return hdr(ar?'Ruang Arsip':'Riwayat',src?l.length+' lembar':'Memuat…')+`<div class=wrap><div class="g g3"><select data-c=flt data-f=t><option value="">Semua jenis</option>${Object.entries(T).map(([k,t])=>`<option value=${k} ${hf.t==k?'selected':''}>${t.s}</option>`).join('')}</select><select data-c=flt data-f=s><option value="">Semua shift</option>${[1,2,3].map(n=>`<option ${hf.s==n?'selected':''}>${n}</option>`).join('')}</select><input type=date data-c=flt data-f=d value="${hf.d||''}"></div>${ar?'':btn('dl','Ekspor CSV','alt','csv')}<div style="height:12px"></div>
 ${l.map((s,i)=>`<div class=card><div class=sw style="margin:0"><b style="font-family:Georgia,serif">${T[s.type].lb||T[s.type].s}${s.test?' '+s.test:''} • ${fdate(s.date)} • Shift ${s.shift}</b><span class="chip ${s.status=='final'?'f':''}">${s.status=='final'?'FINAL':'DRAFT'}</span></div><p>${esc(nmOf(s))} • ${s.rows.filter(rowFilled).length} baris terisi</p><div class=btns>${btn('check','Buka','alt','openH','data-i='+i)}${btn('pdf','PDF','gold','pdfH','data-i='+i)}${canEdit('process')&&(ar||s.status=='final')?btn(ar?'unlock':'box',ar?'Kembalikan':'Arsipkan','alt','arc','data-i='+i):''}</div></div>`).join('')}</div>`},
shiftrep:()=>hdr('Laporan Shift','Gabungan semua analisa')+`<div class=wrap><div class=note>Menggabungkan semua lembar pada tanggal dan shift terpilih menjadi satu PDF lengkap dengan simbol sesuai / tidak sesuai.</div><label>Tanggal<input id=sd type=date value="${today()}"></label><label>Shift<select id=ssh>${[1,2,3].map(n=>`<option>${n}</option>`).join('')}</select></label><label>Nama analis<select id=snm>${names().map(n=>`<option>${esc(n)}</option>`).join('')}</select></label>${btn('pdf','Buat PDF & Bagikan','gold','shiftPdf')}${btn('pdf','PDF Alkali (format lembar)','alt','alkShift')}</div>`,
settings:()=>hdr('Izin Supervisor','Khusus Supervisor')+`<div class=wrap><div class=card><h3>Izin edit Supervisor</h3>${Object.entries(DIV).map(([k,[i,n]])=>`<div class=sw><span>${n}</span><input class=tg type=checkbox data-c=tog data-d=${k} ${settings[k]?.spvCanEdit?'checked':''}></div>`).join('')}<p>Aktif = SPV boleh edit. Nonaktif = hanya lihat.</p></div></div>`,
psettings:()=>{const L=P().limits,bg=bgSel!==null?bgSel:(cfg().bg||'');return hdr('Pengaturan','Standar, flavour & tampilan')+`<div class=wrap>
 <div class=card><h3>Warna Latar Menu Process</h3><p style="margin-bottom:10px">Hanya mengubah latar di dalam menu Process.</p><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${PAL.map(([c,n])=>`<button title="${n}" data-a=bg data-col="${c}" style="width:44px;height:44px;border-radius:50%;background:${c};border:${bg==c?'3px solid #d4b24c':'1px solid rgba(255,255,255,.3)'}"></button>`).join('')}<button data-a=bg data-col="" class="btn alt" style="width:auto;margin:0;padding:0 14px;min-height:44px">Bawaan</button><input type=color id=bgc data-c=bgc value="${/^#[0-9a-f]{6}$/i.test(bg)?bg:'#0e5230'}" style="width:56px;padding:2px"></div></div>
 <div class=card><h3>Parameter Analisa</h3><div class=sec style="margin-top:0">Angka di belakang koma</div><div class="g g2">${DK.map(k=>`<label>${T[k].s}<select id=dc_${k}>${[0,1,2,3,4,5].map(n=>`<option ${n==pvv('dc_'+k,dec(k))?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div>
 <label>Normalitas KOH default<input id=koh inputmode=decimal value="${esc(pvv('koh',P().koh||''))}"></label>
 <div class=sec>Nama analis (3 pilihan)</div><div class="g g3">${[0,1,2].map(i=>`<input id=an${i} style="text-transform:uppercase" placeholder="Kode" value="${esc(pvv('an'+i,names()[i]||''))}">`).join('')}</div>
 <div class=sec>Standar umum (di luar standar ditandai)</div>${['ffa','av','fc'].map(k=>`<label>${T[k].name}</label><div class="g g2"><input id=lm_${k} inputmode=decimal placeholder="Min" value="${esc(pvv('lm_'+k,L[k]?.min))}"><input id=lx_${k} inputmode=decimal placeholder="Maks" value="${esc(pvv('lx_'+k,L[k]?.max))}"></div><div style="height:10px"></div>`).join('')}<label>Rapid Test — maksimal (di atas ini wajib resampling)</label><input id=lx_rt inputmode=decimal placeholder="Maks" value="${esc(pvv('lx_rt',L.rt?.max))}"><p>AV, Lemak, dan Rapid Test juga bisa diatur per flavour di bawah (flavour lebih diutamakan).</p></div>
 <div class=card><h3>Flavour</h3><p>Kode, nama lengkap, dan standar tiap flavour.</p>${fls.map((f,i)=>`<details class=fr ${f.code?'':'open'}><summary>${esc(f.code||'Flavour baru')} • ${esc(f.name)}</summary><div class=g style="grid-template-columns:1fr 2fr 38px;margin-top:10px"><input class=fi style="text-transform:uppercase" data-i=${i} data-k=code placeholder="Kode" value="${esc(f.code)}"><input class=fi data-i=${i} data-k=name placeholder="Nama lengkap" value="${esc(f.name)}"><button class=ix data-a=fdel data-i=${i}>${ic('x',18)}</button></div>${FG.map(([l,k])=>`<label style="margin-top:8px">${l}</label><div class="g g2"><input class=fi inputmode=decimal data-i=${i} data-k=${k}Min placeholder="Min" value="${esc(f[k+'Min'])}"><input class=fi inputmode=decimal data-i=${i} data-k=${k}Max placeholder="Maks" value="${esc(f[k+'Max'])}"></div>`).join('')}<label style="margin-top:8px">Rapid Test — maksimal</label><input class=fi inputmode=decimal data-i=${i} data-k=rtMax placeholder="Maks" value="${esc(f.rtMax)}"></details>`).join('')}${btn('plus','Tambah flavour','alt','fadd')}</div>
 <div class=card><h3>Standar Formula Alkali</h3><p>Warna, pH, SG, dan viskositas (cps) per formula. Nilai awal dari tabel standar larutan alkali.</p><input id=aq placeholder="Cari formula (mis. A494)">${als.map((f,i)=>`<details class=fr data-q="${esc((f.code||'')+' '+(f.color||''))}" ${f.code?'':'open'}><summary>${esc(f.code||'Formula baru')} • ${esc(f.color)}</summary><div class=g style="grid-template-columns:1fr 2fr 38px;margin-top:10px"><input class=ai style="text-transform:uppercase" data-i=${i} data-k=code placeholder="Kode" value="${esc(f.code)}"><input class=ai data-i=${i} data-k=color placeholder="Warna" value="${esc(f.color)}"><button class=ix data-a=adel data-i=${i}>${ic('x',18)}</button></div>${[['pH','ph'],['Specific Gravity','sg'],['Viskositas (cps)','vi']].map(([l,k])=>`<label style="margin-top:8px">${l}</label><div class="g g2"><input class=ai inputmode=decimal data-i=${i} data-k=${k}Min placeholder="Min" value="${esc(f[k+'Min'])}"><input class=ai inputmode=decimal data-i=${i} data-k=${k}Max placeholder="Maks" value="${esc(f[k+'Max'])}"></div>`).join('')}</details>`).join('')}${btn('plus','Tambah formula','alt','aadd')}${btn('hist','Kembalikan ke standar awal','alt','areset')}</div>
 ${btn('check','Simpan pengaturan','','saveSet')}</div>`}
};
function go(n,t){view={name:n,type:t};if(n!='psettings'){bgSel=null;pv={}}if(n=='psettings'){fls=Object.entries(P().flavours).map(([code,v])=>({code,...v}));als=Object.entries(P().alk).map(([code,v])=>({code,...v}))}if(n!='sheet'&&unsub){unsub();unsub=null;S=null}render();scrollTo(0,0)}
function render(){try{applyBg();$('#app').innerHTML=(V[view.name]||V.login)();if(view.name=='sheet'&&S)recalc()}catch(e){$('#app').innerHTML='<div class=wrap><div class=card><h3>Terjadi kesalahan</h3><p>'+esc(e.message)+'</p></div></div>'}}
function recalc(){const t=T[S.type];if(t.alk)return recalcAlk();const N=num(S.koh);S.rows.forEach((r,i)=>samples(r).forEach((o,j)=>{t.B.forEach((b,bi)=>{const v=b.c(o,N),el=$(`#r${i}_${j}_${bi}`);if(!el)return;el.textContent=v===null?'—':show(v,t,b,o);el.className='res'+(bad(v,limOf(t.k,o,b))?' bad':'')});
  if(t.rt){const over=bad(num(o.h),limOf('rt',o)),fn=$(`#fn${i}_${j}`),nm=P().flavours[(o.fl||'').toUpperCase()]?.name||'';if(fn){fn.textContent=nm+(over?(nm?' • ':'')+'DI ATAS STANDAR — LAKUKAN RESAMPLING':'');fn.style.color=over?'#ff8a8a':''}}}))}

function openSheet(type,date,shift,n){
  if(!date)return toast('Pilih tanggal');
  const t=T[type],id=`${type}_${date}_S${shift}${n?'_T'+n:''}`;if(unsub)unsub();S=null;last='[]';pend=null;loadErr='';go('sheet',type);setTimeout(()=>{if(view.name=='sheet'&&!S&&!loadErr){loadErr='tidak ada respons dari server (cek internet / Rules)';render()}},10000);
  unsub=db.collection('process_sheets').doc(id).onSnapshot(snap=>{
    if(snap.metadata.hasPendingWrites)return;
    let d;if(snap.exists)d={...snap.data(),id};else if(S&&S.id==id)return;
    else d={id,type,date,shift:String(shift),...(n?{test:+n}:{}),docNo:`QC-PRC-${t.s}-${date.replace(/-/g,'')}-S${shift}${n?'-T'+n:''}`,koh:P().koh||'',analis:pk.nm||defn(shift),status:'draft',rows:Array.from({length:t.n},()=>({}))};
    if(!d.analis)d.analis=d.createdBy||defn(d.shift);
    if(typing()){pend=d;return}
    S=d;last=stamp();render()},err=>{loadErr=err.code||err.message;toast('Gagal memuat: '+loadErr);render()});
}
document.addEventListener('focusout',()=>{if(pend&&view.name=='sheet'){const d=pend;pend=null;setTimeout(()=>{if(!typing()){S=d;last=stamp();render()}},60)}});
const stamp=()=>JSON.stringify([S.rows,S.koh||'',S.opr||'',S.analis||'']);
function diff(){const [o=[],k0='',p0='',a0='']=JSON.parse(last||'[]'),c=[],rl=T[S.type].rl;if((S.analis||'')!==a0)c.push(`Analis: ${a0||'-'}→${S.analis||'-'}`);if((S.koh||'')!==k0)c.push(`KOH: ${k0||'-'}→${S.koh||'-'}`);if((S.opr||'')!==p0)c.push(`OPR/JA: ${p0||'-'}→${S.opr||'-'}`);
  const cmp=(a,b,lab)=>new Set([...Object.keys(a||{}),...Object.keys(b||{})]).forEach(k=>{if(k!='x'&&(a?.[k]??'')!==(b?.[k]??''))c.push(`${lab} ${k}: ${a?.[k]||'-'}→${b?.[k]||'-'}`)});
  S.rows.forEach((r,i)=>{cmp(o[i],r,`${rl} ${i+1}`);const m=Math.max((r.x||[]).length,(o[i]?.x||[]).length);for(let j=0;j<m;j++)cmp(o[i]?.x?.[j],r.x?.[j],`${rl} ${i+1} S${j+2}`)});
  if(o.length!=S.rows.length)c.push(`jumlah baris ${o.length}→${S.rows.length}`);return c}
function save(act){
  if(!S||!canEdit('process'))return;
  const c=diff();if(!c.length&&act=='Ubah data')return;
  if(!S.createdBy)S.createdBy=me.name;
  const ref=db.collection('process_sheets').doc(S.id);
  const dt={...S,updatedBy:me.name,updatedUid:me.uid,updatedAt:TS()};Object.keys(dt).forEach(k=>dt[k]===undefined&&delete dt[k]);ref.set(dt).catch(e=>toast(e.message));
  ref.collection('audit').add({by:me.name,at:TS(),action:act,detail:c.slice(0,25).join('; ')}).catch(()=>{});
  last=stamp();
}
document.addEventListener('input',e=>{const el=e.target;
  if(el.id=='aq'){const q=el.value.toLowerCase();document.querySelectorAll('details[data-q]').forEach(x=>x.style.display=x.dataset.q.toLowerCase().includes(q)?'':'none');return}
  if(el.classList.contains('fi')){fls[el.dataset.i][el.dataset.k]=el.value;return}
  if(el.classList.contains('ai')){als[el.dataset.i][el.dataset.k]=el.value;return}
  if(!el.classList.contains('cell')||!S)return;const k=el.dataset.k,i=el.dataset.i;let v=el.value;
  if(k=='koh')S.koh=v;else if(k=='opr')S.opr=v;else if(k=='analis')S.analis=v;
  else{const j=+(el.dataset.j||0),o=j?S.rows[i].x[j-1]:S.rows[i];if(k=='fl'){v=v.toUpperCase();const n=$(`#fn${i}_${j}`);if(n&&!T[S.type].rt)n.textContent=P().flavours[v]?.name||''}if(k=='fm'||k=='lot')v=v.toUpperCase();o[k]=v}
  recalc();clearTimeout(timer);timer=setTimeout(()=>save('Ubah data'),800)});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(!b)return;const d=b.dataset;
  if(d.c=='flt'){hf[d.f]=b.value;render()}
  if(d.c=='pk'){pk.date=$('#d').value;pk.shift=$('#sh').value;pk.nm=b.id=='sh'?null:$('#nm').value;if(b.id=='d')pk.nt=null;render()}
  if(d.c=='bgc'){bgSel=b.value;applyBg()}
  if(d.c=='tog')db.collection('settings').doc(d.d).set({spvCanEdit:b.checked},{merge:true}).then(()=>toast('Tersimpan')).catch(e=>toast(e.message))});
const keep=()=>{pv={};document.querySelectorAll('#app [id]').forEach(e=>{if(/^(dc_|koh$|an\d|lm_|lx_)/.test(e.id))pv[e.id]=e.value})};

const sibs=async s=>{if(!T[s.type].multi)return[s];try{const q=await db.collection('process_sheets').where('date','==',s.date).get();return q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.type==s.type&&x.shift==s.shift&&x.id!=s.id&&x.rows.some(rowFilled)).concat([s]).sort((a,b)=>(a.test||0)-(b.test||0))}catch(e){return[s]}};
const sharePdf=l=>{const s=l[0],t=T[s.type],nm=nmOf(s),d=t.alk?alkPaper(l,s.date,s.shift,l.length==1?s.docNo:'',nm):mkPdf(l,{title:'LAPORAN ANALISA '+t.name.toUpperCase(),date:s.date,sh:s.shift,nm});return shareFile(`${t.s}-Shift${s.shift}-${s.date}.pdf`,d.output('datauristring').split(',')[1],'application/pdf')};
const A={
login:async()=>{const u=$('#u').value.trim().toLowerCase(),p=$('#p').value.trim();try{await auth.signInWithEmailAndPassword(u.includes('@')?u:u+DOM,p)}catch(e){toast('Login gagal ('+(e.code||e.message)+')')}},
out:()=>auth.signOut(),
go:d=>{if(d.v=='pick')pk={};go(d.v,d.t)},
div:d=>access(d.v)?go(d.v=='process'?'process':'soon',d.v):toast('Akun ini tidak punya akses ke divisi tersebut'),
back:()=>go(view.name=='soon'&&view.type=='field'?'process':BK[view.name],view.type),
nt:d=>{pk.date=$('#d').value;pk.shift=$('#sh').value;pk.nm=$('#nm').value;pk.nt=Math.max(1,Math.min(8,(pk.nt||(T[view.type].dn||autoN(pk.date)))+ +d.n));render()},
open:d=>{pk.date=$('#d').value;pk.shift=$('#sh').value;pk.nm=$('#nm').value;openSheet(view.type,pk.date,pk.shift,d.n)},
add:()=>{S.rows.push({});save('Tambah baris');render()},
del:d=>{if(S.rows.length<2)return toast('Minimal 1 baris');if(rowFilled(S.rows[d.i])&&!confirm('Hapus '+T[S.type].rl+' '+(+d.i+1)+'? Nomor berikutnya akan bergeser.'))return;S.rows.splice(d.i,1);save('Hapus baris');render()},
sadd:d=>{const r=S.rows[d.i];r.x=[...(r.x||[]),{}];save('Tambah sampel');render()},
sdel:d=>{const r=S.rows[d.i],o=r.x[d.j-1];if(smFilled(o)&&!confirm('Hapus sampel ini?'))return;r.x.splice(d.j-1,1);if(!r.x.length)delete r.x;save('Hapus sampel');render()},
final:()=>{if(!confirm('Finalkan lembar ini? Data akan dikunci.'))return;S.status='final';S.finalBy=me.name;save('Finalisasi');render()},
reopen:()=>{if(!confirm('Buka kunci lembar ini? Aksi dicatat.'))return;S.status='draft';save('Buka kunci');render()},
audit:async()=>{try{const q=await db.collection('process_sheets').doc(S.id).collection('audit').orderBy('at','desc').limit(30).get();$('#aud').innerHTML=q.docs.map(d=>{const x=d.data();return `<div class=au><b>${esc(x.action)}</b> • ${esc(x.by)} • ${x.at?.toDate?x.at.toDate().toLocaleString('id-ID'):'…'}<br><small>${esc(x.detail)}</small></div>`}).join('')||'Belum ada catatan'}catch(e){toast(e.message)}},
pdfS:async()=>{try{await sharePdf(await sibs(S))}catch(e){toast(e.message)}},
pdfH:async d=>{try{await sharePdf(await sibs(cur[d.i]))}catch(e){toast(e.message)}},
hist:()=>{hist=null;go('history');db.collection('process_sheets').orderBy('date','desc').limit(300).get().then(q=>{hist=q.docs.map(d=>({...d.data(),id:d.id}));render()}).catch(e=>toast(e.message))},
arsip:()=>{arc=null;go('history');view.arsip=1;render();db.collection('process_sheets').where('archived','==',true).get().then(q=>{arc=q.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.date.localeCompare(a.date));render()}).catch(e=>toast(e.message))},
arc:d=>{const s=cur[d.i],on=!s.archived;if(on&&s.status!='final')return toast('Hanya lembar FINAL yang bisa diarsipkan');const ref=db.collection('process_sheets').doc(s.id);ref.update({archived:on,archivedBy:me.name}).then(()=>{s.archived=on;toast(on?'Dipindahkan ke Ruang Arsip':'Dikembalikan ke Riwayat');render()}).catch(e=>toast(e.message));ref.collection('audit').add({by:me.name,at:TS(),action:on?'Arsipkan':'Kembalikan dari arsip',detail:''}).catch(()=>{})},
arcS:()=>{if(S.status!='final')return toast('Hanya lembar FINAL yang bisa diarsipkan');S.archived=true;save('Arsipkan');toast('Dipindahkan ke Ruang Arsip');go('analys')},
openH:d=>{const s=cur[d.i];openSheet(s.type,s.date,s.shift,s.test)},
alkShift:async()=>{const date=$('#sd').value,sh=$('#ssh').value;if(!date)return toast('Pilih tanggal');try{const q=await db.collection('process_sheets').where('date','==',date).get();const ls=q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.type=='alk'&&x.shift==sh&&x.rows.some(rowFilled)).sort((a,b)=>(a.test||0)-(b.test||0));if(!ls.length)return toast('Tidak ada lembar Alkali terisi pada tanggal & shift ini');shareFile(`Alkali-Shift${sh}-${date}.pdf`,alkPaper(ls,date,sh,'',$('#snm').value).output('datauristring').split(',')[1],'application/pdf')}catch(e){toast(e.message)}},
shiftPdf:async()=>{const date=$('#sd').value,sh=$('#ssh').value,nm=$('#snm').value.trim();if(!date)return toast('Pilih tanggal');try{const q=await db.collection('process_sheets').where('date','==',date).get();const ls=q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.shift==sh&&x.rows.some(rowFilled)).sort((a,b)=>ORD.indexOf(a.type)-ORD.indexOf(b.type)||(a.test||0)-(b.test||0));if(!ls.length)return toast('Tidak ada lembar terisi pada tanggal & shift ini');shareFile(`Laporan-Shift${sh}-${date}.pdf`,mkPdf(ls,{title:'LAPORAN HASIL ANALISA',date,sh,nm:nm||nmOf(ls[0])}).output('datauristring').split(',')[1],'application/pdf')}catch(e){toast(e.message)}},
csv:()=>{const R=[['Dokumen','Tanggal','Shift','Uji','Jenis','Baris','Flavour','Bagian','Botol','Input1','Input2','Input3','Hasil','Satuan','Status','Analis']];
  cur.forEach(s=>{const t=T[s.type];s.rows.forEach((r,i)=>{if(!rowFilled(r))return;if(t.alk){R.push([s.docNo,s.date,s.shift,s.test||'',t.s,i+1,r.fm||'','OPR/JA: '+(s.opr||''),r.lot||'',r.vi||'',r.ph||'',r.sg||'',r.vol||'','Hasil=Volume(L)',s.status,nmOf(s)]);return}
    samples(r).forEach((o,j)=>{if(!smFilled(o))return;t.B.forEach(b=>{const v=b.c(o,num(s.koh)),ins=b.f.map(([k])=>o[k]||'');while(ins.length<3)ins.push('');R.push([s.docNo,s.date,s.shift,s.test||'',t.s,(i+1)+(j?'.'+(j+1):''),o.fl||'',b.t||'',b.lbl?o[b.lbl]||'':'',...ins,v===null?'':show(v,t,b,o),b.u,s.status,nmOf(s)])})})})});
  shareFile('QC-Riwayat.csv',btoa(unescape(encodeURIComponent('\ufeff'+R.map(r=>r.join(';')).join('\n')))),'text/csv')},
fadd:()=>{keep();fls.push({});render()},fdel:d=>{keep();fls.splice(d.i,1);render()},
aadd:()=>{keep();als.push({});render()},adel:d=>{keep();als.splice(d.i,1);render()},
areset:()=>{if(confirm('Kembalikan semua standar alkali ke nilai awal?')){keep();als=Object.entries(DA).map(([code,v])=>({code,...v}));render()}},
bg:d=>{bgSel=d.col;applyBg();document.querySelectorAll('[data-a=bg][data-col]').forEach(b=>{if(b.dataset.col)b.style.border=b.dataset.col==d.col?'3px solid #d4b24c':'1px solid rgba(255,255,255,.3)'})},
saveSet:()=>{const limits={};['ffa','av','fc'].forEach(k=>limits[k]={min:$('#lm_'+k).value,max:$('#lx_'+k).value});limits.rt={max:$('#lx_rt').value};
  const nms=[0,1,2].map(i=>($('#an'+i).value||'').trim().toUpperCase()).filter(Boolean);limits._cfg={dec:Object.fromEntries(DK.map(k=>[k,+$('#dc_'+k).value])),names:nms.length?nms:['FAJ','SUG','IMB'],bg:bgSel!==null?bgSel:(cfg().bg||'')};
  const alk={};als.forEach(f=>{const c=(f.code||'').toUpperCase().replace(/[^A-Z0-9_-]/g,'');if(c)alk[c]={color:f.color||'',phMin:f.phMin||'',phMax:f.phMax||'',sgMin:f.sgMin||'',sgMax:f.sgMax||'',viMin:f.viMin||'',viMax:f.viMax||''}});
  const flavours={};fls.forEach(f=>{const c=(f.code||'').toUpperCase().replace(/[^A-Z0-9_-]/g,'');if(c){const o={};FK.forEach(k=>o[k]=f[k]||'');flavours[c]=o}});
  db.collection('settings').doc('process').set({koh:$('#koh').value,limits,flavours,alk},{mergeFields:['koh','limits','flavours','alk']}).then(()=>{pv={};toast('Pengaturan tersimpan')}).catch(e=>toast(e.message))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset)});

const nmOf=s=>s.analis||s.createdBy||'';
const ST={fontSize:9,textColor:0,lineColor:0,lineWidth:.2,halign:'center',valign:'middle'},HS={fillColor:255,textColor:0,fontStyle:'bold'},GR=[225,225,225];
function sym(d,x,y,ok){d.setLineWidth(.5);if(ok){d.line(x-2,y,x-.6,y+1.7);d.line(x-.6,y+1.7,x+2.4,y-2)}else{d.line(x-1.8,y-1.8,x+1.8,y+1.8);d.line(x-1.8,y+1.8,x+1.8,y-1.8)}d.setLineWidth(.2)}
function sheetTable(d,s,y){
  const t=T[s.type],N=num(s.koh),multi=t.B.length>1,h1=[],h2=[],cols=[];let ci=0;
  const lines=s.rows.map((r,i)=>({i,sm:samples(r).filter(smFilled)})).filter(x=>x.sm.length);
  h1.push({content:t.rl,rowSpan:multi?2:1});ci++;if(t.flv){h1.push({content:'Flavour',rowSpan:multi?2:1});ci++}
  t.B.forEach(b=>{const lab=[...(b.lbl?['No. Botol']:[]),...(t.raw?[]:b.f.map(f=>f[1])),t.raw?'Hasil':(s.type=='ka'?'KA (%)':`Hasil (${b.u})`)],tg=multi?h2:h1;lab.forEach(l=>{tg.push(l);ci++});cols.push({res:ci-1,ok:ci,ng:ci+1});tg.push('','');ci+=2;if(multi)h1.push({content:(b.t||'').toUpperCase(),colSpan:lab.length+2})});
  const body=[],meta=[];
  lines.forEach(({i,sm})=>sm.forEach((o,j)=>{const row=[];if(j==0)row.push({content:i+1,rowSpan:sm.length});if(t.flv)row.push(o.fl||'');const mm=[];
    t.B.forEach(b=>{if(b.lbl)row.push(o[b.lbl]||'');if(!t.raw)b.f.forEach(([k])=>row.push(o[k]||''));const v=b.c(o,N),l=limOf(t.k,o,b),has=num(l.min)!==null||num(l.max)!==null;row.push(v===null?'':show(v,t,b,o));row.push('','');mm.push(v!==null&&has?!bad(v,l):null)});body.push(row);meta.push(mm)}));
  const cs={0:{fontStyle:'bold'}};cols.forEach(c=>{cs[c.res]={fillColor:GR,fontStyle:'bold'};cs[c.ok]={cellWidth:9};cs[c.ng]={cellWidth:9}});
  d.autoTable({startY:y,head:multi?[h1,h2]:[h1],body,theme:'grid',margin:{left:14,right:14},styles:{...ST,fontSize:multi&&!t.raw?7.5:9,cellPadding:1.6},headStyles:HS,columnStyles:cs,
    didDrawCell:h=>{const cx=h.cell.x+h.cell.width/2,cy=h.cell.y+h.cell.height/2;
      if(h.section=='head'&&h.row.index==(multi?1:0))cols.forEach(c=>{if(h.column.index==c.ok)sym(d,cx,cy,true);if(h.column.index==c.ng)sym(d,cx,cy,false)});
      if(h.section=='body'){const m=meta[h.row.index];if(m)cols.forEach((c,bi)=>{if(m[bi]===true&&h.column.index==c.ok)sym(d,cx,cy,true);if(m[bi]===false&&h.column.index==c.ng)sym(d,cx,cy,false)})}}});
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
  const title='SH '+(['','I','II','III'][+sh]||sh);d.setFont('helvetica','bold');d.setFontSize(22);d.text(title,105,40,{align:'center'});const tw=d.getTextWidth(title);d.setLineWidth(.8);d.line(105-tw/2,43,105+tw/2,43);d.setLineWidth(.2);
  let y=alkBlock(d,ls,54);if(y>270){d.addPage();y=20}
  d.setFont('helvetica','normal');d.setFontSize(10);d.text('Analis : '+(nm||nmOf(ls[0])||'-'),14,y);return d}
function mkPdf(ls,{title,date,sh,nm}){
  const {jsPDF}=window.jspdf,wide=ls.some(s=>s.type=='ka'),H=wide?210:297,d=new jsPDF({unit:'mm',format:'a4',orientation:wide?'l':'p'});d.setTextColor(0);d.setDrawColor(0);
  d.setFont('helvetica','bold');d.setFontSize(14);d.text(title,14,18);d.setFont('helvetica','normal');d.setFontSize(10);
  [['Tanggal',fdate(date)],['Shift',sh],['Analis',nm]].forEach((x,i)=>{d.text(x[0],14,28+i*6);d.text(': '+x[1],34,28+i*6)});
  let y=50;
  ls.forEach(s=>{const t=T[s.type];if(y>H-55){d.addPage();y=18}
    if(t.alk){y=alkBlock(d,[s],y);return}
    d.setFont('helvetica','bold');d.setFontSize(11);d.text((t.lb||t.s)+(s.test?' '+s.test:'')+(t.koh&&s.koh?'   (N KOH '+s.koh+')':''),14,y);
    y=sheetTable(d,s,y+2)+9});
  return d}
async function shareFile(name,b64,mime){
  try{const C=window.Capacitor;
    if(C?.isNativePlatform?.()){const {Filesystem,Share}=C.Plugins;await Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});const u=await Filesystem.getUri({path:name,directory:'CACHE'});await Share.share({title:name,url:u.uri,dialogTitle:'Bagikan'})}
    else{const bin=atob(b64),f=new File([new Uint8Array(bin.length).map((_,i)=>bin.charCodeAt(i))],name,{type:mime});
      if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:name});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click()}}
  }catch(e){if(e.name!='AbortError')toast('Gagal membagikan: '+e.message)}
}
go('login');
