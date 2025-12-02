// Main Application Logic
function appData() {
    return {
        isAuthenticated: false,
        menuOpen: true, // Sidebar open by default
        currentPage: 'dashboard',
        currentRoute: '',
        currentPageTitle: 'Home',
        userName: '',
        user: null,
        notificationCount: 19, // From reference
        pageData: {},
        submenuOpen: {
            administration: false,
            purchase: false,
            sale: false,
            accounts: false,
            expenses: false,
            reports: false,
            stock: false,
        },
        loginForm: {
            username: '',
            password: '',
        },
        socket: null,
        pageTitles: {
            'administration/home': 'Home',
            'administration/user-groups': 'User Groups',
            'administration/users': 'List of Users',
            'administration/banks': 'Banks',
            'administration/item': 'Item Registration',
            'administration/customers': 'Customers',
            'purchase/entry': 'Purchase Entry',
            'purchase/return': 'Purchase Return Entry',
            'purchase/order': 'Purchase Order',
            'sale/entry': 'Whole Sale Entry',
            'sale/return': 'Sale Return Entry',
            'sale/quotation': 'Quotation Entry',
            'sale/customer-demand': 'Customer Demand',
            'accounts/ledger': 'Account Ledger',
            'accounts/chart': 'Chart of Accounts',
            'accounts/vouchers': 'Vouchers',
            'accounts/journal': 'Journal Entry',
            'accounts/payment': 'Payment Entry',
            'accounts/receipt': 'Receipt Entry',
            'accounts/contra': 'Contra Entry',
            'expenses/entry': 'Expense Entry',
            'expenses/categories': 'Expense Categories',
            'reports/sales': 'Sales Report',
            'reports/purchase': 'Purchase Report',
            'reports/inventory': 'Inventory Report',
            'reports/financial': 'Financial Reports',
            'reports/trial-balance': 'Trial Balance',
            'reports/profit-loss': 'Profit & Loss',
            'reports/balance-sheet': 'Balance Sheet',
            'stock/available': 'Stock Available',
            'stock/order': 'Order Available',
            'stock/transfer': 'Stock Transfer',
            'stock/adjustment': 'Stock Adjustment',
        },

        async init() {
            // Check if user is already authenticated
            const token = localStorage.getItem('authToken');
            if (token) {
                this.isAuthenticated = true;
                this.connectSocket();
                await this.setupRoutes();
                router.handleRoute();
            }
        },

        async login() {
            try {
                const response = await api.post('/auth/login', this.loginForm);
                if (response.success && response.data) {
                    // Handle both response.data.accessToken and response.data.token
                    const token = response.data.accessToken || response.data.token;
                    if (token) {
                        api.setToken(token);
                        localStorage.setItem('authToken', token);
                        this.isAuthenticated = true;
                        // Store user info
                        if (response.data.user) {
                            this.user = response.data.user;
                            this.userName = (response.data.user.firstName + ' ' + response.data.user.lastName) || response.data.user.username || 'User';
                        }
                        this.connectSocket();
                        await this.setupRoutes();
                        router.navigate('dashboard');
                    } else {
                        throw new Error('No token received');
                    }
                } else {
                    throw new Error(response.error?.message || 'Login failed');
                }
            } catch (error) {
                alert('Login failed: ' + (error.message || 'Invalid credentials'));
            }
        },

        logout() {
            this.isAuthenticated = false;
            api.setToken(null);
            if (this.socket) {
                this.socket.disconnect();
                this.socket = null;
            }
            router.navigate('');
        },

        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },

        toggleSubmenu(menuName) {
            // Toggle the submenu - create new object to trigger Alpine reactivity
            const currentValue = this.submenuOpen[menuName];
            // Force toggle regardless of route match
            this.submenuOpen = {
                ...this.submenuOpen,
                [menuName]: !currentValue
            };
        },

        connectSocket() {
            try {
                if (typeof io !== 'undefined') {
                    const token = localStorage.getItem('authToken');
                    this.socket = io(SOCKET_CONFIG.url, {
                        ...SOCKET_CONFIG.options,
                        auth: {
                            token: token,
                        },
                        query: {
                            token: token,
                        },
                    });

                    this.socket.on('connect', () => {
                        console.log('Socket.IO connected');
                        // Subscribe to dashboard updates
                        this.socket.emit('subscribe:dashboard');
                        this.socket.emit('subscribe:notifications');
                    });

                    this.socket.on('disconnect', () => {
                        console.log('Socket.IO disconnected');
                    });

                    this.socket.on('notification', (notification) => {
                        console.log('Notification received:', notification);
                        // You can show a toast notification here
                    });

                    this.socket.on('invoice:posted', (data) => {
                        console.log('Invoice posted:', data);
                        // Refresh dashboard if on dashboard page
                        if (this.currentPage === 'dashboard') {
                            this.renderCurrentPage();
                        }
                    });
                } else {
                    console.warn('Socket.IO not loaded');
                }
            } catch (error) {
                console.error('Socket.IO connection error:', error);
            }
        },

        async setupRoutes() {
            const { getPageData, renderPage } = await import('./pages/index.js');
            
            // Setup all routes from pageTitles
            Object.keys(this.pageTitles).forEach(route => {
                router.addRoute(route, async () => {
                    this.currentPage = route;
                    this.currentRoute = route;
                    this.currentPageTitle = this.pageTitles[route] || route;
                    
                    // Auto-expand submenu for current route
                    const [section] = route.split('/');
                    if (this.submenuOpen.hasOwnProperty(section)) {
                        this.submenuOpen[section] = true;
                    }
                    // Force Alpine to update
                    this.$nextTick && this.$nextTick();
                    
                    // Get page data and render
                    const pageKey = route.replace(/\//g, '-');
                    this.pageData = getPageData(pageKey) || {};
                    if (this.pageData && typeof this.pageData === 'object' && this.pageData.init) {
                        await this.pageData.init();
                    }
                    this.renderCurrentPage();
                });
            });

            // Default route
            router.addRoute('', () => {
                if (this.isAuthenticated) {
                    router.navigate('administration/home');
                }
            });
        },

        async renderCurrentPage() {
            const { renderPage } = await import('./pages/index.js');
            const pageEl = document.getElementById('page-content');
            if (pageEl && this.pageData) {
                // Store pageData globally so Alpine can access it
                window.pageData = this.pageData;
                
                // Render content
                const content = renderPage(this.currentPage);
                pageEl.innerHTML = content;
                
                // Initialize Alpine on the new content
                if (window.Alpine) {
                    window.Alpine.initTree(pageEl);
                }
            }
        },

        formatCurrency(amount) {
            // Amount is in cents, convert to dollars
            return '$' + (amount / 100).toFixed(2);
        },

        formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleDateString();
        },
    };
}

// Make router and api globally available
window.router = router;
window.api = api;
