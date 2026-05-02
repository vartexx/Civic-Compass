import { initAuthShell } from "./auth.js";
import { createRoutes } from "./pages.js";
import { Router } from "./router.js";

const app = document.querySelector("#app");
const translateSiteButton = document.querySelector("#translate-site-btn");
const themeToggleButton = document.querySelector("#theme-toggle-btn");
const translateWidget = document.querySelector("#google_translate_element");

const context = {
  app,
  translateWidget,
  googleServicesConfigPromise: loadGoogleServicesConfig(),
  router: null
};

setupThemeToggle();
setupTranslateToggle();
registerServiceWorker();
bootRoutes();
initAuthShell(context);

function bootRoutes() {
  const router = new Router(app);
  context.router = router;
  const routes = createRoutes(context);

  for (const [path, route] of Object.entries(routes)) {
    router.register(path, () => {
      if (path !== "/translate") {
        translateWidget.setAttribute("hidden", "");
        translateSiteButton.textContent = "🌐";
      }

      app.innerHTML = route.render();
      document.title = `${route.title} | Civic Compass`;
      route.init?.();
      window.scrollTo(0, 0);
      app.focus();
    });
  }

  router.init();
}

function setupTranslateToggle() {
  translateSiteButton.addEventListener("click", () => {
    const hidden = translateWidget.hasAttribute("hidden");
    if (hidden) {
      translateWidget.removeAttribute("hidden");
      translateSiteButton.textContent = "✕";
    } else {
      translateWidget.setAttribute("hidden", "");
      translateSiteButton.textContent = "🌐";
    }
  });
}

function setupThemeToggle() {
  const savedTheme = localStorage.getItem("civic-compass-theme");
  if (savedTheme === "dark") {
    document.body.classList.add("theme-dark");
    themeToggleButton.textContent = "🌙";
  }

  themeToggleButton.addEventListener("click", () => {
    document.body.classList.toggle("theme-dark");
    const dark = document.body.classList.contains("theme-dark");
    themeToggleButton.textContent = dark ? "🌙" : "☀️";
    localStorage.setItem("civic-compass-theme", dark ? "dark" : "light");
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

async function loadGoogleServicesConfig() {
  try {
    const response = await fetch("/api/google-services");
    if (!response.ok) {
      throw new Error("Unable to inspect the Google service configuration.");
    }

    return await response.json();
  } catch {
    return {
      cloudRunReady: false,
      googleCivicInformationApiConfigured: false,
      geminiClientSideSupported: true
    };
  }
}
