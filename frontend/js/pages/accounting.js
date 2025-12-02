// Accounting page
export function renderAccounting() {
  return `
    <div class="accounting-page" x-data="pageData">
      <div class="page-header">
        <h1>Accounting</h1>
        <div class="page-actions">
          <select x-model="activeTab" @change="loadData()" class="form-select">
            <option value="coa">Chart of Accounts</option>
            <option value="vouchers">Vouchers</option>
            <option value="ledger">Ledger</option>
          </select>
          <button class="btn btn-primary" @click="showForm()">+ New</button>
        </div>
      </div>

      <!-- Chart of Accounts Tab -->
      <div x-show="activeTab === 'coa'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Type</th>
                <th>Balance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="account in accounts" :key="account._id">
                <tr>
                  <td x-text="account.code"></td>
                  <td x-text="account.name"></td>
                  <td>
                    <span class="badge badge-info" x-text="account.type"></span>
                  </td>
                  <td x-text="formatCurrency(account.balance || 0)"></td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="viewLedger(account)">Ledger</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="accounts.length === 0">
                <td colspan="5" class="text-center">No accounts found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Vouchers Tab -->
      <div x-show="activeTab === 'vouchers'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Voucher No</th>
                <th>Date</th>
                <th>Type</th>
                <th>Debit</th>
                <th>Credit</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="voucher in vouchers" :key="voucher._id">
                <tr>
                  <td x-text="voucher.voucherNo"></td>
                  <td x-text="formatDate(voucher.date)"></td>
                  <td x-text="voucher.type"></td>
                  <td x-text="formatCurrency(voucher.totalDebit)"></td>
                  <td x-text="formatCurrency(voucher.totalCredit)"></td>
                  <td>
                    <span class="badge" :class="voucher.status === 'posted' ? 'badge-success' : 'badge-warning'" x-text="voucher.status"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-primary" x-show="voucher.status === 'draft'" @click="postVoucher(voucher)">Post</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="vouchers.length === 0">
                <td colspan="7" class="text-center">No vouchers found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Ledger Tab -->
      <div x-show="activeTab === 'ledger'" class="card">
        <div class="form-row" style="margin-bottom: 1rem;">
          <div class="form-group">
            <label>Account</label>
            <select x-model="selectedAccountId" @change="loadLedger()">
              <option value="">Select Account</option>
              <template x-for="account in accounts" :key="account._id">
                <option :value="account._id" x-text="account.code + ' - ' + account.name"></option>
              </template>
            </select>
          </div>
          <div class="form-group">
            <label>From Date</label>
            <input type="date" x-model="ledgerFilters.fromDate" @change="loadLedger()">
          </div>
          <div class="form-group">
            <label>To Date</label>
            <input type="date" x-model="ledgerFilters.toDate" @change="loadLedger()">
          </div>
        </div>
        <div class="table-container" x-show="ledgerEntries.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Debit</th>
                <th>Credit</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="entry in ledgerEntries" :key="entry._id">
                <tr>
                  <td x-text="formatDate(entry.date)"></td>
                  <td x-text="entry.description"></td>
                  <td x-text="formatCurrency(entry.debit || 0)"></td>
                  <td x-text="formatCurrency(entry.credit || 0)"></td>
                  <td x-text="formatCurrency(entry.balance || 0)"></td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
        <div x-show="ledgerEntries.length === 0 && selectedAccountId" class="text-center">
          <p>No ledger entries found</p>
        </div>
      </div>

      <!-- Voucher Form Modal -->
      <div class="modal" x-show="showForm" @click.away="closeForm()">
        <div class="modal-content modal-large" @click.stop>
          <div class="modal-header">
            <h2>New Voucher</h2>
            <button class="modal-close" @click="closeForm()">×</button>
          </div>
          <form @submit.prevent="saveVoucher()">
            <div class="form-row">
              <div class="form-group">
                <label>Type *</label>
                <select x-model="voucherForm.type" required>
                  <option value="journal">Journal</option>
                  <option value="payment">Payment</option>
                  <option value="receipt">Receipt</option>
                  <option value="contra">Contra</option>
                </select>
              </div>
              <div class="form-group">
                <label>Date *</label>
                <input type="date" x-model="voucherForm.date" required>
              </div>
              <div class="form-group">
                <label>Reference</label>
                <input type="text" x-model="voucherForm.reference">
              </div>
            </div>

            <div class="invoice-lines">
              <h3>Entries</h3>
              <div class="table-container">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Account</th>
                      <th>Description</th>
                      <th>Debit</th>
                      <th>Credit</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <template x-for="(line, index) in voucherForm.lines" :key="index">
                      <tr>
                        <td>
                          <select x-model="line.accountId" required>
                            <option value="">Select Account</option>
                            <template x-for="account in accounts" :key="account._id">
                              <option :value="account._id" x-text="account.code + ' - ' + account.name"></option>
                            </template>
                          </select>
                        </td>
                        <td><input type="text" x-model="line.description"></td>
                        <td><input type="number" x-model="line.debit" @input="calculateTotals()" min="0" step="0.01"></td>
                        <td><input type="number" x-model="line.credit" @input="calculateTotals()" min="0" step="0.01"></td>
                        <td><button type="button" class="btn btn-sm btn-danger" @click="removeVoucherLine(index)">Remove</button></td>
                      </tr>
                    </template>
                  </tbody>
                </table>
              </div>
              <button type="button" class="btn btn-secondary" @click="addVoucherLine()">+ Add Entry</button>
            </div>

            <div class="invoice-totals">
              <div class="total-row">
                <span>Total Debit:</span>
                <span x-text="formatCurrency(voucherForm.totalDebit)"></span>
              </div>
              <div class="total-row">
                <span>Total Credit:</span>
                <span x-text="formatCurrency(voucherForm.totalCredit)"></span>
              </div>
              <div class="total-row" :class="voucherForm.totalDebit !== voucherForm.totalCredit ? 'text-danger' : 'text-success'">
                <span>Difference:</span>
                <span x-text="formatCurrency(voucherForm.totalDebit - voucherForm.totalCredit)"></span>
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

export function accountingPageData() {
  return {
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
    async loadData() {
      if (this.activeTab === 'vouchers') {
        await this.loadVouchers();
      }
    },
    async loadAccounts() {
      try {
        const response = await window.api.get('/accounting/accounts');
        this.accounts = response.data || [];
      } catch (error) {
        console.error('Failed to load accounts:', error);
        this.accounts = [];
      }
    },
    async loadVouchers() {
      try {
        const response = await window.api.get('/accounting/vouchers');
        this.vouchers = response.data || [];
      } catch (error) {
        console.error('Failed to load vouchers:', error);
        this.vouchers = [];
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
        this.ledgerEntries = response.data || [];
      } catch (error) {
        console.error('Failed to load ledger:', error);
        this.ledgerEntries = [];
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
      this.voucherForm.totalDebit = this.voucherForm.lines.reduce((sum, line) => sum + (parseFloat(line.debit) || 0) * 100, 0);
      this.voucherForm.totalCredit = this.voucherForm.lines.reduce((sum, line) => sum + (parseFloat(line.credit) || 0) * 100, 0);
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
        alert('Failed to save voucher: ' + (error.message || 'Unknown error'));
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
        alert('Failed to post voucher: ' + (error.message || 'Unknown error'));
      }
    },
    viewLedger(account) {
      this.activeTab = 'ledger';
      this.selectedAccountId = account._id;
      this.loadLedger();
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

