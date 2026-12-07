firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),db=firebase.firestore();
db.enablePersistence({synchronizeTabs:true}).catch(()=>{});
const $=s=>document.querySelector(s),DOM='@qcsasirangan.com',TS=()=>firebase.firestore.FieldValue.serverTimestamp();
const DIV={fg:['📦','Finish Good (FG)'],rm:['🌾','Raw Material (RM)'],process:['⚗️','Process']};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isNaN(n)?null:n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fdate=s=>s?s.split('-').reverse().join('/'):'';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
let me=null,settings={},view={name:'login'},S=null,unsub=null,timer=null,last='[]',pend=null,hist=null,cur=[],hf={t:'',s:''};
const T={
ffa:{name:'Free Fatty Acid (FFA)',s:'FFA',u:'%',n:9,koh:1,f:[['s','Berat sampel (g)'],['v','Volume titrasi (mL)']],rm:'FFA (%) = 25,6 × N KOH × Volume titrasi ÷ Berat sampel',c:(r,N)=>{const s=num(r.s),v=num(r.v);return N>0&&s>0&&v!==null?25.6*N*v/s:null}},
av:{name:'Acid Value (AV)',s:'AV',u:'mg KOH/g',n:10,koh:1,f:[['k','Labu kosong (g)'],['a','Labu akhir (g)'],['v','Volume KOH (mL)']],rm:'Berat sampel = Labu akhir − Labu kosong\nAV = 56,1 × N KOH × Volume ÷ Berat sampel',c:(r,N)=>{const k=num(r.k),a=num(r.a),v=num(r.v),w=a-k;return N>0&&v!==null&&w>0?56.1*N*v/w:null}},
fc:{name:'Kadar Lemak (FC)',s:'FC',u:'%',n:10,f:[['s','Berat sampel (g)'],['a','Berat awal (g)'],['b','Berat akhir (g)']],rm:'FC (%) = (Berat akhir − Berat awal) ÷ Berat sampel × 100',c:r=>{const s=num(r.s),a=num(r.a),b=num(r.b);return s>0&&a!==null&&b!==null?(b-a)/s*100:null}},
ka:{name:'Kadar Air',s:'KA',u:'%',n:7,lbl:'No. botol',f:[['k','Botol kosong (g)'],['s','Berat sampel (g)'],['a','Berat akhir (g)']],rm:'KA (%) = (Botol kosong + Sampel − Akhir) ÷ Sampel × 100',c:r=>{const k=num(r.k),s=num(r.s),a=num(r.a);return s>0&&k!==null&&a!==null?(k+s-a)/s*100:null}}
};
const P=()=>Object.assign({decimals:3,limits:{}},settings.process);
const fmt=v=>v.toFixed(Number(P().decimals)||3).replace('.',',');
const bad=(v,l={})=>v!==null&&((num(l.min)!==null&&v<num(l.min))||(num(l.max)!==null&&v>num(l.max)));
const access=k=>me.role==k||me.role=='spv';
const canEdit=k=>me.role==k||(me.role=='spv'&&settings[k]?.spvCanEdit===true);
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',2800)};
const typing=()=>document.activeElement?.classList?.contains('cell');
const res=r=>T[S.type].c(r,num(S.koh));
const rowFilled=r=>Object.values(r).some(x=>String(x).trim()!=='');

// ---------- auth ----------
auth.onAuthStateChanged(async u=>{
  if(!u){me=null;return go('login')}
  try{const d=await db.collection('users').doc(u.uid).get();
    if(!d.exists){toast('Akun belum diatur role-nya');return auth.signOut()}
    me={uid:u.uid,...d.data()};
    db.collection('settings').onSnapshot(q=>{q.forEach(d=>settings[d.id]=d.data());if(S&&view.name=='sheet')recalc()});
    go('home')}catch(e){toast('Gagal memuat akun: '+e.message);auth.signOut()}
});

// ---------- views ----------
const BK={sheet:'pick',pick:'analys',history:'analys',analys:'process',process:'home',soon:'home',settings:'home'};
const top=(t,sub)=>`<div class=top>${view.name!='home'?'<button class=bk data-a=back>←</button>':''}<div><b>${t}</b><small>${sub||''}</small></div>${view.name=='home'?'<button class=out data-a=out>⎋</button>':''}</div>`;
const V={
login:()=>`<div class=login><div class=logo>🧵</div><h1>QC Sasirangan</h1><p style="color:var(--mu)">Quality Control Management System</p><input id=u placeholder="Username" autocapitalize=none><input id=p type=password placeholder="Password"><button class=btn data-a=login>Masuk</button></div>`,
home:()=>top('Beranda',`${esc(me.name)} • ${me.role=='spv'?'Supervisor':DIV[me.role][1]}`)+`<div class=wrap>${Object.entries(DIV).map(([k,[i,n]])=>`<button class="card ${access(k)?'':'lock'}" data-a=div data-v=${k}><h3>${i} ${n}</h3><p>${access(k)?(k=='process'?'Process Analys & Field':'Segera hadir'):'🔒 Tidak ada akses'}</p></button>`).join('')}${me.role=='spv'?'<button class=card data-a=go data-v=settings><h3>⚙️ Pengaturan</h3><p>Izin edit SPV & batas spesifikasi</p></button>':''}</div>`,
soon:()=>top(view.type=='field'?'Process Field':(DIV[view.type]||[,''])[1])+`<div class=wrap><div class=card style="text-align:center"><h1>🚧</h1><h3>Segera hadir</h3><p>Menu ini sedang disiapkan.</p></div></div>`,
process:()=>top('Process')+`<div class=wrap><button class=card data-a=go data-v=analys><h3>🧪 Process Analys</h3><p>FFA, AV, Kadar Lemak, Kadar Air</p></button><button class="card soon" data-a=go data-v=soon data-t=field><h3>🏭 Process Field</h3><p>Segera hadir</p></button></div>`,
analys:()=>top('Process Analys',canEdit('process')?'Bisa input & edit':'Hanya lihat')+`<div class=wrap>${Object.entries(T).map(([k,t])=>`<button class=card data-a=go data-v=pick data-t=${k}><h3>${t.name}</h3><p>${t.n} baris awal • hasil otomatis</p></button>`).join('')}<button class="card" data-a=hist><h3>📚 Riwayat & Laporan</h3><p>Filter, PDF, bagikan WA/email, ekspor CSV</p></button></div>`,
pick:()=>{const t=T[view.type];return top(t.name,'Pilih tanggal & shift')+`<div class=wrap><div class=note>${esc(t.rm)}</div><label>Tanggal<input id=d type=date value="${today()}"></label><label>Shift<select id=sh><option>1</option><option>2</option><option>3</option></select></label><button class=btn data-a=open>Buka Lembar</button></div>`},
sheet:()=>{if(!S)return top('Memuat…')+'<div class=wrap>Memuat data…</div>';const t=T[S.type],ro=!canEdit('process')||S.status=='final',fin=S.status=='final';
 return top(t.s+' • Shift '+S.shift,fdate(S.date))+`<div class=wrap><div class=sw><span class="chip ${fin?'f':''}">${fin?'FINAL':'DRAFT'}</span><small>${esc(S.docNo)}</small></div><div class=note style="margin-top:10px">${esc(t.rm)}</div>
 ${t.koh?`<label>Normalitas KOH<input class=cell data-k=koh inputmode=decimal value="${esc(S.koh)}" ${ro?'disabled':''}></label>`:''}
 ${S.rows.map((r,i)=>`<div class=row><div class=rh><b>${i+1}</b>${t.lbl?`<input class="cell lbl" data-i=${i} data-k=lbl placeholder="${t.lbl}" value="${esc(r.lbl)}" ${ro?'disabled':''}>`:''}<span class=res id=r${i}>—</span>${ro?'':`<button data-a=del data-i=${i}>✕</button>`}</div><div class="g g${t.f.length}">${t.f.map(([k,l])=>`<label>${l}<input class=cell data-i=${i} data-k=${k} inputmode=decimal value="${esc(r[k])}" ${ro?'disabled':''}></label>`).join('')}</div></div>`).join('')}
 <div class=avg>Rata-rata: <span id=avg>—</span></div>
 <div class=btns>${ro?'':'<button class="btn alt" data-a=add>+ Tambah baris</button>'}<button class="btn gold" data-a=pdfS>📄 PDF & Bagikan</button></div>
 ${canEdit('process')?(fin?'<button class="btn alt" data-a=reopen>🔓 Buka kunci</button>':'<button class=btn data-a=final>✅ Finalkan</button>'):''}
 <button class="btn alt" data-a=audit>🕘 Jejak perubahan</button><div id=aud></div></div>`},
history:()=>{const l=cur=(hist||[]).filter(s=>(!hf.t||s.type==hf.t)&&(!hf.s||s.shift==hf.s)&&(!hf.d||s.date==hf.d));
 return top('Riwayat',hist?l.length+' lembar':'Memuat…')+`<div class=wrap><div class="g g3"><select data-c=flt data-f=t><option value="">Semua jenis</option>${Object.entries(T).map(([k,t])=>`<option value=${k} ${hf.t==k?'selected':''}>${t.s}</option>`).join('')}</select><select data-c=flt data-f=s><option value="">Semua shift</option>${[1,2,3].map(n=>`<option ${hf.s==n?'selected':''}>${n}</option>`).join('')}</select><input type=date data-c=flt data-f=d value="${hf.d||''}"></div>
 <div class=btns style="margin:8px 0"><button class="btn alt" data-a=csv>⬇ Ekspor CSV</button></div>
 ${l.map((s,i)=>`<div class=card><b>${T[s.type].s} • ${fdate(s.date)} • Shift ${s.shift}</b> <span class="chip ${s.status=='final'?'f':''}">${s.status=='final'?'FINAL':'DRAFT'}</span><p>${esc(s.createdBy||'')} • ${s.rows.filter(rowFilled).length} sampel</p><div class=btns><button class="btn alt" data-a=openH data-i=${i}>Buka</button><button class="btn gold" data-a=pdfH data-i=${i}>PDF</button></div></div>`).join('')}</div>`},
settings:()=>{const p=P(),L=p.limits||{};return top('Pengaturan','Khusus Supervisor')+`<div class=wrap><div class=card><h3>Izin edit Supervisor</h3>${Object.entries(DIV).map(([k,[i,n]])=>`<div class=sw style="padding:8px 0"><span>${n}</span><input type=checkbox data-c=tog data-d=${k} ${settings[k]?.spvCanEdit?'checked':''}></div>`).join('')}<p>Aktif = SPV boleh edit. Nonaktif = hanya lihat.</p></div>
 <div class=card><h3>Process Analys</h3><label>Angka di belakang koma<select id=dec>${[1,2,3,4,5].map(n=>`<option ${n==p.decimals?'selected':''}>${n}</option>`).join('')}</select></label><label>Normalitas KOH default<input id=koh inputmode=decimal value="${esc(p.koh||'')}"></label>
 <h3 style="margin-top:12px">Batas spesifikasi (merah jika di luar)</h3>${Object.entries(T).map(([k,t])=>`<label>${t.name}</label><div class="g g2"><input id=lm_${k} inputmode=decimal placeholder="Min" value="${esc(L[k]?.min)}"><input id=lx_${k} inputmode=decimal placeholder="Maks" value="${esc(L[k]?.max)}"></div>`).join('')}<button class=btn data-a=saveSet>Simpan</button></div></div>`}
};
function go(n,t){view={name:n,type:t};if(n!='sheet'&&unsub){unsub();unsub=null;S=null}render();scrollTo(0,0)}
function render(){$('#app').innerHTML=(V[view.name]||V.login)();if(view.name=='sheet'&&S)recalc()}
function recalc(){const t=T[S.type],lim=P().limits?.[S.type]||{};let sum=0,n=0;S.rows.forEach((r,i)=>{const v=res(r),el=$('#r'+i);if(!el)return;el.textContent=v===null?'—':fmt(v);el.className='res'+(bad(v,lim)?' bad':'');if(v!==null){sum+=v;n++}});const a=$('#avg');if(a)a.textContent=n?fmt(sum/n)+' '+t.u+' (n='+n+')':'—'}

// ---------- sheet ----------
function openSheet(type,date,shift){
  if(!date)return toast('Pilih tanggal');
  const id=`${type}_${date}_S${shift}`;if(unsub)unsub();S=null;last='[]';pend=null;go('sheet',type);
  unsub=db.collection('process_sheets').doc(id).onSnapshot(snap=>{
    if(snap.metadata.hasPendingWrites)return;
    let d;if(snap.exists)d={...snap.data(),id};else if(S&&S.id==id)return;
    else d={id,type,date,shift:String(shift),docNo:`QC-PRC-${T[type].s}-${date.replace(/-/g,'')}-S${shift}`,koh:P().koh||'',status:'draft',rows:Array.from({length:T[type].n},()=>({}))};
    if(typing()){pend=d;return}
    S=d;last=JSON.stringify(S.rows);render()});
}
document.addEventListener('focusout',()=>{if(pend&&view.name=='sheet'){const d=pend;pend=null;setTimeout(()=>{if(!typing()){S=d;last=JSON.stringify(S.rows);render()}},60)}});
function diff(){const o=JSON.parse(last||'[]'),c=[];S.rows.forEach((r,i)=>{new Set([...Object.keys(r),...Object.keys(o[i]||{})]).forEach(k=>{if((o[i]?.[k]??'')!==(r[k]??''))c.push(`No.${i+1} ${k}: ${o[i]?.[k]||'-'}→${r[k]||'-'}`)})});if(o.length!=S.rows.length)c.push(`jumlah baris ${o.length}→${S.rows.length}`);return c}
function save(act){
  if(!S||!canEdit('process'))return;
  const c=diff();if(!c.length&&act=='Ubah data')return;
  if(!S.createdBy)S.createdBy=me.name;
  const ref=db.collection('process_sheets').doc(S.id);
  ref.set({...S,updatedBy:me.name,updatedUid:me.uid,updatedAt:TS()}).catch(e=>toast(e.message));
  ref.collection('audit').add({by:me.name,at:TS(),action:act,detail:c.slice(0,25).join('; ')}).catch(()=>{});
  last=JSON.stringify(S.rows);
}
document.addEventListener('input',e=>{const el=e.target;if(!el.classList.contains('cell')||!S)return;
  if(el.dataset.k=='koh')S.koh=el.value;else S.rows[el.dataset.i][el.dataset.k]=el.value;
  recalc();clearTimeout(timer);timer=setTimeout(()=>save('Ubah data'),800)});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(!b)return;const d=b.dataset;
  if(d.c=='flt'){hf[d.f]=b.value;render()}
  if(d.c=='tog')db.collection('settings').doc(d.d).set({spvCanEdit:b.checked},{merge:true}).then(()=>toast('Tersimpan')).catch(e=>toast(e.message))});

// ---------- actions ----------
const A={
login:async()=>{const u=$('#u').value.trim().toLowerCase(),p=$('#p').value;try{await auth.signInWithEmailAndPassword(u.includes('@')?u:u+DOM,p)}catch(e){toast('Login gagal: cek username & password')}},
out:()=>auth.signOut(),
go:d=>go(d.v,d.t),
div:d=>access(d.v)?go(d.v=='process'?'process':'soon',d.v):toast('🔒 Akun ini tidak punya akses ke divisi tersebut'),
back:()=>go(view.name=='soon'&&view.type=='field'?'process':BK[view.name],view.type),
open:()=>openSheet(view.type,$('#d').value,$('#sh').value),
add:()=>{S.rows.push({});save('Tambah baris');render()},
del:d=>{if(S.rows.length<2)return toast('Minimal 1 baris');if(rowFilled(S.rows[d.i])&&!confirm('Hapus baris '+(+d.i+1)+'?'))return;S.rows.splice(d.i,1);save('Hapus baris');render()},
final:()=>{if(!confirm('Finalkan lembar ini? Data akan dikunci.'))return;S.status='final';S.finalBy=me.name;save('Finalisasi');render()},
reopen:()=>{if(!confirm('Buka kunci lembar ini? Aksi dicatat.'))return;S.status='draft';save('Buka kunci');render()},
audit:async()=>{try{const q=await db.collection('process_sheets').doc(S.id).collection('audit').orderBy('at','desc').limit(30).get();$('#aud').innerHTML=q.docs.map(d=>{const x=d.data();return `<div class=au><b>${esc(x.action)}</b> • ${esc(x.by)} • ${x.at?.toDate?x.at.toDate().toLocaleString('id-ID'):'…'}<br><small>${esc(x.detail)}</small></div>`}).join('')||'Belum ada catatan'}catch(e){toast(e.message)}},
pdfS:()=>shareFile(S.docNo+'.pdf',pdf(S).output('datauristring').split(',')[1],'application/pdf'),
hist:()=>{hist=null;go('history');db.collection('process_sheets').orderBy('date','desc').limit(300).get().then(q=>{hist=q.docs.map(d=>({...d.data(),id:d.id}));render()}).catch(e=>toast(e.message))},
openH:d=>{const s=cur[d.i];openSheet(s.type,s.date,s.shift)},
pdfH:d=>{const s=cur[d.i];shareFile(s.docNo+'.pdf',pdf(s).output('datauristring').split(',')[1],'application/pdf')},
csv:()=>{const R=[['Dokumen','Tanggal','Shift','Jenis','No','Label','Input1','Input2','Input3','Hasil','Satuan','Status','Analis']];
  cur.forEach(s=>{const t=T[s.type];s.rows.forEach((r,i)=>{if(!rowFilled(r))return;const v=t.c(r,num(s.koh));R.push([s.docNo,s.date,s.shift,t.s,i+1,r.lbl||'',...t.f.map(([k])=>r[k]||''),v===null?'':fmt(v),t.u,s.status,s.createdBy||''])})});
  shareFile('QC-Riwayat.csv',btoa(unescape(encodeURIComponent('\ufeff'+R.map(r=>r.join(';')).join('\n')))),'text/csv')},
saveSet:()=>{const limits={};Object.keys(T).forEach(k=>limits[k]={min:$('#lm_'+k).value,max:$('#lx_'+k).value});
  db.collection('settings').doc('process').set({decimals:+$('#dec').value,koh:$('#koh').value,limits},{merge:true}).then(()=>toast('Pengaturan tersimpan')).catch(e=>toast(e.message))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset)});

// ---------- PDF & share ----------
function pdf(s){
  const {jsPDF}=window.jspdf,d=new jsPDF({unit:'mm',format:'a4'}),t=T[s.type],lim=(P().limits||{})[s.type]||{};
  const zig=y=>{d.setDrawColor(212,178,76);d.setLineWidth(.5);for(let x=0;x<210;x+=6){d.line(x,y+4,x+3,y);d.line(x+3,y,x+6,y+4)}};
  zig(4);d.setFillColor(11,61,38);d.rect(0,10,210,24,'F');d.setTextColor(255);d.setFontSize(15);d.text('LAPORAN ANALISA '+t.name.toUpperCase(),14,21);d.setFontSize(9);d.text('Quality Control • Process Analys',14,28);
  d.setTextColor(30);d.setFontSize(10);
  const info=[['No. Dokumen',s.docNo],['Tanggal',fdate(s.date)],['Shift',s.shift],['Analis',s.createdBy||'-'],...(t.koh?[['Normalitas KOH',s.koh||'-']]:[]),['Status',s.status=='final'?'FINAL':'DRAFT']];
  info.forEach((x,i)=>{d.text(x[0],14,42+i*6);d.text(': '+String(x[1]),48,42+i*6)});
  const rows=s.rows.filter(rowFilled),flags=[];
  const body=rows.map((r,i)=>{const v=t.c(r,num(s.koh));flags.push(bad(v,lim));return [i+1,...(t.lbl?[r.lbl||'']:[]),...t.f.map(([k])=>r[k]||''),v===null?'-':fmt(v)]});
  d.autoTable({startY:42+info.length*6+2,head:[['No',...(t.lbl?[t.lbl]:[]),...t.f.map(f=>f[1]),`Hasil (${t.u})`]],body,theme:'grid',headStyles:{fillColor:[11,61,38]},styles:{fontSize:9,halign:'center'},
    didParseCell:h=>{if(h.section=='body'&&h.column.index==h.table.columns.length-1){h.cell.styles.fontStyle='bold';if(flags[h.row.index])h.cell.styles.textColor=[200,0,0]}}});
  let y=d.lastAutoTable.finalY+8;const vs=rows.map(r=>t.c(r,num(s.koh))).filter(v=>v!==null);
  if(vs.length){d.setFontSize(10);d.text(`Rata-rata: ${fmt(vs.reduce((a,b)=>a+b,0)/vs.length)} ${t.u}  (n=${vs.length})`,14,y);y+=6}
  if(lim.min||lim.max){d.setFontSize(8);d.setTextColor(200,0,0);d.text(`Batas spesifikasi: ${lim.min||'-'} s/d ${lim.max||'-'} ${t.u} (merah = di luar batas)`,14,y);d.setTextColor(30);y+=6}
  if(y>235){d.addPage();y=20}y+=8;d.setFontSize(10);
  d.text('Dianalisa oleh,',20,y);d.text('Diperiksa oleh,',130,y);d.line(20,y+24,70,y+24);d.line(130,y+24,180,y+24);d.text(s.createdBy||'',20,y+29);d.text('Supervisor QC',130,y+29);
  d.setFontSize(8);d.setTextColor(120);d.text('Dicetak: '+new Date().toLocaleString('id-ID'),14,285);zig(289);
  return d;
}
async function shareFile(name,b64,mime){
  try{const C=window.Capacitor;
    if(C?.isNativePlatform?.()){const {Filesystem,Share}=C.Plugins;await Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});const u=await Filesystem.getUri({path:name,directory:'CACHE'});await Share.share({title:name,url:u.uri,dialogTitle:'Bagikan'})}
    else{const bin=atob(b64),f=new File([new Uint8Array(bin.length).map((_,i)=>bin.charCodeAt(i))],name,{type:mime});
      if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:name});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click()}}
  }catch(e){if(e.name!='AbortError')toast('Gagal membagikan: '+e.message)}
}
go('login');
