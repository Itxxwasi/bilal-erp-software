// Dashboard page with tabs
export function renderDashboard() {
  return `
    <div class="dashboard" x-data="pageData">
      <div class="page-header">
        <h1>Dashboard</h1>
        <div class="page-actions">
          <button class="btn btn-refresh btn-sm" @click="refreshDashboard()">🔄 Refresh</button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button class="tab-btn" :class="{ active: activeTab === 'dashboard' }" @click="activeTab = 'dashboard'">Dashboard</button>
        <button class="tab-btn" :class="{ active: activeTab === 'opening' }" @click="activeTab = 'opening'; loadOpeningData()">Opening Balance</button>
      </div>

      <!-- Dashboard Tab -->
      <div x-show="activeTab === 'dashboard'" class="tab-content">
        <div class="kpi-grid">
          <div class="kpi-card">
            <h3>Total Sales (This Month)</h3>
            <p class="kpi-value" x-text="formatCurrency(dashboardData.totalSales || 0)"></p>
            <p class="kpi-subtitle" x-text="dashboardData.salesCount + ' invoices'"></p>
          </div>
          <div class="kpi-card">
            <h3>Pending Orders</h3>
            <p class="kpi-value" x-text="dashboardData.pendingOrders || 0"></p>
          </div>
          <div class="kpi-card">
            <h3>Low Stock Items</h3>
            <p class="kpi-value" x-text="dashboardData.lowStockItems || 0"></p>
          </div>
          <div class="kpi-card">
            <h3>Total Purchases (This Month)</h3>
            <p class="kpi-value" x-text="formatCurrency(dashboardData.totalPurchases || 0)"></p>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Recent Transactions</h2>
          </div>
          <div class="recent-transactions">
            <div class="transaction-section">
              <h3>Recent Sales</h3>
              <div class="table-container">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Invoice No</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <template x-for="sale in recentTransactions.sales" :key="sale._id">
                      <tr>
                        <td x-text="sale.invoiceNo"></td>
                        <td x-text="formatDate(sale.date)"></td>
                        <td x-text="sale.customerId?.name || 'N/A'"></td>
                        <td x-text="formatCurrency(sale.grandTotal)"></td>
                      </tr>
                    </template>
                    <tr x-show="!recentTransactions.sales || recentTransactions.sales.length === 0">
                      <td colspan="4" class="text-center">No recent sales</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="transaction-section">
              <h3>Recent Purchases</h3>
              <div class="table-container">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Invoice No</th>
                      <th>Date</th>
                      <th>Supplier</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <template x-for="purchase in recentTransactions.purchases" :key="purchase._id">
                      <tr>
                        <td x-text="purchase.invoiceNo"></td>
                        <td x-text="formatDate(purchase.date)"></td>
                        <td x-text="purchase.supplierId?.name || 'N/A'"></td>
                        <td x-text="formatCurrency(purchase.grandTotal)"></td>
                      </tr>
                    </template>
                    <tr x-show="!recentTransactions.purchases || recentTransactions.purchases.length === 0">
                      <td colspan="4" class="text-center">No recent purchases</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Opening Balance Tab -->
      <div x-show="activeTab === 'opening'" class="tab-content">
        <div class="form-section">
          <h3>Opening Balance</h3>
          <div class="form-row">
            <div class="form-col">
              <div class="form-group">
                <label>Type</label>
                <select x-model="openingForm.type" @change="loadOpeningData()">
                  <option value="customer">Customer Opening</option>
                  <option value="stock">Stock Opening</option>
                  <option value="cash">Cash Opening</option>
                  <option value="bank">Bank Opening</option>
                  <option value="employee">Employee Opening</option>
                  <option value="item">Item Opening</option>
                </select>
              </div>
              <div class="form-group">
                <label>Date</label>
                <input type="date" x-model="openingForm.date" required>
              </div>
            </div>
            <div class="form-col">
              <div class="form-group" x-show="openingForm.type === 'customer'">
                <label>Customer</label>
                <select x-model="openingForm.customerId">
                  <option value="">Select Customer</option>
                  <template x-for="customer in customers" :key="customer._id">
                    <option :value="customer._id" x-text="customer.name"></option>
                  </template>
                </select>
              </div>
              <div class="form-group" x-show="openingForm.type === 'stock'">
                <label>Item</label>
                <select x-model="openingForm.itemId">
                  <option value="">Select Item</option>
                  <template x-for="item in items" :key="item._id">
                    <option :value="item._id" x-text="item.name"></option>
                  </template>
                </select>
              </div>
              <div class="form-group" x-show="openingForm.type === 'bank'">
                <label>Bank</label>
                <select x-model="openingForm.bankId">
                  <option value="">Select Bank</option>
                  <template x-for="bank in banks" :key="bank._id">
                    <option :value="bank._id" x-text="bank.name"></option>
                  </template>
                </select>
              </div>
              <div class="form-group">
                <label>Amount</label>
                <input type="number" x-model="openingForm.amount" min="0" step="0.01" required>
              </div>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-save" @click="saveOpeningBalance()">Save</button>
            <button class="btn btn-cancel" @click="clearOpeningForm()">Clear</button>
          </div>
        </div>

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Reference</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="opening in openingBalances" :key="opening._id">
                <tr>
                  <td x-text="formatDate(opening.date)"></td>
                  <td x-text="opening.type"></td>
                  <td x-text="opening.reference || ''"></td>
                  <td x-text="formatCurrency(opening.amount)"></td>
                  <td>
                    <button class="btn btn-edit btn-sm" @click="editOpening(opening)">Edit</button>
                    <button class="btn btn-danger btn-sm" @click="deleteOpening(opening)">Delete</button>
                  </td>
                </tr>
              </template>
              <tr x-show="openingBalances.length === 0">
                <td colspan="5" class="text-center">No opening balances found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function dashboardPageData() {
  return {
    dashboardData: {},
    recentTransactions: { sales: [], purchases: [] },
    activeTab: 'dashboard',
    openingForm: {
      type: 'customer',
      date: new Date().toISOString().split('T')[0],
      customerId: '',
      itemId: '',
      bankId: '',
      amount: 0,
    },
    openingBalances: [],
    customers: [],
    items: [],
    banks: [],
    editingOpening: null,
    
    async init() {
      await Promise.all([
        this.loadDashboardData(),
        this.loadCustomers(),
        this.loadItems(),
        this.loadBanks(),
      ]);
    },
    
    async loadDashboardData() {
      try {
        const [kpis, transactions] = await Promise.all([
          window.api.get('/dashboard/kpis'),
          window.api.get('/dashboard/transactions'),
        ]);
        this.dashboardData = kpis.data || {};
        this.recentTransactions = transactions.data || { sales: [], purchases: [] };
      } catch (error) {
        console.error('Failed to load dashboard:', error);
        this.dashboardData = {};
        this.recentTransactions = { sales: [], purchases: [] };
      }
    },
    
    async loadOpeningData() {
      try {
        const response = await window.api.get('/opening-balances', {
          params: { type: this.openingForm.type }
        });
        this.openingBalances = response.data || [];
      } catch (error) {
        console.error('Failed to load opening balances:', error);
        this.openingBalances = [];
      }
    },
    
    async loadCustomers() {
      try {
        const response = await window.api.get('/contacts', { params: { type: 'customer' } });
        this.customers = response.data || [];
      } catch (error) {
        console.error('Failed to load customers:', error);
        this.customers = [];
      }
    },
    
    async loadItems() {
      try {
        const response = await window.api.get('/items');
        this.items = response.data || [];
      } catch (error) {
        console.error('Failed to load items:', error);
        this.items = [];
      }
    },
    
    async loadBanks() {
      try {
        const response = await window.api.get('/admin/banks');
        this.banks = response.data || [];
      } catch (error) {
        console.error('Failed to load banks:', error);
        this.banks = [];
      }
    },
    
    async saveOpeningBalance() {
      try {
        const data = { ...this.openingForm };
        if (this.editingOpening) {
          await window.api.put(`/opening-balances/${this.editingOpening._id}`, data);
        } else {
          await window.api.post('/opening-balances', data);
        }
        this.clearOpeningForm();
        await this.loadOpeningData();
        alert('Opening balance saved successfully');
      } catch (error) {
        alert('Failed to save opening balance: ' + (error.message || 'Unknown error'));
      }
    },
    
    editOpening(opening) {
      this.editingOpening = opening;
      this.openingForm = {
        type: opening.type,
        date: opening.date,
        customerId: opening.customerId || '',
        itemId: opening.itemId || '',
        bankId: opening.bankId || '',
        amount: opening.amount || 0,
      };
    },
    
    async deleteOpening(opening) {
      if (!confirm('Are you sure you want to delete this opening balance?')) return;
      try {
        await window.api.delete(`/opening-balances/${opening._id}`);
        await this.loadOpeningData();
        alert('Opening balance deleted successfully');
      } catch (error) {
        alert('Failed to delete opening balance: ' + (error.message || 'Unknown error'));
      }
    },
    
    clearOpeningForm() {
      this.editingOpening = null;
      this.openingForm = {
        type: 'customer',
        date: new Date().toISOString().split('T')[0],
        customerId: '',
        itemId: '',
        bankId: '',
        amount: 0,
      };
    },
    
    async refreshDashboard() {
      await this.loadDashboardData();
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

export async function loadDashboardData() {
  try {
    const [kpis, transactions] = await Promise.all([
      api.get('/dashboard/kpis'),
      api.get('/dashboard/transactions'),
    ]);

    return {
      dashboardData: kpis.data,
      recentTransactions: transactions.data,
    };
  } catch (error) {
    console.error('Failed to load dashboard:', error);
    return {
      dashboardData: {},
      recentTransactions: { sales: [], purchases: [] },
    };
  }
}

