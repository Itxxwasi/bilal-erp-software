// Bank page
export function renderBank() {
  return `
    <div class="bank-page" x-data="pageData">
      <div class="page-header">
        <h1>Bank</h1>
        <div class="page-actions">
          <select x-model="activeTab" @change="loadData()" class="form-select">
            <option value="accounts">Bank Accounts</option>
            <option value="reconciliation">Reconciliation</option>
          </select>
          <button class="btn btn-primary" @click="showForm()">+ New Account</button>
        </div>
      </div>

      <!-- Bank Accounts Tab -->
      <div x-show="activeTab === 'accounts'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Account No</th>
                <th>Account Name</th>
                <th>Bank Name</th>
                <th>Type</th>
                <th>Balance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="account in accounts" :key="account._id">
                <tr>
                  <td x-text="account.accountNo"></td>
                  <td x-text="account.accountName"></td>
                  <td x-text="account.bankName"></td>
                  <td x-text="account.accountType"></td>
                  <td x-text="formatCurrency(account.balance || 0)"></td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="reconcileAccount(account)">Reconcile</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="accounts.length === 0">
                <td colspan="6" class="text-center">No bank accounts found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Reconciliation Tab -->
      <div x-show="activeTab === 'reconciliation'" class="card">
        <div class="form-row" style="margin-bottom: 1rem;">
          <div class="form-group">
            <label>Bank Account</label>
            <select x-model="selectedAccountId" @change="loadReconciliation()">
              <option value="">Select Account</option>
              <template x-for="account in accounts" :key="account._id">
                <option :value="account._id" x-text="account.accountName"></option>
              </template>
            </select>
          </div>
          <div class="form-group">
            <label>From Date</label>
            <input type="date" x-model="reconciliationFilters.fromDate" @change="loadReconciliation()">
          </div>
          <div class="form-group">
            <label>To Date</label>
            <input type="date" x-model="reconciliationFilters.toDate" @change="loadReconciliation()">
          </div>
        </div>

        <div class="reconciliation-container">
          <div class="reconciliation-section">
            <h3>Unmatched Bank Transactions</h3>
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Reference</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <template x-for="tx in unmatchedTransactions" :key="tx._id">
                    <tr>
                      <td x-text="formatDate(tx.date)"></td>
                      <td x-text="tx.description || '-'"></td>
                      <td x-text="formatCurrency(tx.amount)"></td>
                      <td x-text="tx.reference || '-'"></td>
                      <td>
                        <button class="btn btn-sm btn-primary" @click="matchTransaction(tx)">Match</button>
                      </td>
                    </tr>
                  </template>
                  <tr x-show="unmatchedTransactions.length === 0">
                    <td colspan="5" class="text-center">No unmatched transactions</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Account Form Modal -->
      <div class="modal" x-show="showForm" @click.away="closeForm()">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2>New Bank Account</h2>
            <button class="modal-close" @click="closeForm()">×</button>
          </div>
          <form @submit.prevent="saveAccount()">
            <div class="form-grid">
              <div class="form-group">
                <label>Account No *</label>
                <input type="text" x-model="accountForm.accountNo" required>
              </div>
              <div class="form-group">
                <label>Account Name *</label>
                <input type="text" x-model="accountForm.accountName" required>
              </div>
              <div class="form-group">
                <label>Bank Name *</label>
                <input type="text" x-model="accountForm.bankName" required>
              </div>
              <div class="form-group">
                <label>Branch</label>
                <input type="text" x-model="accountForm.branch">
              </div>
              <div class="form-group">
                <label>IFSC Code</label>
                <input type="text" x-model="accountForm.ifscCode">
              </div>
              <div class="form-group">
                <label>Account Type *</label>
                <select x-model="accountForm.accountType" required>
                  <option value="current">Current</option>
                  <option value="savings">Savings</option>
                  <option value="fixed">Fixed Deposit</option>
                </select>
              </div>
              <div class="form-group">
                <label>Opening Balance (cents)</label>
                <input type="number" x-model="accountForm.openingBalance" min="0">
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeForm()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

export function bankPageData() {
  return {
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
    async loadData() {
      if (this.activeTab === 'reconciliation' && this.selectedAccountId) {
        await this.loadReconciliation();
      }
    },
    async loadAccounts() {
      try {
        const response = await window.api.get('/bank/accounts');
        this.accounts = response.data || [];
      } catch (error) {
        console.error('Failed to load accounts:', error);
        this.accounts = [];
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
        this.unmatchedTransactions = response.data || [];
      } catch (error) {
        console.error('Failed to load reconciliation:', error);
        this.unmatchedTransactions = [];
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
        alert('Failed to save account: ' + (error.message || 'Unknown error'));
      }
    },
    reconcileAccount(account) {
      this.activeTab = 'reconciliation';
      this.selectedAccountId = account._id;
      this.loadReconciliation();
    },
    matchTransaction(tx) {
      alert('Match transaction: ' + tx._id);
    },
    formatCurrency(amount) {
      if (!amount) return '$0.00';
      return '$' + (amount / 100).toFixed(2);
    },
    formatDate(dateString) {
      if (!dateString) return '';
      return new Date(dateString).toLocaleDateString();
    },
  };
}

