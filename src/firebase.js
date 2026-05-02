const requiredKeys = [
  "apiKey",
  "authDomain",
  "projectId",
  "storageBucket",
  "messagingSenderId",
  "appId"
];

const firebaseState = {
  configured: false,
  ready: false,
  error: "",
  currentUser: null,
  auth: null,
  db: null,
  authModule: null,
  firestoreModule: null,
  provider: null,
  promise: null,
  initializedListener: false
};

const userListeners = new Set();

export function getFirebaseClientConfig() {
  const config = window.CIVIC_COMPASS_FIREBASE_CONFIG || {};
  return {
    apiKey: normalizeConfigValue(config.apiKey),
    authDomain: normalizeConfigValue(config.authDomain),
    projectId: normalizeConfigValue(config.projectId),
    storageBucket: normalizeConfigValue(config.storageBucket),
    messagingSenderId: normalizeConfigValue(config.messagingSenderId),
    appId: normalizeConfigValue(config.appId),
    measurementId: normalizeConfigValue(config.measurementId)
  };
}

export function isFirebaseConfigUsable(config = getFirebaseClientConfig()) {
  return requiredKeys.every((key) => config[key]);
}

export function getFirebaseState() {
  const config = getFirebaseClientConfig();
  firebaseState.configured = isFirebaseConfigUsable(config);
  return {
    configured: firebaseState.configured,
    ready: firebaseState.ready,
    error: firebaseState.error,
    currentUser: firebaseState.currentUser,
    projectId: config.projectId
  };
}

export function onFirebaseUserChange(callback) {
  userListeners.add(callback);
  callback(firebaseState.currentUser);
  return () => userListeners.delete(callback);
}

export async function ensureFirebase() {
  const config = getFirebaseClientConfig();
  firebaseState.configured = isFirebaseConfigUsable(config);

  if (!firebaseState.configured) {
    throw new Error("Firebase is not configured yet. Fill in firebase.init.js with your Firebase project's public config.");
  }

  if (firebaseState.promise) {
    return firebaseState.promise;
  }

  firebaseState.promise = initializeFirebase(config);
  return firebaseState.promise;
}

export async function signInWithGoogle() {
  const services = await ensureFirebase();
  return services.authModule.signInWithPopup(services.auth, services.provider);
}

export async function signInWithEmail(email, password) {
  const services = await ensureFirebase();
  return services.authModule.signInWithEmailAndPassword(services.auth, email, password);
}

export async function registerWithEmail(name, email, password) {
  const services = await ensureFirebase();
  const credential = await services.authModule.createUserWithEmailAndPassword(services.auth, email, password);

  if (name.trim()) {
    await services.authModule.updateProfile(credential.user, { displayName: name.trim() });
    firebaseState.currentUser = {
      ...credential.user,
      displayName: name.trim()
    };
    notifyUserListeners();
  }

  return credential;
}

export async function signOutFirebaseUser() {
  const services = await ensureFirebase();
  return services.authModule.signOut(services.auth);
}

export async function savePlanToFirebase(plan) {
  const services = await ensureFirebase();
  if (!firebaseState.currentUser) {
    throw new Error("Sign in first to save a plan.");
  }

  const { collection, addDoc, serverTimestamp } = services.firestoreModule;
  await addDoc(collection(services.db, `users/${firebaseState.currentUser.uid}/plans`), {
    ...plan,
    createdAt: serverTimestamp()
  });
}

export async function loadSavedPlans() {
  const services = await ensureFirebase();
  if (!firebaseState.currentUser) {
    return [];
  }

  const { collection, getDocs, limit, orderBy, query } = services.firestoreModule;
  const snapshot = await getDocs(
    query(
      collection(services.db, `users/${firebaseState.currentUser.uid}/plans`),
      orderBy("createdAt", "desc"),
      limit(6)
    )
  );

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      headline: data.headline || "Saved voter plan",
      summary: data.summary || "",
      mode: data.mode || "Plan",
      location: data.location || "",
      persona: data.persona || "",
      checklist: Array.isArray(data.checklist) ? data.checklist : [],
      createdAt: formatFirestoreDate(data.createdAt)
    };
  });
}

async function initializeFirebase(config) {
  try {
    const [{ initializeApp }, authModule, firestoreModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);

    const app = initializeApp(config);
    const auth = authModule.getAuth(app);
    const db = firestoreModule.getFirestore(app);
    const provider = new authModule.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    if (!firebaseState.initializedListener) {
      authModule.onAuthStateChanged(auth, (user) => {
        firebaseState.currentUser = user;
        notifyUserListeners();
      });
      firebaseState.initializedListener = true;
    }

    firebaseState.ready = true;
    firebaseState.error = "";
    firebaseState.auth = auth;
    firebaseState.db = db;
    firebaseState.provider = provider;
    firebaseState.authModule = authModule;
    firebaseState.firestoreModule = firestoreModule;

    return {
      app,
      auth,
      db,
      provider,
      authModule,
      firestoreModule
    };
  } catch (error) {
    firebaseState.error = error?.message || "Failed to initialize Firebase.";
    firebaseState.ready = false;
    firebaseState.promise = null;
    throw error;
  }
}

function notifyUserListeners() {
  for (const listener of userListeners) {
    listener(firebaseState.currentUser);
  }
}

function normalizeConfigValue(value) {
  return typeof value === "string" ? value.trim() : "";
}

function formatFirestoreDate(value) {
  if (!value) {
    return "Just now";
  }

  if (typeof value.toDate === "function") {
    return value.toDate().toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return "Just now";
}
