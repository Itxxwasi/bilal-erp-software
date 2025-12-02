// Items page logic - separate file
function itemsPageData() {
    return {
        menuOpen: false,
        items: [],
        categories: [],
        searchQuery: '',
        showForm: false,
        editingItem: null,
        itemForm: {
            sku: '',
            name: '',
            unit: 'pcs',
            categoryId: '',
            salePrice: 0,
            purchasePrice: 0,
            taxRate: 0,
            barcode: '',
            trackInventory: true,
            reorderLevel: 0,
        },
        pagination: {
            page: 1,
            limit: 20,
            total: 0,
            pages: 0,
        },
        async init() {
            await this.loadItems();
            await this.loadCategories();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadItems(page = 1) {
            try {
                const params = { page, limit: this.pagination.limit };
                if (this.searchQuery) params.search = this.searchQuery;
                
                const response = await window.api.get('/items', params);
                this.items = response.data;
                this.pagination = response.pagination;
            } catch (error) {
                console.error('Failed to load items:', error);
                alert('Failed to load items');
            }
        },
        async loadCategories() {
            try {
                // TODO: Add categories endpoint
                // const response = await window.api.get('/categories');
                // this.categories = response.data;
            } catch (error) {
                console.error('Failed to load categories:', error);
            }
        },
        async searchItems() {
            await this.loadItems(1);
        },
        showItemForm(item = null) {
            this.editingItem = item;
            if (item) {
                this.itemForm = { ...item };
            } else {
                this.itemForm = {
                    sku: '',
                    name: '',
                    unit: 'pcs',
                    categoryId: '',
                    salePrice: 0,
                    purchasePrice: 0,
                    taxRate: 0,
                    barcode: '',
                    trackInventory: true,
                    reorderLevel: 0,
                };
            }
            this.showForm = true;
        },
        closeItemForm() {
            this.showForm = false;
            this.editingItem = null;
        },
        async saveItem() {
            try {
                if (this.editingItem) {
                    await window.api.put(`/items/${this.editingItem._id}`, this.itemForm);
                } else {
                    await window.api.post('/items', this.itemForm);
                }
                this.closeItemForm();
                await this.loadItems();
                alert('Item saved successfully');
            } catch (error) {
                console.error('Failed to save item:', error);
                alert('Failed to save item: ' + error.message);
            }
        },
        editItem(item) {
            this.showItemForm(item);
        },
        async deleteItem(item) {
            if (!confirm(`Delete item "${item.name}"?`)) return;
            try {
                await window.api.delete(`/items/${item._id}`);
                await this.loadItems();
                alert('Item deleted successfully');
            } catch (error) {
                console.error('Failed to delete item:', error);
                alert('Failed to delete item');
            }
        },
        getTotalStock(item) {
            if (!item.warehouseStocks || item.warehouseStocks.length === 0) return 0;
            return item.warehouseStocks.reduce((sum, ws) => sum + (ws.qty || 0), 0);
        },
        isLowStock(item) {
            if (!item.trackInventory) return false;
            const totalStock = this.getTotalStock(item);
            return totalStock <= (item.reorderLevel || 0);
        },
        formatCurrency(amount) {
            return '$' + (amount / 100).toFixed(2);
        },
        logout() {
            localStorage.removeItem('authToken');
            window.location.href = '../index.html';
        },
    };
}

