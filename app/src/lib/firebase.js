const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "YOUR_FIREBASE_API_KEY",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  ...(env.VITE_FIREBASE_STORAGE_BUCKET && { storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET }),
  ...(env.VITE_FIREBASE_MESSAGING_SENDER_ID && { messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID }),
  ...(env.VITE_FIREBASE_APP_ID && { appId: env.VITE_FIREBASE_APP_ID }),
};

let dbPromise = null;

/* Firebase is loaded lazily so it does not weigh down the storefront bundle. */
async function getDb() {
  if (!dbPromise) {
    dbPromise = Promise.all([import("firebase/app"), import("firebase/firestore")]).then(([app, fs]) => {
      const fbApp = app.getApps().length ? app.getApp() : app.initializeApp(firebaseConfig);
      return { db: fs.getFirestore(fbApp), fs };
    });
  }
  return dbPromise;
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

export async function fetchOrders() {
  const { db, fs } = await getDb();
  const q = fs.query(fs.collection(db, "orders"), fs.orderBy("createdAt", "desc"));
  const snap = await fs.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
