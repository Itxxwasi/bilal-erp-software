// Sales page logic - separate file
function salesPageData() {
    return {
        menuOpen: false,
        invoices: [],
        warehouses: [],
        showForm: false,
        customerSearch: '',
        customerResults: [],
        invoiceForm: {
            date: new Date().toISOString().split('T')[0],
            customerId: '',
            warehouseId: '',
            salesType: 'retail',
            lines: [],
        },
        async init() {
            await this.loadInvoices();
            await this.loadWarehouses();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadInvoices() {
            try {
                const response = await window.api.get('/sales/invoices');
                this.invoices = response.data;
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
        async searchCustomers() {
            if (this.customerSearch.length < 2) {
                this.customerResults = [];
                return;
            }
            try {
                const response = await window.api.get('/contacts/search', { q: this.customerSearch, type: 'customer' });
                this.customerResults = response.data;
            } catch (error) {
                console.error('Failed to search customers:', error);
            }
        },
        selectCustomer(customer) {
            this.invoiceForm.customerId = customer._id;
            this.customerSearch = customer.name;
            this.customerResults = [];
        },
        async searchItemsForLine(index) {
            const line = this.invoiceForm.lines[index];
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
            const line = this.invoiceForm.lines[index];
            line.itemId = item._id;
            line.itemSearch = item.name;
            line.unit = item.unit;
            line.unitPrice = item.salePrice;
            line.taxRate = item.taxRate || 0;
            line.itemResults = [];
            this.calculateLineTotal(index);
        },
        addLine() {
            this.invoiceForm.lines.push({
                itemId: '',
                itemSearch: '',
                qty: 1,
                unit: 'pcs',
                unitPrice: 0,
                discount: 0,
                discountType: 'amount',
                taxRate: 0,
                lineTotal: 0,
                taxAmount: 0,
                lineTotalWithTax: 0,
                itemResults: [],
            });
        },
        removeLine(index) {
            this.invoiceForm.lines.splice(index, 1);
        },
        calculateLineTotal(index) {
            const line = this.invoiceForm.lines[index];
            line.lineTotal = (line.qty * line.unitPrice) - (line.discount || 0);
            line.taxAmount = (line.lineTotal * (line.taxRate || 0)) / 100;
            line.lineTotalWithTax = line.lineTotal + line.taxAmount;
        },
        calculateSubtotal() {
            return this.invoiceForm.lines.reduce((sum, line) => sum + (line.lineTotal || 0), 0);
        },
        calculateTaxTotal() {
            return this.invoiceForm.lines.reduce((sum, line) => sum + (line.taxAmount || 0), 0);
        },
        calculateGrandTotal() {
            return this.calculateSubtotal() + this.calculateTaxTotal();
        },
        showInvoiceForm() {
            this.invoiceForm = {
                date: new Date().toISOString().split('T')[0],
                customerId: '',
                warehouseId: '',
                salesType: 'retail',
                lines: [],
            };
            this.showForm = true;
        },
        closeInvoiceForm() {
            this.showForm = false;
        },
        async saveInvoice() {
            try {
                const lines = this.invoiceForm.lines.map(line => ({
                    itemId: line.itemId,
                    qty: line.qty,
                    unit: line.unit,
                    unitPrice: line.unitPrice,
                    discount: line.discount,
                    discountType: line.discountType,
                    taxRate: line.taxRate,
                    lineTotal: line.lineTotal,
                    taxAmount: line.taxAmount,
                    lineTotalWithTax: line.lineTotalWithTax,
                }));

                const invoiceData = {
                    ...this.invoiceForm,
                    lines,
                };

                await window.api.post('/sales/invoices', invoiceData);
                this.closeInvoiceForm();
                await this.loadInvoices();
                alert('Invoice saved successfully');
            } catch (error) {
                console.error('Failed to save invoice:', error);
                alert('Failed to save invoice: ' + error.message);
            }
        },
        async postInvoice(invoice) {
            if (!confirm('Post this invoice? This will update stock and create GL entries.')) return;
            try {
                await window.api.post(`/sales/invoices/${invoice._id}/post`);
                await this.loadInvoices();
                alert('Invoice posted successfully');
            } catch (error) {
                console.error('Failed to post invoice:', error);
                alert('Failed to post invoice: ' + error.message);
            }
        },
        viewInvoice(invoice) {
            alert('View invoice: ' + invoice.invoiceNo);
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

