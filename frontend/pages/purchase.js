// Purchase page logic
function purchaseData() {
    return {
        menuOpen: false,
        activeTab: 'pos',
        pos: [],
        grns: [],
        invoices: [],
        warehouses: [],
        showForm: false,
        supplierSearch: '',
        supplierResults: [],
        formData: {
            date: new Date().toISOString().split('T')[0],
            supplierId: '',
            warehouseId: '',
            poId: '',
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
            if (this.activeTab === 'pos') {
                await this.loadPOs();
            } else if (this.activeTab === 'grns') {
                await this.loadGRNs();
            } else if (this.activeTab === 'invoices') {
                await this.loadInvoices();
            }
        },
        async loadPOs() {
            try {
                // TODO: Implement PO list endpoint
                // const response = await window.api.get('/purchase/pos');
                // this.pos = response.data;
            } catch (error) {
                console.error('Failed to load POs:', error);
            }
        },
        async loadGRNs() {
            try {
                // TODO: Implement GRN list endpoint
                // const response = await window.api.get('/purchase/grns');
                // this.grns = response.data;
            } catch (error) {
                console.error('Failed to load GRNs:', error);
            }
        },
        async loadInvoices() {
            try {
                // TODO: Implement purchase invoice list endpoint
                // const response = await window.api.get('/purchase/invoices');
                // this.invoices = response.data;
            } catch (error) {
                console.error('Failed to load invoices:', error);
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
        async searchSuppliers() {
            if (this.supplierSearch.length < 2) {
                this.supplierResults = [];
                return;
            }
            try {
                const response = await window.api.get('/contacts/search', { q: this.supplierSearch, type: 'supplier' });
                this.supplierResults = response.data;
            } catch (error) {
                console.error('Failed to search suppliers:', error);
            }
        },
        selectSupplier(supplier) {
            this.formData.supplierId = supplier._id;
            this.supplierSearch = supplier.name;
            this.supplierResults = [];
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
            line.unit = item.unit;
            line.unitPrice = item.purchasePrice || item.salePrice;
            line.itemResults = [];
            this.calculateLineTotal(index);
        },
        addLine() {
            this.formData.lines.push({
                itemId: '',
                itemSearch: '',
                qty: 1,
                unit: 'pcs',
                unitPrice: 0,
                lineTotal: 0,
                itemResults: [],
            });
        },
        removeLine(index) {
            this.formData.lines.splice(index, 1);
        },
        calculateLineTotal(index) {
            const line = this.formData.lines[index];
            line.lineTotal = (line.qty * line.unitPrice);
        },
        calculateGrandTotal() {
            return this.formData.lines.reduce((sum, line) => sum + (line.lineTotal || 0), 0);
        },
        showForm() {
            this.formData = {
                date: new Date().toISOString().split('T')[0],
                supplierId: '',
                warehouseId: '',
                poId: '',
                lines: [],
            };
            this.showForm = true;
        },
        closeForm() {
            this.showForm = false;
        },
        getFormTitle() {
            if (this.activeTab === 'pos') return 'New Purchase Order';
            if (this.activeTab === 'grns') return 'New GRN';
            return 'New Purchase Invoice';
        },
        async saveForm() {
            try {
                let endpoint = '';
                if (this.activeTab === 'pos') {
                    endpoint = '/purchase/pos';
                } else if (this.activeTab === 'grns') {
                    endpoint = '/purchase/grns';
                } else {
                    endpoint = '/purchase/invoices';
                }

                const lines = this.formData.lines.map(line => ({
                    itemId: line.itemId,
                    qty: line.qty,
                    unit: line.unit,
                    unitPrice: line.unitPrice,
                    lineTotal: line.lineTotal,
                }));

                await window.api.post(endpoint, { ...this.formData, lines });
                this.closeForm();
                await this.loadData();
                alert('Saved successfully');
            } catch (error) {
                console.error('Failed to save:', error);
                alert('Failed to save: ' + error.message);
            }
        },
        async postGRN(grn) {
            if (!confirm('Post this GRN? This will update stock.')) return;
            try {
                await window.api.post(`/purchase/grns/${grn._id}/post`);
                await this.loadData();
                alert('GRN posted successfully');
            } catch (error) {
                console.error('Failed to post GRN:', error);
                alert('Failed to post GRN: ' + error.message);
            }
        },
        async postInvoice(invoice) {
            if (!confirm('Post this invoice? This will update stock and create GL entries.')) return;
            try {
                await window.api.post(`/purchase/invoices/${invoice._id}/post`);
                await this.loadData();
                alert('Invoice posted successfully');
            } catch (error) {
                console.error('Failed to post invoice:', error);
                alert('Failed to post invoice: ' + error.message);
            }
        },
        viewPO(po) {
            alert('View PO: ' + po.poNo);
        },
        viewGRN(grn) {
            alert('View GRN: ' + grn.grnNo);
        },
        viewInvoice(invoice) {
            alert('View Invoice: ' + invoice.invoiceNo);
        },
        getStatusBadgeClass(status) {
            const classes = {
                'draft': 'badge-warning',
                'approved': 'badge-info',
                'received': 'badge-success',
                'cancelled': 'badge-danger',
            };
            return classes[status] || 'badge-info';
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

