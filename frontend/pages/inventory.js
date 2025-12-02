// Inventory page logic
function inventoryData() {
    return {
        menuOpen: false,
        activeTab: 'transfers',
        transfers: [],
        adjustments: [],
        stockLevels: [],
        warehouses: [],
        showForm: false,
        formData: {
            date: new Date().toISOString().split('T')[0],
            fromWarehouseId: '',
            toWarehouseId: '',
            adjustmentType: 'count',
            lines: [],
        },
        async init() {
            await this.loadWarehouses();
            await this.loadData();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadData() {
            if (this.activeTab === 'transfers') {
                await this.loadTransfers();
            } else if (this.activeTab === 'adjustments') {
                await this.loadAdjustments();
            } else if (this.activeTab === 'stock-levels') {
                await this.loadStockLevels();
            }
        },
        async loadTransfers() {
            try {
                // TODO: Implement transfer list endpoint
                // const response = await window.api.get('/inventory/transfers');
                // this.transfers = response.data;
            } catch (error) {
                console.error('Failed to load transfers:', error);
            }
        },
        async loadAdjustments() {
            try {
                // TODO: Implement adjustment list endpoint
                // const response = await window.api.get('/inventory/adjustments');
                // this.adjustments = response.data;
            } catch (error) {
                console.error('Failed to load adjustments:', error);
            }
        },
        async loadStockLevels() {
            try {
                // TODO: Implement stock levels endpoint
                // const response = await window.api.get('/inventory/stock-levels');
                // this.stockLevels = response.data;
            } catch (error) {
                console.error('Failed to load stock levels:', error);
            }
        },
        async loadWarehouses() {
            try {
                const response = await window.api.get('/warehouses');
                this.warehouses = response.data;
            } catch (error) {
                console.error('Failed to load warehouses:', error);
            }
        },
        async searchItemsForLine(index) {
            const line = this.formData.lines[index];
            if (!line.itemSearch || line.itemSearch.length < 2) {
                line.itemResults = [];
                return;
            }
            try {
                const response = await window.api.get('/items/search', { q: line.itemSearch });
                line.itemResults = response.data;
            } catch (error) {
                console.error('Failed to search items:', error);
            }
        },
        selectItemForLine(index, item) {
            const line = this.formData.lines[index];
            line.itemId = item._id;
            line.itemSearch = item.name;
            line.itemResults = [];
        },
        addLine() {
            if (this.activeTab === 'transfers') {
                this.formData.lines.push({
                    itemId: '',
                    itemSearch: '',
                    qty: 1,
                    unit: 'pcs',
                    itemResults: [],
                });
            } else {
                this.formData.lines.push({
                    itemId: '',
                    itemSearch: '',
                    warehouseId: '',
                    qtyBefore: 0,
                    qtyAfter: 0,
                    qtyDifference: 0,
                    itemResults: [],
                });
            }
        },
        removeLine(index) {
            this.formData.lines.splice(index, 1);
        },
        calculateDifference(index) {
            const line = this.formData.lines[index];
            line.qtyDifference = (line.qtyAfter || 0) - (line.qtyBefore || 0);
        },
        showForm() {
            this.formData = {
                date: new Date().toISOString().split('T')[0],
                fromWarehouseId: '',
                toWarehouseId: '',
                adjustmentType: 'count',
                lines: [],
            };
            this.showForm = true;
        },
        closeForm() {
            this.showForm = false;
        },
        getFormTitle() {
            if (this.activeTab === 'transfers') return 'New Stock Transfer';
            return 'New Stock Adjustment';
        },
        async saveForm() {
            try {
                let endpoint = '';
                if (this.activeTab === 'transfers') {
                    endpoint = '/inventory/transfers';
                } else {
                    endpoint = '/inventory/adjustments';
                }

                await window.api.post(endpoint, this.formData);
                this.closeForm();
                await this.loadData();
                alert('Saved successfully');
            } catch (error) {
                console.error('Failed to save:', error);
                alert('Failed to save: ' + error.message);
            }
        },
        async completeTransfer(transfer) {
            if (!confirm('Complete this transfer? This will move stock between warehouses.')) return;
            try {
                await window.api.post(`/inventory/transfers/${transfer._id}/complete`);
                await this.loadData();
                alert('Transfer completed successfully');
            } catch (error) {
                console.error('Failed to complete transfer:', error);
                alert('Failed to complete transfer: ' + error.message);
            }
        },
        async postAdjustment(adjustment) {
            if (!confirm('Post this adjustment? This will update stock levels.')) return;
            try {
                await window.api.post(`/inventory/adjustments/${adjustment._id}/post`);
                await this.loadData();
                alert('Adjustment posted successfully');
            } catch (error) {
                console.error('Failed to post adjustment:', error);
                alert('Failed to post adjustment: ' + error.message);
            }
        },
        getStatusBadgeClass(status) {
            const classes = {
                'draft': 'badge-warning',
                'in_transit': 'badge-info',
                'completed': 'badge-success',
            };
            return classes[status] || 'badge-info';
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

