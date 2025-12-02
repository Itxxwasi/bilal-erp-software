// Global Search page logic
function searchData() {
    return {
        menuOpen: false,
        searchQuery: '',
        results: {
            items: [],
            invoices: [],
            purchaseOrders: [],
            contacts: [],
        },
        async init() {
            // Focus search input on load
            setTimeout(() => {
                const input = document.querySelector('.search-input');
                if (input) input.focus();
            }, 100);
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async performSearch() {
            if (this.searchQuery.length < 2) {
                this.results = {
                    items: [],
                    invoices: [],
                    purchaseOrders: [],
                    contacts: [],
                };
                return;
            }

            try {
                // Search all entities in parallel
                const [items, invoices, contacts] = await Promise.all([
                    window.api.get('/items/search', { q: this.searchQuery, limit: 10 }).catch(() => ({ data: [] })),
                    window.api.get('/sales/invoices', { search: this.searchQuery, limit: 10 }).catch(() => ({ data: [] })),
                    window.api.get('/contacts/search', { q: this.searchQuery, limit: 10 }).catch(() => ({ data: [] })),
                ]);

                this.results = {
                    items: items.data || [],
                    invoices: invoices.data || [],
                    purchaseOrders: [], // TODO: Add PO search endpoint
                    contacts: contacts.data || [],
                };
            } catch (error) {
                console.error('Search error:', error);
            }
        },
        hasResults() {
            return (this.results.items?.length || 0) +
                   (this.results.invoices?.length || 0) +
                   (this.results.purchaseOrders?.length || 0) +
                   (this.results.contacts?.length || 0) > 0;
        },
        getTotalStock(item) {
            if (!item.warehouseStocks || item.warehouseStocks.length === 0) return 0;
            return item.warehouseStocks.reduce((sum, ws) => sum + (ws.qty || 0), 0);
        },
        formatCurrency(amount) {
            return '$' + (amount / 100).toFixed(2);
        },
        formatDate(dateString) {
            if (!dateString) return '';
            return new Date(dateString).toLocaleDateString();
        },
        logout() {
            localStorage.removeItem('authToken');
            window.location.href = '../index.html';
        },
    };
}

