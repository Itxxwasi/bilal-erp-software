// Bank page logic
function bankData() {
    return {
        menuOpen: false,
        activeTab: 'accounts',
        accounts: [],
        unmatchedTransactions: [],
        selectedAccountId: '',
        reconciliationFilters: {
            fromDate: '',
            toDate: '',
        },
        showForm: false,
        accountForm: {
            accountNo: '',
            accountName: '',
            bankName: '',
            branch: '',
            ifscCode: '',
            accountType: 'current',
            openingBalance: 0,
        },
        async init() {
            await this.loadAccounts();
            await this.loadData();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadData() {
            if (this.activeTab === 'reconciliation' && this.selectedAccountId) {
                await this.loadReconciliation();
            }
        },
        async loadAccounts() {
            try {
                const response = await window.api.get('/bank/accounts');
                this.accounts = response.data;
            } catch (error) {
                console.error('Failed to load accounts:', error);
            }
        },
        async loadReconciliation() {
            if (!this.selectedAccountId) {
                this.unmatchedTransactions = [];
                return;
            }
            try {
                const params = {};
                if (this.reconciliationFilters.fromDate) params.fromDate = this.reconciliationFilters.fromDate;
                if (this.reconciliationFilters.toDate) params.toDate = this.reconciliationFilters.toDate;
                
                const response = await window.api.get(`/bank/reconcile/${this.selectedAccountId}`, params);
                this.unmatchedTransactions = response.data;
            } catch (error) {
                console.error('Failed to load reconciliation:', error);
            }
        },
        showForm() {
            this.accountForm = {
                accountNo: '',
                accountName: '',
                bankName: '',
                branch: '',
                ifscCode: '',
                accountType: 'current',
                openingBalance: 0,
            };
            this.showForm = true;
        },
        closeForm() {
            this.showForm = false;
        },
        async saveAccount() {
            try {
                await window.api.post('/bank/accounts', this.accountForm);
                this.closeForm();
                await this.loadAccounts();
                alert('Account saved successfully');
            } catch (error) {
                console.error('Failed to save account:', error);
                alert('Failed to save account: ' + error.message);
            }
        },
        reconcileAccount(account) {
            this.activeTab = 'reconciliation';
            this.selectedAccountId = account._id;
            this.loadReconciliation();
        },
        matchTransaction(tx) {
            alert('Match transaction: ' + tx._id);
            // TODO: Implement matching logic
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

