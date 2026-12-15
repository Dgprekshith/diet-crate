const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "YOUR_FIREBASE_API_KEY",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "diet-crate.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "diet-crate",
  ...(env.VITE_FIREBASE_STORAGE_BUCKET && { storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET }),
  ...(env.VITE_FIREBASE_MESSAGING_SENDER_ID && { messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID }),
  ...(env.VITE_FIREBASE_APP_ID && { appId: env.VITE_FIREBASE_APP_ID }),
};

/* Set VITE_USE_EMULATORS=true to talk to the local Firebase emulators (firebase emulators:start). */
const useEmulators = env.VITE_USE_EMULATORS === "true";

let appPromise = null;
let dbPromise = null;
let authPromise = null;

/* Firebase is loaded lazily so it does not weigh down the storefront bundle. */
function getFbApp() {
  if (!appPromise) {
    appPromise = import("firebase/app").then((app) => (app.getApps().length ? app.getApp() : app.initializeApp(firebaseConfig)));
  }
  return appPromise;
}

async function getDb() {
  if (!dbPromise) {
    dbPromise = Promise.all([getFbApp(), import("firebase/firestore")]).then(([fbApp, fs]) => {
      const db = fs.getFirestore(fbApp);
      if (useEmulators) fs.connectFirestoreEmulator(db, "127.0.0.1", 8080);
      return { db, fs };
    });
  }
  return dbPromise;
}

async function getAuthApi() {
  if (!authPromise) {
    authPromise = Promise.all([getFbApp(), import("firebase/auth")]).then(([fbApp, fa]) => {
      const auth = fa.getAuth(fbApp);
      if (useEmulators) fa.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
      return { auth, fa };
    });
  }
  return authPromise;
}

export async function saveOrder(order) {
  try {
    const { db, fs } = await getDb();
    await fs.addDoc(fs.collection(db, "orders"), { ...order, createdAt: fs.serverTimestamp() });
    return true;
  } catch (e) {
    console.warn("Order save failed", e);
    return false;
  }
}

/* Admin sign-in with Firebase Authentication (Email/Password provider). */
export async function signInAdmin(email, password) {
  const { auth, fa } = await getAuthApi();
  return fa.signInWithEmailAndPassword(auth, email, password);
}

export async function signOutAdmin() {
  const { auth, fa } = await getAuthApi();
  return fa.signOut(auth);
}

export async function sendAdminPasswordReset(email) {
  const { auth, fa } = await getAuthApi();
  return fa.sendPasswordResetEmail(auth, email);
}

/* Calls cb(user | null) on every sign-in state change. Returns an unsubscribe function. */
export function watchAuth(cb) {
  let unsub = () => {};
  let cancelled = false;
  getAuthApi().then(({ auth, fa }) => {
    if (!cancelled) unsub = fa.onAuthStateChanged(auth, cb);
  });
  return () => { cancelled = true; unsub(); };
}

export async function getIdToken() {
  const { auth } = await getAuthApi();
  return auth.currentUser ? auth.currentUser.getIdToken() : null;
}
