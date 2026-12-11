firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),db=firebase.firestore();
db.settings({experimentalForceLongPolling:true,experimentalAutoDetectLongPolling:false,merge:true});
db.enablePersistence().catch(()=>{});
const $=s=>document.querySelector(s),DOM='@qcsasirangan.com',VER='1.5.0',TS=()=>firebase.firestore.FieldValue.serverTimestamp();
const IC={back:'M15 18l-6-6 6-6',chev:'M9 6l6 6-6 6',out:'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',plus:'M12 5v14M5 12h14',x:'M18 6L6 18M6 6l12 12',pdf:'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6',check:'M20 6L9 17l-5-5',lock:'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z',unlock:'M7 11V8a5 5 0 019.5-2M5 11h14v10H5z',clock:'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18',dl:'M12 3v12m0 0l-4-4m4 4l4-4M5 21h14',flask:'M9 3h6M10 3v6L5 19a2 2 0 002 2h10a2 2 0 002-2l-5-10V3',box:'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',grain:'M12 21V8M12 8c0-3 2-5 4-5 0 3-1 5-4 5zM12 8C12 5 10 3 8 3c0 3 1 5 4 5zM12 14c0-3 2-5 4-5 0 3-1 5-4 5zM12 14c0-3-2-5-4-5 0 3 1 5 4 5z',fac:'M3 21V10l6 4v-4l6 4V6h3v15z',sl:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6',hist:'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5M12 7v5l3 2',drop:'M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',wave:'M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0',pulse:'M3 12h4l3-8 4 16 3-8h4'};
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const LOGO=`<svg width="50" height="50" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M16 40V19l16 15 16-15v21" stroke-width="6"/><path d="M12 50l4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3" stroke-width="2.4" opacity=".8"/></svg>`;
const FULL='Master Manajemen Analisis Hasil';
const DIV={fg:['box','Finish Good (FG)'],rm:['grain','Raw Material (RM)'],process:['fac','Process']};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isNaN(n)?null:n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fdate=s=>s?s.split('-').reverse().join('/'):'';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const autoN=d=>new Date(d+'T00:00').getDay()==1?3:2;
let arc=null,me=null,settings={},view={name:'login'},S=null,unsub=null,timer=null,last='[]',pend=null,hist=null,cur=[],hf={t:'',s:''},pk={},fls=[],als=[],loadErr='';
const mk=(p,t)=>({p,t,u:'%',lbl:p+'b',f:[[p+'k','Botol kosong (g)'],[p+'s','Sampel (g)'],[p+'a','Akhir (g)']],c:r=>{const k=num(r[p+'k']),s=num(r[p+'s']),a=num(r[p+'a']);return s>0&&k!==null&&a!==null?(k+s-a)/s*100:null}});
const T={
ffa:{name:'Free Fatty Acid (FFA)',s:'FFA',ico:'drop',rl:'Line',n:9,multi:1,koh:1,rm:'FFA (%) = 25,6 × N KOH × Volume titrasi ÷ Berat sampel',B:[{u:'%',f:[['s','Berat sampel (g)'],['v','Volume titrasi (mL)']],c:(r,N)=>{const s=num(r.s),v=num(r.v);return N>0&&s>0&&v!==null?25.6*N*v/s:null}}]},
av:{name:'Acid Value (AV)',s:'AV',ico:'flask',rl:'Line',n:9,koh:1,rm:'Berat sampel = Labu akhir − Labu kosong\nAV = 56,1 × N KOH × Volume ÷ Berat sampel',B:[{u:'mg KOH/g',f:[['k','Labu kosong (g)'],['a','Labu akhir (g)'],['v','Volume KOH (mL)']],c:(r,N)=>{const k=num(r.k),a=num(r.a),v=num(r.v),w=a-k;return N>0&&v!==null&&w>0?56.1*N*v/w:null}}]},
fc:{name:'Kadar Lemak (Fat Content)',s:'FC',ico:'layers',rl:'Line',n:9,rm:'FC (%) = (Berat akhir − Berat awal) ÷ Berat sampel × 100',B:[{u:'%',f:[['s','Berat sampel (g)'],['a','Berat awal (g)'],['b','Berat akhir (g)']],c:r=>{const s=num(r.s),a=num(r.a),b=num(r.b);return s>0&&a!==null&&b!==null?(b-a)/s*100:null}}]},
ka:{name:'Kadar Air (Moisture Content)',s:'KA',ico:'wave',rl:'Line',n:9,flv:1,rm:'KA (%) = (Botol kosong + Sampel − Akhir) ÷ Sampel × 100\nDihitung terpisah: Adonan Mie dan Block Mie.',B:[mk('ad_','Adonan Mie'),mk('mi_','Block Mie')]},
alk:{name:'Alkali',s:'ALK',lb:'Alkali',ico:'pulse',rl:'Kolom',n:9,multi:1,dn:2,alk:1,rm:'Isi OPR/JA, lalu data tiap kolom (tangki): Kd. Lot, formula, volume, viskositas, pH, SG.\nNilai di luar standar formula ditandai merah.',B:[]}
};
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
const aStd=fm=>{let k=(fm||'').toUpperCase().replace(/\s/g,'');if(/^\d+$/.test(k))k='A'+k;return P().alk[k]};
const aBad=r=>{const q=aStd(r.fm);if(!q)return{};return{vi:bad(num(r.vi),{min:q.viMin,max:q.viMax}),ph:bad(num(r.ph),{min:q.phMin,max:q.phMax}),sg:bad(num(r.sg),{min:q.sgMin,max:q.sgMax})}};
const rg=(a,b)=>`${a||'-'}–${b||'-'}`.replace(/\./g,',');
const cfg=()=>P().limits._cfg||{};
const dec=ty=>{const v=cfg().dec?.[ty];return v===undefined||v===''||isNaN(v)?(Number(P().decimals)||3):+v};
const names=()=>{const n=cfg().names;return Array.isArray(n)&&n.length?n:['FAJ','SUG','IMB']};
const defn=sh=>names()[(+sh||1)-1]||names()[0];
const fmt=(v,ty)=>v.toFixed(dec(ty)).replace('.',',');
const bad=(v,l={})=>v!==null&&((num(l.min)!==null&&v<num(l.min))||(num(l.max)!==null&&v>num(l.max)));
const limOf=(ty,r,b)=>{if(ty=='ka'){const f=P().flavours[(r.fl||'').toUpperCase()]||{};return b.p=='ad_'?{min:f.adMin,max:f.adMax}:{min:f.miMin,max:f.miMax}}return P().limits[ty]||{}};
const access=k=>me.role==k||me.role=='spv';
const canEdit=k=>me.role==k||(me.role=='spv'&&settings[k]?.spvCanEdit===true);
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',2800)};
const typing=()=>/\b(cell|fi|ai)\b/.test(document.activeElement?.className||'');
const rowFilled=r=>Object.values(r).some(x=>String(x).trim()!=='');
const btn=(i,l,c,a,x='')=>`<button class="btn ${c}" data-a=${a} ${x}>${ic(i,18)}<span>${l}</span></button>`;
const mc=(i,t,s,a,c='')=>`<button class="mc ${c}" ${a}><span class=tile>${ic(i,22)}</span><span class=tx><b>${t}</b><small>${s}</small></span>${ic('chev',18)}</button>`;

auth.onAuthStateChanged(async u=>{
  if(!u){me=null;return go('login')}
  try{const d=await db.collection('users').doc(u.uid).get();
    if(!d.exists){toast('Akun belum diatur role-nya');return auth.signOut()}
    me={uid:u.uid,...d.data()};
    db.collection('settings').onSnapshot(q=>{q.forEach(d=>settings[d.id]=d.data());if(S&&view.name=='sheet')render()},err=>toast('Pengaturan gagal dimuat: '+(err.code||err.message)));
    go('home')}catch(e){toast('Gagal memuat akun: '+e.message);auth.signOut()}
});

const BK={sheet:'pick',pick:'analys',history:'analys',analys:'process',process:'home',soon:'home',settings:'home',psettings:'process',shiftrep:'analys'};
const hdr=(t,sub)=>`<div class=top>${view.name!='home'?`<button class=bk data-a=back>${ic('back')}</button>`:''}<div><b>${t}</b><small>${sub||''}</small></div>${view.name=='home'?`<button class=bk data-a=out>${ic('out',18)}</button>`:''}</div>`;
const row=(r,i,t,dis,ro,fv)=>`<div class=row><div class=rh><span class=no>${t.rl} ${i+1}</span>${t.flv?`<input class="cell fl" list=fdl data-i=${i} data-k=fl placeholder="Kode flavour" value="${esc(r.fl)}" ${dis}>`:''}${t.B.length==1?`<span class=res id=r${i}_0>—</span>`:''}${ro?'':`<button class=ix data-a=del data-i=${i}>${ic('x',18)}</button>`}</div>${t.flv?`<div class=fn id=fn${i}>${esc(fv[(r.fl||'').toUpperCase()]?.name||'')}</div>`:''}${t.B.map((b,bi)=>`<div class=blk>${b.t?`<div class=bh><span>${b.t}</span><span class=res id=r${i}_${bi}>—</span></div>`:''}${b.lbl?`<input class="cell lbl" data-i=${i} data-k=${b.lbl} placeholder="No. botol" value="${esc(r[b.lbl])}" ${dis}>`:''}<div class="g g${b.f.length}">${b.f.map(([k,l])=>`<label>${l}<input class=cell data-i=${i} data-k=${k} inputmode=decimal value="${esc(r[k])}" ${dis}></label>`).join('')}</div></div>`).join('')}</div>`;
const rowA=(r,i,dis,ro)=>`<div class=row><div class=rh><span class=no>Kolom ${i+1}</span><input class="cell fl" data-i=${i} data-k=lot placeholder="Kd. Lot (T02)" value="${esc(r.lot)}" ${dis}>${ro?'':`<button class=ix data-a=del data-i=${i}>${ic('x',18)}</button>`}</div><div class="g g2"><label>Formula<input class=cell style="text-transform:uppercase" list=adl data-i=${i} data-k=fm value="${esc(r.fm)}" ${dis}></label><label>Volume (L)<input class=cell inputmode=decimal data-i=${i} data-k=vol value="${esc(r.vol)}" ${dis}></label></div><div class=fn id=fn${i} style="margin:8px 0 0"></div><div class="g g3" style="margin-top:8px">${[['vi','Viskositas'],['ph','pH'],['sg','SG']].map(([k,l])=>`<label>${l}<input class=cell inputmode=decimal data-i=${i} data-k=${k} value="${esc(r[k])}" ${dis}></label>`).join('')}</div><div class=fn id=st${i} style="margin:8px 0 0"></div></div>`;
function recalcAlk(){S.rows.forEach((r,i)=>{const b=aBad(r),q=aStd(r.fm);['vi','ph','sg'].forEach(k=>{const el=document.querySelector(`[data-i="${i}"][data-k="${k}"]`);if(el)el.classList.toggle('bad',!!b[k])});const st=$('#st'+i),fn=$('#fn'+i);if(fn)fn.textContent=q?q.color:(r.fm?'Formula tidak ada di standar':'');if(st)st.textContent=q?`Std • Visk ${rg(q.viMin,q.viMax)} • pH ${rg(q.phMin,q.phMax)} • SG ${rg(q.sgMin,q.sgMax)}`:''});const a=$('#avg');if(a)a.textContent=''}
const V={
login:()=>`<div class=login><div class=logo style="width:104px;height:104px;background:#fff;overflow:hidden"><img src=logo.png width=72 height=72 alt=MAMAH></div><h1 style="letter-spacing:.2em;margin-bottom:6px">MAMAH</h1><p style="color:var(--gold);letter-spacing:.12em;text-transform:uppercase;font-size:12px;margin:0 0 4px">${FULL}</p><p style="font-size:12px">Quality Control • v${VER}</p><input id=u placeholder="Username" autocapitalize=none><input id=p type=password placeholder="Password" autocapitalize=none autocorrect=off autocomplete=off><button class=btn data-a=login><span>Masuk</span></button></div>`,
home:()=>hdr('Beranda',`${esc(me.name)} • ${me.role=='spv'?'Supervisor':DIV[me.role][1]}`)+`<div class=wrap>${Object.entries(DIV).map(([k,[i,n]])=>mc(i,n,access(k)?(k=='process'?'Process Analys & Field':'Segera hadir'):'Tidak ada akses',`data-a=div data-v=${k}`,access(k)?'':'lock')).join('')}${me.role=='spv'?mc('sl','Pengaturan','Izin edit, spesifikasi & flavour','data-a=go data-v=settings'):''}<div style="text-align:center;margin-top:26px;color:var(--mu);font-size:12px;line-height:1.7"><b style="color:var(--gold);letter-spacing:.2em">MAMAH</b><br>${FULL}<br>v${VER}</div></div>`,
soon:()=>hdr(view.type=='field'?'Process Field':(DIV[view.type]||['',''])[1])+`<div class=wrap><div class=card style="text-align:center;padding:36px 16px"><div class=logo style="width:64px;height:64px">${ic('clock',28)}</div><h3 style="margin-top:18px">Segera hadir</h3><p>Menu ini sedang disiapkan.</p></div></div>`,
process:()=>hdr('Process')+`<div class=wrap>${mc('flask','Process Analys','FFA, AV, Kadar Lemak, Kadar Air, Alkali','data-a=go data-v=analys')}${mc('sl','Pengaturan Proses','Standar FFA, Alkali, flavour & lainnya','data-a=go data-v=psettings')}${mc('fac','Process Field','Segera hadir','data-a=go data-v=soon data-t=field','soon')}</div>`,
analys:()=>hdr('Process Analys',canEdit('process')?'Bisa input & edit':'Hanya lihat')+`<div class=wrap>${Object.entries(T).map(([k,t])=>mc(t.ico,t.name,k=='alk'?'Beberapa uji per shift • cek standar formula':k=='ka'?'9 line • adonan & mie':k=='ffa'?'Beberapa uji per shift • otomatis':t.n+' line • otomatis',`data-a=go data-v=pick data-t=${k}`)).join('')}${mc('pdf','Laporan Shift','Gabungan semua analisa per shift','data-a=go data-v=shiftrep')}${mc('hist','Riwayat & Laporan','Filter, PDF, bagikan, ekspor CSV','data-a=hist')}${mc('box','Ruang Arsip','Lembar final yang diarsipkan','data-a=arsip')}</div>`,
pick:()=>{const t=T[view.type],d=pk.date||today(),sh=pk.shift||'1',nt=pk.nt||(t.dn||autoN(d));return hdr(t.name,'Pilih tanggal & shift')+`<div class=wrap><div class=note>${esc(t.rm)}</div><label>Tanggal<input id=d type=date value="${d}" data-c=pk></label><label>Shift<select id=sh data-c=pk>${[1,2,3].map(n=>`<option ${n==sh?'selected':''}>${n}</option>`).join('')}</select></label><label>Nama analis<select id=nm data-c=pk>${names().map(n=>`<option ${n==(pk.nm||defn(sh))?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
 ${t.multi?`<div class=sec>Jumlah uji ${t.lb||t.s} pada shift ini</div><div class=step><button class=sq data-a=nt data-n=-1>−</button><b>${nt} uji</b><button class=sq data-a=nt data-n=1>+</button></div><p style="color:var(--mu);font-size:12px;margin:4px 0 14px">${t.dn?'Default 2 uji per shift.':'Otomatis: Senin 3 uji, hari lain 2 uji.'} Bisa ditambah atau dikurangi.</p>${Array.from({length:nt},(_,i)=>btn('flask',(t.lb||t.s)+' '+(i+1),'alt','open','data-n='+(i+1))).join('')}`:btn('check','Buka lembar','','open')}</div>`},
sheet:()=>{if(!S)return hdr('Memuat…')+`<div class=wrap>${loadErr?'Gagal memuat ('+esc(loadErr)+'). Periksa Firestore Rules dan role akun.':'Memuat data…'}</div>`;const t=T[S.type],ro=!canEdit('process')||S.status=='final',fin=S.status=='final',dis=ro?'disabled':'',fv=P().flavours;
 return hdr((t.lb||t.s)+(S.test?' '+S.test:'')+' • Shift '+S.shift,fdate(S.date))+`<div class=wrap><div class=sw><span class="chip ${fin?'f':''}">${fin?'FINAL':'DRAFT'}</span><small style="color:var(--mu)">${esc(S.docNo)}</small></div><div class=note>${esc(t.rm)}</div>
 ${(()=>{const c=S.analis??S.createdBy??'',l=!c||names().includes(c)?names():[c,...names()];return `<label>Nama analis<select class=cell data-k=analis ${dis}>${l.map(n=>`<option ${n==c?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`})()}${t.alk?`<label>OPR/JA<input class=cell data-k=opr placeholder="mis. SH / 15.00 - 18.00" value="${esc(S.opr)}" ${dis}></label><datalist id=adl>${Object.entries(P().alk).map(([c,v])=>`<option value="${c}">${esc(v.color)}</option>`).join('')}</datalist>`:''}
 ${t.koh?`<label>Normalitas KOH<input class=cell data-k=koh inputmode=decimal value="${esc(S.koh)}" ${dis}></label>`:''}
 ${t.flv?`<datalist id=fdl>${Object.entries(fv).map(([c,v])=>`<option value="${esc(c)}">${esc(v.name)}</option>`).join('')}</datalist>`:''}
 ${S.rows.map((r,i)=>t.alk?rowA(r,i,dis,ro):row(r,i,t,dis,ro,fv)).join('')}
 <div class=btns>${ro?'':btn('plus','Tambah '+t.rl.toLowerCase(),'alt','add')}${btn('pdf','PDF & Bagikan','gold','pdfS')}</div>
 ${canEdit('process')?(fin?btn('unlock','Buka kunci','alt','reopen')+btn('box','Pindahkan ke Arsip','alt','arcS'):btn('check','Finalkan lembar','','final')):''}${btn('clock','Jejak perubahan','alt','audit')}<div id=aud></div></div>`},
history:()=>{const ar=!!view.arsip,src=ar?arc:hist,l=cur=(src||[]).filter(s=>!!s.archived==ar&&(!hf.t||s.type==hf.t)&&(!hf.s||s.shift==hf.s)&&(!hf.d||s.date==hf.d));
 return hdr(ar?'Ruang Arsip':'Riwayat',src?l.length+' lembar':'Memuat…')+`<div class=wrap><div class="g g3"><select data-c=flt data-f=t><option value="">Semua jenis</option>${Object.entries(T).map(([k,t])=>`<option value=${k} ${hf.t==k?'selected':''}>${t.s}</option>`).join('')}</select><select data-c=flt data-f=s><option value="">Semua shift</option>${[1,2,3].map(n=>`<option ${hf.s==n?'selected':''}>${n}</option>`).join('')}</select><input type=date data-c=flt data-f=d value="${hf.d||''}"></div>${ar?'':btn('dl','Ekspor CSV','alt','csv')}<div style="height:12px"></div>
 ${l.map((s,i)=>`<div class=card><div class=sw style="margin:0"><b style="font-family:Georgia,serif">${T[s.type].lb||T[s.type].s}${s.test?' '+s.test:''} • ${fdate(s.date)} • Shift ${s.shift}</b><span class="chip ${s.status=='final'?'f':''}">${s.status=='final'?'FINAL':'DRAFT'}</span></div><p>${esc(nmOf(s))} • ${s.rows.filter(rowFilled).length} baris terisi</p><div class=btns>${btn('check','Buka','alt','openH','data-i='+i)}${btn('pdf','PDF','gold','pdfH','data-i='+i)}${canEdit('process')&&(ar||s.status=='final')?btn(ar?'unlock':'box',ar?'Kembalikan':'Arsipkan','alt','arc','data-i='+i):''}</div></div>`).join('')}</div>`},
shiftrep:()=>hdr('Laporan Shift','Gabungan semua analisa')+`<div class=wrap><div class=note>Menggabungkan semua lembar pada tanggal dan shift terpilih menjadi satu PDF: parameter, hasil, dan keterangan sesuai / tidak sesuai standar.</div><label>Tanggal<input id=sd type=date value="${today()}"></label><label>Shift<select id=ssh>${[1,2,3].map(n=>`<option>${n}</option>`).join('')}</select></label><label>Nama analis<select id=snm>${names().map(n=>`<option>${esc(n)}</option>`).join('')}</select></label>${btn('pdf','Buat PDF & Bagikan','gold','shiftPdf')}${btn('pdf','PDF Alkali (format lembar)','alt','alkShift')}</div>`,
settings:()=>hdr('Pengaturan','Khusus Supervisor')+`<div class=wrap><div class=card><h3>Izin edit Supervisor</h3>${Object.entries(DIV).map(([k,[i,n]])=>`<div class=sw><span>${n}</span><input class=tg type=checkbox data-c=tog data-d=${k} ${settings[k]?.spvCanEdit?'checked':''}></div>`).join('')}<p>Aktif = SPV boleh edit. Nonaktif = hanya lihat.</p></div>
 </div>`,
psettings:()=>{const p=P(),L=p.limits;return hdr('Pengaturan Proses','Standar & parameter analisa')+`<div class=wrap><div class=card><h3>Parameter Analisa</h3><div class=sec>Angka di belakang koma (per parameter)</div><div class="g g2">${['ffa','av','fc','ka'].map(k=>`<label>${T[k].s}<select id=dc_${k}>${[0,1,2,3,4,5].map(n=>`<option ${n==dec(k)?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div><div class=sec>Nama analis (pilihan di laporan)</div><div class="g g3">${[0,1,2].map(i=>`<input id=an${i} style="text-transform:uppercase" placeholder="Kode" value="${esc(names()[i]||'')}">`).join('')}</div><div style="height:12px"></div><label>Normalitas KOH default<input id=koh inputmode=decimal value="${esc(p.koh||'')}"></label>
 <div class=sec>Standar (di luar standar ditandai)</div>${['ffa','av','fc'].map(k=>`<label>${T[k].name}</label><div class="g g2"><input id=lm_${k} inputmode=decimal placeholder="Min" value="${esc(L[k]?.min)}"><input id=lx_${k} inputmode=decimal placeholder="Maks" value="${esc(L[k]?.max)}"></div><div style="height:10px"></div>`).join('')}</div>
 <div class=card><h3>Flavour Kadar Air</h3><p>Kode, nama lengkap, dan standar kadar air tiap flavour.</p>${fls.map((f,i)=>`<div class=fr><div class=g style="grid-template-columns:1fr 2fr 38px"><input class=fi style="text-transform:uppercase" data-i=${i} data-k=code placeholder="Kode" value="${esc(f.code)}"><input class=fi data-i=${i} data-k=name placeholder="Nama lengkap" value="${esc(f.name)}"><button class=ix data-a=fdel data-i=${i}>${ic('x',18)}</button></div><label>Standar Adonan Mie (%)</label><div class="g g2"><input class=fi inputmode=decimal data-i=${i} data-k=adMin placeholder="Min" value="${esc(f.adMin)}"><input class=fi inputmode=decimal data-i=${i} data-k=adMax placeholder="Maks" value="${esc(f.adMax)}"></div><label style="margin-top:8px">Standar Block Mie (%)</label><div class="g g2"><input class=fi inputmode=decimal data-i=${i} data-k=miMin placeholder="Min" value="${esc(f.miMin)}"><input class=fi inputmode=decimal data-i=${i} data-k=miMax placeholder="Maks" value="${esc(f.miMax)}"></div></div>`).join('')}${btn('plus','Tambah flavour','alt','fadd')}</div>
 <div class=card><h3>Standar Formula Alkali</h3><p>Warna, pH, SG, dan viskositas (cps) per formula. Nilai awal dari tabel standar larutan alkali.</p><input id=aq placeholder="Cari formula (mis. A494)">${als.map((f,i)=>`<details class=fr data-q="${esc((f.code||'')+' '+(f.color||''))}" ${f.code?'':'open'}><summary>${esc(f.code||'Formula baru')} • ${esc(f.color)}</summary><div class=g style="grid-template-columns:1fr 2fr 38px;margin-top:10px"><input class=ai style="text-transform:uppercase" data-i=${i} data-k=code placeholder="Kode" value="${esc(f.code)}"><input class=ai data-i=${i} data-k=color placeholder="Warna" value="${esc(f.color)}"><button class=ix data-a=adel data-i=${i}>${ic('x',18)}</button></div>${[['pH','ph'],['Specific Gravity','sg'],['Viskositas (cps)','vi']].map(([l,k])=>`<label style="margin-top:8px">${l}</label><div class="g g2"><input class=ai inputmode=decimal data-i=${i} data-k=${k}Min placeholder="Min" value="${esc(f[k+'Min'])}"><input class=ai inputmode=decimal data-i=${i} data-k=${k}Max placeholder="Maks" value="${esc(f[k+'Max'])}"></div>`).join('')}</details>`).join('')}${btn('plus','Tambah formula','alt','aadd')}${btn('hist','Kembalikan ke standar awal','alt','areset')}</div>
 ${btn('check','Simpan pengaturan','','saveSet')}</div>`}
};
function go(n,t){view={name:n,type:t};if(n=='psettings')fls=Object.entries(P().flavours).map(([code,v])=>({code,...v}));if(n=='psettings')als=Object.entries(P().alk).map(([code,v])=>({code,...v}));if(n!='sheet'&&unsub){unsub();unsub=null;S=null}render();scrollTo(0,0)}
function render(){try{$('#app').innerHTML=(V[view.name]||V.login)();if(view.name=='sheet'&&S)recalc()}catch(e){$('#app').innerHTML='<div class=wrap><div class=card><h3>Terjadi kesalahan</h3><p>'+esc(e.message)+'</p></div></div>'}}
function recalc(){const t=T[S.type];if(t.alk)return recalcAlk();S.rows.forEach((r,i)=>t.B.forEach((b,bi)=>{const v=b.c(r,num(S.koh)),el=$(`#r${i}_${bi}`);if(!el)return;el.textContent=v===null?'—':fmt(v,S.type);el.className='res'+(bad(v,limOf(S.type,r,b))?' bad':'')}))}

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
function diff(){const [o=[],k0='',p0='',a0='']=JSON.parse(last||'[]'),c=[];if((S.analis||'')!==a0)c.push(`Analis: ${a0||'-'}→${S.analis||'-'}`);if((S.koh||'')!==k0)c.push(`KOH: ${k0||'-'}→${S.koh||'-'}`);if((S.opr||'')!==p0)c.push(`OPR/JA: ${p0||'-'}→${S.opr||'-'}`);S.rows.forEach((r,i)=>{new Set([...Object.keys(r),...Object.keys(o[i]||{})]).forEach(k=>{if((o[i]?.[k]??'')!==(r[k]??''))c.push(`${T[S.type].rl} ${i+1} ${k}: ${o[i]?.[k]||'-'}→${r[k]||'-'}`)})});if(o.length!=S.rows.length)c.push(`jumlah baris ${o.length}→${S.rows.length}`);return c}
function save(act){
  if(!S||!canEdit('process'))return;
  const c=diff();if(!c.length&&act=='Ubah data')return;
  if(!S.createdBy)S.createdBy=me.name;
  const ref=db.collection('process_sheets').doc(S.id);
  ref.set({...S,updatedBy:me.name,updatedUid:me.uid,updatedAt:TS()}).catch(e=>toast(e.message));
  ref.collection('audit').add({by:me.name,at:TS(),action:act,detail:c.slice(0,25).join('; ')}).catch(()=>{});
  last=stamp();
}
document.addEventListener('input',e=>{const el=e.target;
  if(el.id=='aq'){const q=el.value.toLowerCase();document.querySelectorAll('details[data-q]').forEach(x=>x.style.display=x.dataset.q.toLowerCase().includes(q)?'':'none');return}
  if(el.classList.contains('fi')){fls[el.dataset.i][el.dataset.k]=el.value;return}
  if(el.classList.contains('ai')){als[el.dataset.i][el.dataset.k]=el.value;return}
  if(!el.classList.contains('cell')||!S)return;const k=el.dataset.k;let v=el.value;
  if(k=='koh')S.koh=v;else if(k=='opr')S.opr=v;else if(k=='analis')S.analis=v;else{if(k=='fl'){v=v.toUpperCase();const n=$('#fn'+el.dataset.i);if(n)n.textContent=P().flavours[v]?.name||''}if(k=='fm'||k=='lot')v=v.toUpperCase();S.rows[el.dataset.i][k]=v}
  recalc();clearTimeout(timer);timer=setTimeout(()=>save('Ubah data'),800)});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(!b)return;const d=b.dataset;
  if(d.c=='flt'){hf[d.f]=b.value;render()}
  if(d.c=='pk'){pk.date=$('#d').value;pk.shift=$('#sh').value;pk.nm=b.id=='sh'?null:$('#nm').value;if(b.id=='d')pk.nt=null;render()}
  if(d.c=='tog')db.collection('settings').doc(d.d).set({spvCanEdit:b.checked},{merge:true}).then(()=>toast('Tersimpan')).catch(e=>toast(e.message))});

const A={
login:async()=>{const u=$('#u').value.trim().toLowerCase(),p=$('#p').value.trim();try{await auth.signInWithEmailAndPassword(u.includes('@')?u:u+DOM,p)}catch(e){toast('Login gagal ('+(e.code||e.message)+')')}},
out:()=>auth.signOut(),
go:d=>{if(d.v=='pick')pk={};go(d.v,d.t)},
soonA:()=>toast('Menu Alkali segera hadir — menunggu rumus'),
div:d=>access(d.v)?go(d.v=='process'?'process':'soon',d.v):toast('Akun ini tidak punya akses ke divisi tersebut'),
back:()=>go(view.name=='soon'&&view.type=='field'?'process':BK[view.name],view.type),
nt:d=>{pk.date=$('#d').value;pk.shift=$('#sh').value;pk.nm=$('#nm').value;pk.nt=Math.max(1,Math.min(8,(pk.nt||(T[view.type].dn||autoN(pk.date)))+ +d.n));render()},
open:d=>{pk.date=$('#d').value;pk.shift=$('#sh').value;pk.nm=$('#nm')?.value||pk.nm;openSheet(view.type,pk.date,pk.shift,d.n)},
add:()=>{S.rows.push({});save('Tambah baris');render()},
del:d=>{if(S.rows.length<2)return toast('Minimal 1 baris');if(rowFilled(S.rows[d.i])&&!confirm('Hapus '+T[S.type].rl+' '+(+d.i+1)+'? Nomor berikutnya akan bergeser.'))return;S.rows.splice(d.i,1);save('Hapus baris');render()},
final:()=>{if(!confirm('Finalkan lembar ini? Data akan dikunci.'))return;S.status='final';S.finalBy=me.name;save('Finalisasi');render()},
reopen:()=>{if(!confirm('Buka kunci lembar ini? Aksi dicatat.'))return;S.status='draft';save('Buka kunci');render()},
audit:async()=>{try{const q=await db.collection('process_sheets').doc(S.id).collection('audit').orderBy('at','desc').limit(30).get();$('#aud').innerHTML=q.docs.map(d=>{const x=d.data();return `<div class=au><b>${esc(x.action)}</b> • ${esc(x.by)} • ${x.at?.toDate?x.at.toDate().toLocaleString('id-ID'):'…'}<br><small>${esc(x.detail)}</small></div>`}).join('')||'Belum ada catatan'}catch(e){toast(e.message)}},
pdfS:()=>shareFile(S.docNo+'.pdf',pdf(S).output('datauristring').split(',')[1],'application/pdf'),
arsip:()=>{arc=null;go('history');view.arsip=1;render();db.collection('process_sheets').where('archived','==',true).get().then(q=>{arc=q.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.date.localeCompare(a.date));render()}).catch(e=>toast(e.message))},
arc:d=>{const s=cur[d.i],on=!s.archived;if(on&&s.status!='final')return toast('Hanya lembar FINAL yang bisa diarsipkan');const ref=db.collection('process_sheets').doc(s.id);ref.update({archived:on,archivedBy:me.name}).then(()=>{s.archived=on;toast(on?'Dipindahkan ke Ruang Arsip':'Dikembalikan ke Riwayat');render()}).catch(e=>toast(e.message));ref.collection('audit').add({by:me.name,at:TS(),action:on?'Arsipkan':'Kembalikan dari arsip',detail:''}).catch(()=>{})},
arcS:()=>{if(S.status!='final')return toast('Hanya lembar FINAL yang bisa diarsipkan');S.archived=true;save('Arsipkan');toast('Dipindahkan ke Ruang Arsip');go('analys')},
areset:()=>{if(confirm('Kembalikan semua standar alkali ke nilai awal?')){als=Object.entries(DA).map(([code,v])=>({code,...v}));render()}},
alkShift:async()=>{const date=$('#sd').value,sh=$('#ssh').value;if(!date)return toast('Pilih tanggal');try{const q=await db.collection('process_sheets').where('date','==',date).get();const ls=q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.type=='alk'&&x.shift==sh&&x.rows.some(rowFilled)).sort((a,b)=>(a.test||0)-(b.test||0));if(!ls.length)return toast('Tidak ada lembar Alkali terisi pada tanggal & shift ini');shareFile(`Alkali-Shift${sh}-${date}.pdf`,alkPaper(ls,date,sh,'',$('#snm').value).output('datauristring').split(',')[1],'application/pdf')}catch(e){toast(e.message)}},
shiftPdf:async()=>{const date=$('#sd').value,sh=$('#ssh').value,nm=$('#snm').value.trim();if(!date)return toast('Pilih tanggal');try{const q=await db.collection('process_sheets').where('date','==',date).get(),od=['ffa','av','fc','ka','alk'];const ls=q.docs.map(d=>({...d.data(),id:d.id})).filter(x=>x.shift==sh&&x.rows.some(rowFilled)).sort((a,b)=>od.indexOf(a.type)-od.indexOf(b.type)||(a.test||0)-(b.test||0));if(!ls.length)return toast('Tidak ada lembar terisi pada tanggal & shift ini');shareFile(`Laporan-Shift${sh}-${date}.pdf`,mkShiftPdf(ls,date,sh,nm||nmOf(ls[0])).output('datauristring').split(',')[1],'application/pdf')}catch(e){toast(e.message)}},
hist:()=>{hist=null;go('history');db.collection('process_sheets').orderBy('date','desc').limit(300).get().then(q=>{hist=q.docs.map(d=>({...d.data(),id:d.id}));render()}).catch(e=>toast(e.message))},
openH:d=>{const s=cur[d.i];openSheet(s.type,s.date,s.shift,s.test)},
pdfH:d=>{const s=cur[d.i];shareFile(s.docNo+'.pdf',pdf(s).output('datauristring').split(',')[1],'application/pdf')},
csv:()=>{const R=[['Dokumen','Tanggal','Shift','Uji','Jenis','Baris','Flavour','Bagian','Botol','Input1','Input2','Input3','Hasil','Satuan','Status','Analis']];
  cur.forEach(s=>{const t=T[s.type];s.rows.forEach((r,i)=>{if(!rowFilled(r))return;if(t.alk){R.push([s.docNo,s.date,s.shift,s.test||'',t.s,i+1,r.fm||'','OPR/JA: '+(s.opr||''),r.lot||'',r.vi||'',r.ph||'',r.sg||'',r.vol||'','Hasil=Volume(L)',s.status,s.createdBy||'']);return}t.B.forEach(b=>{const v=b.c(r,num(s.koh));R.push([s.docNo,s.date,s.shift,s.test||'',t.s,i+1,r.fl||'',b.t||'',b.lbl?r[b.lbl]||'':'',...b.f.map(([k])=>r[k]||''),v===null?'':fmt(v,s.type),b.u,s.status,s.createdBy||''])})})});
  shareFile('QC-Riwayat.csv',btoa(unescape(encodeURIComponent('\ufeff'+R.map(r=>r.join(';')).join('\n')))),'text/csv')},
fadd:()=>{fls.push({});render()},
aadd:()=>{als.push({});render()},adel:d=>{als.splice(d.i,1);render()},
fdel:d=>{fls.splice(d.i,1);render()},
saveSet:()=>{const limits={};['ffa','av','fc'].forEach(k=>limits[k]={min:$('#lm_'+k).value,max:$('#lx_'+k).value});
  const nms=[0,1,2].map(i=>($('#an'+i).value||'').trim().toUpperCase()).filter(Boolean);limits._cfg={dec:Object.fromEntries(['ffa','av','fc','ka'].map(k=>[k,+$('#dc_'+k).value])),names:nms.length?nms:['FAJ','SUG','IMB']};
  const alk={};als.forEach(f=>{const c=(f.code||'').toUpperCase().replace(/[^A-Z0-9_-]/g,'');if(c)alk[c]={color:f.color||'',phMin:f.phMin||'',phMax:f.phMax||'',sgMin:f.sgMin||'',sgMax:f.sgMax||'',viMin:f.viMin||'',viMax:f.viMax||''}});const flavours={};fls.forEach(f=>{const c=(f.code||'').toUpperCase().replace(/[^A-Z0-9_-]/g,'');if(c)flavours[c]={name:f.name||'',adMin:f.adMin||'',adMax:f.adMax||'',miMin:f.miMin||'',miMax:f.miMax||''}});
  db.collection('settings').doc('process').set({koh:$('#koh').value,limits,flavours,alk},{mergeFields:['koh','limits','flavours','alk']}).then(()=>toast('Pengaturan tersimpan')).catch(e=>toast(e.message))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset)});

const nmOf=s=>s.analis||s.createdBy||'';
function paramRows(s){const t=T[s.type],o=[];
 if(t.alk){s.rows.forEach((r,i)=>{if(!rowFilled(r))return;const b=aBad(r),h=`${r.lot||'Kolom '+(i+1)} (${r.fm||'-'})`;[['vi','Viskositas','cps'],['ph','pH',''],['sg','SG','']].forEach(([k,l,u])=>{if(String(r[k]||'').trim()==='')return;o.push({p:h+' • '+l,v:(r[k]+' '+u).trim(),ok:aStd(r.fm)?!b[k]:null})})});return o}
 s.rows.forEach((r,i)=>{if(!rowFilled(r))return;t.B.forEach(b=>{const v=b.c(r,num(s.koh));if(v===null)return;const l=limOf(s.type,r,b),has=num(l.min)!==null||num(l.max)!==null;o.push({p:`${t.rl} ${i+1}${r.fl?' ('+r.fl+')':''}${b.t?' • '+b.t:''}`,v:fmt(v,s.type)+' '+b.u,ok:has?!bad(v,l):null})})});return o}
const ST={fontSize:9,textColor:0,lineColor:0,lineWidth:.2,halign:'center'},HS={fillColor:255,textColor:0,fontStyle:'bold'};
function mkShiftPdf(ls,date,sh,nm){
  const {jsPDF}=window.jspdf,d=new jsPDF({unit:'mm',format:'a4'});d.setTextColor(0);d.setDrawColor(0);
  d.setFont('helvetica','bold');d.setFontSize(14);d.text('LAPORAN HASIL ANALISA',14,18);d.setFont('helvetica','normal');d.setFontSize(10);
  [['Tanggal',fdate(date)],['Shift',sh],['Analis',nm]].forEach((x,i)=>{d.text(x[0],14,28+i*6);d.text(': '+x[1],34,28+i*6)});
  let y=50;
  ls.forEach(s=>{const t=T[s.type],rs=paramRows(s);if(!rs.length)return;if(y>245){d.addPage();y=18}
    d.setFont('helvetica','bold');d.setFontSize(11);d.text((t.lb||t.s)+(s.test?' '+s.test:'')+(t.alk&&s.opr?'   (OPR/JA: '+s.opr+')':''),14,y);
    d.autoTable({startY:y+2,head:[['Parameter','Hasil','Sesuai','Tidak Sesuai']],body:rs.map(r=>[r.p,r.v,'','']),theme:'grid',styles:{...ST,cellPadding:1.6},headStyles:HS,columnStyles:{0:{halign:'left'},1:{fontStyle:'bold',cellWidth:38},2:{cellWidth:24},3:{cellWidth:28}},
      didDrawCell:h=>{if(h.section!='body')return;const r=rs[h.row.index];if((h.column.index==2&&r.ok===true)||(h.column.index==3&&r.ok===false)){const x=h.cell.x+h.cell.width/2,yy=h.cell.y+h.cell.height/2;d.setLineWidth(.5);d.line(x-2,yy,x-.6,yy+1.7);d.line(x-.6,yy+1.7,x+2.4,yy-2);d.setLineWidth(.2)}}});
    y=d.lastAutoTable.finalY+9});
  return d}
function alkPaper(ls,date,sh,no,nm){
  const {jsPDF}=window.jspdf,d=new jsPDF({unit:'mm',format:'a4'});d.setTextColor(0);d.setDrawColor(0);d.setLineWidth(.2);d.setFont('helvetica','normal');d.setFontSize(10);
  d.text('No.   :',138,14);d.line(152,15,196,15);d.setFontSize(8);d.text(String(no||''),153,13.5);d.setFontSize(10);d.text('Date :',138,22);d.line(152,23,196,23);d.text(fdate(date),153,21.5);
  const title='SH '+(['','I','II','III'][+sh]||sh);d.setFont('helvetica','bold');d.setFontSize(22);d.text(title,105,40,{align:'center'});const tw=d.getTextWidth(title);d.setLineWidth(.8);d.line(105-tw/2,43,105+tw/2,43);d.setLineWidth(.2);
  let y=54,star=false;
  ls.forEach(s=>{const cols=s.rows.filter(rowFilled);if(!cols.length)return;if(y>215){d.addPage();y=20}
    d.setFontSize(12);d.roundedRect(14,y,96,10,4,4);d.text('OPR/JA : '+(s.opr||''),18,y+6.8);
    const bm=cols.map(aBad);bm.forEach(b=>{if(b.vi||b.ph||b.sg)star=true});const f=(k,ci)=>(cols[ci][k]||'')+(bm[ci][k]?' *':'');
    const rowsT=[['Kd. Lot',...cols.map(r=>r.lot||'')],['',...cols.map(r=>r.fm||'')],['',...cols.map(r=>r.vol||'')],['VISC =',...cols.map((r,i)=>f('vi',i))],['PH   =',...cols.map((r,i)=>f('ph',i))],['SG   =',...cols.map((r,i)=>f('sg',i))]];
    d.autoTable({startY:y+14,body:rowsT,theme:'grid',tableWidth:'wrap',margin:{left:14,right:14},styles:{fontSize:cols.length>9?8:10,textColor:0,lineColor:0,lineWidth:.2,halign:'center',cellPadding:2},columnStyles:Object.fromEntries([[0,{halign:'left',cellWidth:22,fontStyle:'bold'}],...cols.map((_,i)=>[i+1,{cellWidth:Math.min(20,Math.floor(160/cols.length))}])]),
      didParseCell:h=>{if(h.section=='body'&&h.column.index>0&&h.row.index>=3)h.cell.styles.fontStyle='bold'}});
    y=d.lastAutoTable.finalY+14});
  if(y>270){d.addPage();y=20}
  d.setFont('helvetica','normal');if(star){d.setFontSize(9);d.text('* di luar standar',14,y-7)}d.setFontSize(10);d.text('Analis : '+(nm||nmOf(ls[0])||'-'),14,y);
  return d}
function pdf(s){
  const t=T[s.type];if(t.alk)return alkPaper([s],s.date,s.shift,s.docNo);
  const {jsPDF}=window.jspdf,ka=s.type=='ka',d=new jsPDF({unit:'mm',format:'a4',orientation:ka?'l':'p'});d.setTextColor(0);d.setDrawColor(0);
  d.setFont('helvetica','bold');d.setFontSize(14);d.text('LAPORAN ANALISA '+t.name.toUpperCase(),14,18);d.setFont('helvetica','normal');d.setFontSize(10);
  const info=[['No. Dokumen',s.docNo],['Tanggal',fdate(s.date)],['Shift',s.shift],...(s.test?[['Uji ke',(t.lb||t.s)+' '+s.test]]:[]),['Analis',nmOf(s)||'-'],...(t.koh?[['Normalitas KOH',s.koh||'-']]:[])];
  info.forEach((x,i)=>{d.text(x[0],14,28+i*6);d.text(': '+String(x[1]),48,28+i*6)});
  const sy=28+info.length*6+2,rows=s.rows.map((r,i)=>({r,i})).filter(x=>rowFilled(x.r));let star=false;
  const mark=(v,l)=>{if(v===null)return '-';const b=bad(v,l);if(b)star=true;return fmt(v,s.type)+(b?' *':'')};
  if(ka){const [a,b]=t.B,bl=['No. Botol','Botol Kosong (g)','Sampel (g)','Botol Akhir (g)','KA (%)'];
    d.autoTable({startY:sy,head:[[{content:'Line',rowSpan:2},{content:'Flavour',rowSpan:2},{content:'ADONAN MIE',colSpan:5},{content:'BLOCK MIE',colSpan:5}],[...bl,...bl]],
      body:rows.map(({r,i})=>[i+1,r.fl||'',r.ad_b||'',r.ad_k||'',r.ad_s||'',r.ad_a||'',mark(a.c(r),limOf('ka',r,a)),r.mi_b||'',r.mi_k||'',r.mi_s||'',r.mi_a||'',mark(b.c(r),limOf('ka',r,b))]),
      theme:'grid',styles:{...ST,fontSize:8,valign:'middle'},headStyles:HS,didParseCell:h=>{if(h.section=='body'&&(h.column.index==6||h.column.index==11))h.cell.styles.fontStyle='bold'}})}
  else{const b=t.B[0];d.autoTable({startY:sy,head:[[t.rl,...b.f.map(f=>f[1]),`Hasil (${b.u})`]],body:rows.map(({r,i})=>[i+1,...b.f.map(([k])=>r[k]||''),mark(b.c(r,num(s.koh)),limOf(s.type,r,b))]),theme:'grid',styles:ST,headStyles:HS,
      didParseCell:h=>{if(h.section=='body'&&h.column.index==b.f.length+1)h.cell.styles.fontStyle='bold'}})}
  if(star){d.setFontSize(8);d.text('* di luar standar',14,d.lastAutoTable.finalY+6)}
  return d}
async function shareFile(name,b64,mime){
  try{const C=window.Capacitor;
    if(C?.isNativePlatform?.()){const {Filesystem,Share}=C.Plugins;await Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});const u=await Filesystem.getUri({path:name,directory:'CACHE'});await Share.share({title:name,url:u.uri,dialogTitle:'Bagikan'})}
    else{const bin=atob(b64),f=new File([new Uint8Array(bin.length).map((_,i)=>bin.charCodeAt(i))],name,{type:mime});
      if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:name});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click()}}
  }catch(e){if(e.name!='AbortError')toast('Gagal membagikan: '+e.message)}
}
go('login');
