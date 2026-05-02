export class Router {
  constructor(appNode) {
    this.appNode = appNode;
    this.routes = new Map();
    this.currentRoute = "/";
    window.addEventListener("hashchange", () => this.handleRoute());
  }

  register(path, handler) {
    this.routes.set(path, handler);
  }

  navigate(path) {
    window.location.hash = path;
  }

  init() {
    this.handleRoute();
  }

  handleRoute() {
    const route = window.location.hash.slice(1) || "/";
    this.currentRoute = route;
    this.updateNav(route);

    const handler = this.routes.get(route);
    if (handler) {
      handler();
      return;
    }

    this.renderNotFound();
  }

  updateNav(route) {
    for (const link of document.querySelectorAll(".nav-link")) {
      const active = link.getAttribute("href") === `#${route}`;
      link.classList.toggle("active", active);
    }

    for (const item of document.querySelectorAll(".nav-dropdown-item")) {
      const active = item.getAttribute("href") === `#${route}`;
      item.classList.toggle("active", active);
    }

    for (const dropdown of document.querySelectorAll(".nav-dropdown")) {
      const activeChild = dropdown.querySelector(".nav-dropdown-item.active");
      dropdown.classList.toggle("active", Boolean(activeChild));
      dropdown.removeAttribute("open");
    }
  }

  renderNotFound() {
    this.appNode.innerHTML = `
      <section class="page-section page-not-found">
        <div class="page-container narrow">
          <div class="card centered-card">
            <p class="section-badge">404</p>
            <h1 class="section-title">Page not found</h1>
            <p class="section-subtitle">
              The route you opened is not available in this election guide.
            </p>
            <div class="button-row centered-row">
              <a href="#/" class="primary-btn route-btn">Return home</a>
            </div>
          </div>
        </div>
      </section>
    `;

    document.title = "Page Not Found | Civic Compass";
    window.scrollTo(0, 0);
    this.appNode.focus();
  }
}
