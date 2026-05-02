import test from "node:test";
import assert from "node:assert/strict";

globalThis.window = {
  CIVIC_COMPASS_FIREBASE_CONFIG: {}
};

const { getFirebaseClientConfig, isFirebaseConfigUsable } = await import("../src/firebase.js");

test("firebase config helper normalizes missing values", () => {
  const config = getFirebaseClientConfig();

  assert.equal(config.apiKey, "");
  assert.equal(config.projectId, "");
  assert.equal(isFirebaseConfigUsable(config), false);
});

test("firebase config helper accepts a full public config", () => {
  const config = {
    apiKey: "abc",
    authDomain: "demo.firebaseapp.com",
    projectId: "demo-project",
    storageBucket: "demo.firebasestorage.app",
    messagingSenderId: "123456",
    appId: "1:123:web:abc"
  };

  assert.equal(isFirebaseConfigUsable(config), true);
});
