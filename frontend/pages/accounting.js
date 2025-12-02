// Accounting page logic
function accountingData() {
    return {
        menuOpen: false,
        activeTab: 'coa',
        accounts: [],
        vouchers: [],
        ledgerEntries: [],
        selectedAccountId: '',
        ledgerFilters: {
            fromDate: '',
            toDate: '',
        },
        showForm: false,
        voucherForm: {
            type: 'journal',
            date: new Date().toISOString().split('T')[0],
            reference: '',
            lines: [],
            totalDebit: 0,
            totalCredit: 0,
        },
        async init() {
            await this.loadAccounts();
            await this.loadData();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadData() {
            if (this.activeTab === 'vouchers') {
                await this.loadVouchers();
            }
        },
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounting/accounts');
                this.accounts = response.data;
            } catch (error) {
                console.error('Failed to load accounts:', error);
            }
        },
        async loadVouchers() {
            try {
                // TODO: Implement voucher list endpoint
                // const response = await window.api.get('/accounting/vouchers');
                // this.vouchers = response.data;
            } catch (error) {
                console.error('Failed to load vouchers:', error);
            }
        },
        async loadLedger() {
            if (!this.selectedAccountId) {
                this.ledgerEntries = [];
                return;
            }
            try {
                const params = {};
                if (this.ledgerFilters.fromDate) params.fromDate = this.ledgerFilters.fromDate;
                if (this.ledgerFilters.toDate) params.toDate = this.ledgerFilters.toDate;
                
                const response = await window.api.get(`/accounting/ledger/${this.selectedAccountId}`, params);
                this.ledgerEntries = response.data;
            } catch (error) {
                console.error('Failed to load ledger:', error);
            }
        },
        showForm() {
            this.voucherForm = {
                type: 'journal',
                date: new Date().toISOString().split('T')[0],
                reference: '',
                lines: [],
                totalDebit: 0,
                totalCredit: 0,
            };
            this.showForm = true;
        },
        closeForm() {
            this.showForm = false;
        },
        addVoucherLine() {
            this.voucherForm.lines.push({
                accountId: '',
                debit: 0,
                credit: 0,
                description: '',
            });
        },
        removeVoucherLine(index) {
            this.voucherForm.lines.splice(index, 1);
            this.calculateTotals();
        },
        calculateTotals() {
            this.voucherForm.totalDebit = this.voucherForm.lines.reduce((sum, line) => sum + (parseFloat(line.debit) || 0), 0);
            this.voucherForm.totalCredit = this.voucherForm.lines.reduce((sum, line) => sum + (parseFloat(line.credit) || 0), 0);
        },
        async saveVoucher() {
            if (this.voucherForm.totalDebit !== this.voucherForm.totalCredit) {
                alert('Debits must equal credits');
                return;
            }
            try {
                await window.api.post('/accounting/vouchers', this.voucherForm);
                this.closeForm();
                await this.loadData();
                alert('Voucher saved successfully');
            } catch (error) {
                console.error('Failed to save voucher:', error);
                alert('Failed to save voucher: ' + error.message);
            }
        },
        async postVoucher(voucher) {
            if (!confirm('Post this voucher? This will create GL entries.')) return;
            try {
                await window.api.post(`/accounting/vouchers/${voucher._id}/post`);
                await this.loadData();
                alert('Voucher posted successfully');
            } catch (error) {
                console.error('Failed to post voucher:', error);
                alert('Failed to post voucher: ' + error.message);
            }
        },
        viewLedger(account) {
            this.activeTab = 'ledger';
            this.selectedAccountId = account._id;
            this.loadLedger();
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

