// Simple client-side router
class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = null;
        this.currentPage = null;
        this.init();
    }

    init() {
        // Listen for hash changes
        window.addEventListener('hashchange', () => this.handleRoute());
        // Handle initial route
        this.handleRoute();
    }

    addRoute(path, handler) {
        this.routes[path] = handler;
    }

    handleRoute() {
        const hash = window.location.hash.slice(1) || 'dashboard';
        const route = hash.split('?')[0];
        
        if (this.routes[route]) {
            this.currentRoute = route;
            this.routes[route]();
        } else if (this.routes['*']) {
            this.routes['*']();
        }
    }

    navigate(path) {
        window.location.hash = path;
    }

    setCurrentPage(page) {
        this.currentPage = page;
    }
}

// Create router instance
const router = new Router();

// Make router globally available
window.router = router;

