const fs=require('fs');
fs.rmSync('www',{recursive:true,force:true});
fs.cpSync('src','www',{recursive:true});
fs.mkdirSync('www/vendor',{recursive:true});
[['firebase/firebase-app-compat.js','firebase-app-compat.js'],['firebase/firebase-auth-compat.js','firebase-auth-compat.js'],['firebase/firebase-firestore-compat.js','firebase-firestore-compat.js'],['jspdf/dist/jspdf.umd.min.js','jspdf.umd.min.js'],['jspdf-autotable/dist/jspdf.plugin.autotable.min.js','autotable.min.js']]
.forEach(([a,b])=>fs.copyFileSync('node_modules/'+a,'www/vendor/'+b));
console.log('Build selesai -> www/');
