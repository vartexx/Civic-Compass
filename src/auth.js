import {
  ensureFirebase,
  getFirebaseState,
  onFirebaseUserChange,
  registerWithEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutFirebaseUser
} from "./firebase.js";

let authSlot;
let authModal;
let authBackdrop;
let authMessage;
let authForm;
let googleButton;

export function initAuthShell(context) {
  authSlot = document.querySelector("#auth-slot");
  authModal = document.querySelector("#auth-modal");
  authBackdrop = document.querySelector("#auth-backdrop");
  authMessage = document.querySelector("#auth-message");
  authForm = document.querySelector("#auth-form");
  googleButton = document.querySelector("#auth-google-btn");

  authBackdrop.addEventListener("click", closeAuthModal);
  document.querySelector("#auth-close-btn")?.addEventListener("click", closeAuthModal);
  document.querySelector("#auth-open-register")?.addEventListener("click", () => focusEmailName());
  googleButton.addEventListener("click", handleGoogleSignIn);
  authForm.addEventListener("submit", (event) => handleEmailAuth(event, context));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && authModal && !authModal.hidden) {
      closeAuthModal();
    }
  });

  onFirebaseUserChange(() => {
    renderAuthSlot();
    if (window.location.hash === "#/profile") {
      context.router?.handleRoute();
    }
  });

  renderAuthSlot();
  ensureFirebase().catch(() => {
    renderAuthSlot();
  });
}

export function openAuthModal(message = "") {
  authModal.hidden = false;
  authBackdrop.hidden = false;
  document.body.classList.add("modal-open");
  setAuthMessage(message || "Use Google or email/password to sign in. Firebase Hosting and Auth will work after you fill in firebase.init.js.");
}

export function closeAuthModal() {
  authModal.hidden = true;
  authBackdrop.hidden = true;
  document.body.classList.remove("modal-open");
  clearAuthFormStatus();
}

export function getAuthSnapshot() {
  return getFirebaseState();
}

export async function startFirebaseSetupHint() {
  openAuthModal("Firebase is currently not configured. Add your public Firebase config to firebase.init.js first.");
}

function renderAuthSlot() {
  const state = getFirebaseState();
  const user = state.currentUser;

  if (!authSlot) {
    return;
  }

  if (user) {
    const name = escapeHtml(user.displayName || user.email || "Signed in user");
    const initial = name.slice(0, 1).toUpperCase();
    authSlot.innerHTML = `
      <div class="auth-chip signed-in-chip">
        <a href="#/profile" class="auth-profile-link">
          <span class="auth-avatar">${initial}</span>
          <span class="auth-name">${name.split(" ")[0]}</span>
        </a>
        <button type="button" class="ghost-btn auth-signout-btn" id="auth-signout-btn">Sign Out</button>
      </div>
    `;
    document.querySelector("#auth-signout-btn")?.addEventListener("click", handleSignOut);
    return;
  }

  if (state.configured) {
    authSlot.innerHTML = `<button type="button" class="primary-btn auth-open-btn" id="auth-open-btn">Sign In</button>`;
    document.querySelector("#auth-open-btn")?.addEventListener("click", () => openAuthModal(""));
    return;
  }

  authSlot.innerHTML = `<button type="button" class="ghost-btn auth-open-btn" id="auth-open-btn">Set Up Firebase</button>`;
  document.querySelector("#auth-open-btn")?.addEventListener("click", startFirebaseSetupHint);
}

async function handleGoogleSignIn() {
  try {
    setAuthMessage("Opening Google sign-in...");
    await signInWithGoogle();
    closeAuthModal();
  } catch (error) {
    setAuthMessage(error?.message || "Google sign-in failed.");
  }
}

async function handleEmailAuth(event, context) {
  event.preventDefault();
  const formData = new FormData(authForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "").trim();
  const mode = String(formData.get("mode") || "signin");

  if (!email || !password) {
    setAuthMessage("Enter both email and password.");
    return;
  }

  try {
    if (mode === "register") {
      if (password.length < 6) {
        setAuthMessage("Use a password with at least 6 characters.");
        return;
      }

      setAuthMessage("Creating your Firebase account...");
      await registerWithEmail(name, email, password);
    } else {
      setAuthMessage("Signing in...");
      await signInWithEmail(email, password);
    }

    closeAuthModal();
    if (window.location.hash === "#/profile") {
      context.router?.handleRoute();
    }
  } catch (error) {
    setAuthMessage(error?.message || "Authentication failed.");
  }
}

async function handleSignOut() {
  try {
    await signOutFirebaseUser();
  } catch {
    renderAuthSlot();
  }
}

function setAuthMessage(message) {
  authMessage.textContent = message;
  authMessage.hidden = !message;
}

function clearAuthFormStatus() {
  authForm.reset();
  setAuthMessage("");
}

function focusEmailName() {
  openAuthModal("Use register mode if you want to create a new email/password account.");
  document.querySelector('input[name="name"]')?.focus();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
