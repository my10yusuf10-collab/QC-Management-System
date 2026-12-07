const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA-VmO3iwHKAexGaIc_nj9H1HXUoTAgn-w",
  authDomain: "qc-management-9814f.firebaseapp.com",
  projectId: "qc-management-9814f",
  storageBucket: "qc-management-9814f.firebasestorage.app",
  messagingSenderId: "247911139246",
  appId: "1:247911139246:web:352c0313c28557bfb9fea3f"
};

if (typeof firebase !== "undefined" && !firebase.apps.length) {
  firebase.initializeApp(FIREBASE_CONFIG);
}
