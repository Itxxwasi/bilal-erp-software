// Purchase Return page logic
function purchaseReturnData() {
    return {
        menuOpen: false,
        returns: [],
        warehouses: [],
        showForm: false,
        invoiceSearch: '',
        invoiceResults: [],
        returnForm: {
            date: new Date().toISOString().split('T')[0],
            originalInvoiceId: '',
            supplierId: '',
            warehouseId: '',
            lines: [],
        },
        async init() {
            await this.loadReturns();
            await this.loadWarehouses();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadReturns() {
            try {
                // TODO: Implement purchase return list endpoint
                // const response = await window.api.get('/purchase/returns');
                // this.returns = response.data;
            } catch (error) {
                console.error('Failed to load returns:', error);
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
        async searchInvoices() {
            if (this.invoiceSearch.length < 2) {
                this.invoiceResults = [];
                return;
            }
            try {
                const response = await window.api.get('/purchase/invoices', { search: this.invoiceSearch, status: 'posted' });
                this.invoiceResults = response.data;
            } catch (error) {
                console.error('Failed to search invoices:', error);
            }
        },
        selectInvoice(invoice) {
            this.returnForm.originalInvoiceId = invoice._id;
            this.returnForm.supplierId = invoice.supplierId;
            this.returnForm.warehouseId = invoice.warehouseId;
            this.invoiceSearch = invoice.invoiceNo;
            this.invoiceResults = [];
            
            // Load invoice lines for return
            this.returnForm.lines = invoice.lines.map(line => ({
                originalInvoiceLineId: line._id,
                itemId: line.itemId,
                itemSearch: line.itemId?.name || '',
                originalQty: line.qty,
                qty: 0,
                unitPrice: line.unitPrice,
                lineTotal: 0,
                taxAmount: line.taxAmount || 0,
                lineTotalWithTax: 0,
            }));
        },
        calculateLineTotal(index) {
            const line = this.returnForm.lines[index];
            line.lineTotal = line.qty * line.unitPrice;
            line.taxAmount = (line.lineTotal * (line.taxRate || 0)) / 100;
            line.lineTotalWithTax = line.lineTotal + line.taxAmount;
        },
        removeLine(index) {
            this.returnForm.lines.splice(index, 1);
        },
        calculateGrandTotal() {
            return this.returnForm.lines.reduce((sum, line) => sum + (line.lineTotalWithTax || 0), 0);
        },
        showReturnForm() {
            this.returnForm = {
                date: new Date().toISOString().split('T')[0],
                originalInvoiceId: '',
                supplierId: '',
                warehouseId: '',
                lines: [],
            };
            this.showForm = true;
        },
        closeReturnForm() {
            this.showForm = false;
        },
        async saveReturn() {
            try {
                const lines = this.returnForm.lines
                    .filter(line => line.qty > 0)
                    .map(line => ({
                        originalInvoiceLineId: line.originalInvoiceLineId,
                        itemId: line.itemId?._id || line.itemId,
                        qty: line.qty,
                        unitPrice: line.unitPrice,
                        lineTotal: line.lineTotal,
                        taxAmount: line.taxAmount,
                        lineTotalWithTax: line.lineTotalWithTax,
                    }));

                await window.api.post('/purchase/returns', {
                    ...this.returnForm,
                    lines,
                });
                this.closeReturnForm();
                await this.loadReturns();
                alert('Return saved successfully');
            } catch (error) {
                console.error('Failed to save return:', error);
                alert('Failed to save return: ' + error.message);
            }
        },
        async postReturn(returnItem) {
            if (!confirm('Post this return? This will reverse stock and GL entries.')) return;
            try {
                // TODO: Implement post return endpoint
                // await window.api.post(`/purchase/returns/${returnItem._id}/post`);
                await this.loadReturns();
                alert('Return posted successfully');
            } catch (error) {
                console.error('Failed to post return:', error);
                alert('Failed to post return: ' + error.message);
            }
        },
        viewReturn(returnItem) {
            alert('View return: ' + returnItem.returnNo);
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

