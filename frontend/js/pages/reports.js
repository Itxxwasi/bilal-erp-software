// Reports page
export function renderReports() {
  return `
    <div class="reports-page" x-data="pageData">
      <div class="page-header">
        <h1>Reports</h1>
      </div>

      <div class="reports-grid">
        <!-- Financial Reports -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Financial Reports</h2>
          </div>
          <div class="report-list">
            <div class="report-item" @click="generateReport('trial-balance')">
              <h3>Trial Balance</h3>
              <p>View trial balance for a period</p>
            </div>
            <div class="report-item" @click="generateReport('profit-loss')">
              <h3>Profit & Loss</h3>
              <p>Income statement report</p>
            </div>
            <div class="report-item" @click="generateReport('balance-sheet')">
              <h3>Balance Sheet</h3>
              <p>Financial position report</p>
            </div>
          </div>
        </div>

        <!-- Operational Reports -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Operational Reports</h2>
          </div>
          <div class="report-list">
            <div class="report-item" @click="generateReport('sales')">
              <h3>Sales Report</h3>
              <p>Sales by period, customer, item</p>
            </div>
            <div class="report-item" @click="generateReport('purchase')">
              <h3>Purchase Report</h3>
              <p>Purchases by period, supplier, item</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Report Filters Modal -->
      <div class="modal" x-show="showFilters" @click.away="closeFilters()">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2 x-text="currentReport + ' Report'"></h2>
            <button class="modal-close" @click="closeFilters()">×</button>
          </div>
          <form @submit.prevent="runReport()">
            <div class="form-grid">
              <div class="form-group">
                <label>From Date</label>
                <input type="date" x-model="reportFilters.fromDate">
              </div>
              <div class="form-group">
                <label>To Date</label>
                <input type="date" x-model="reportFilters.toDate">
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeFilters()">Cancel</button>
              <button type="submit" class="btn btn-primary">Generate Report</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Report Results -->
      <div class="card" x-show="reportResults" style="margin-top: 2rem;">
        <div class="card-header">
          <h2 class="card-title" x-text="currentReport + ' Report Results'"></h2>
          <button class="btn btn-sm btn-secondary" @click="exportReport()">Export</button>
        </div>
        <div id="report-results">
          <!-- Report results will be displayed here -->
        </div>
      </div>
    </div>
  `;
}

export function reportsPageData() {
  return {
    showFilters: false,
    currentReport: '',
    reportResults: null,
    reportFilters: {
      fromDate: '',
      toDate: '',
      customerId: '',
      supplierId: '',
    },
    async init() {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      this.reportFilters.fromDate = firstDay.toISOString().split('T')[0];
      this.reportFilters.toDate = lastDay.toISOString().split('T')[0];
    },
    generateReport(reportType) {
      this.currentReport = reportType;
      this.showFilters = true;
    },
    closeFilters() {
      this.showFilters = false;
    },
    async runReport() {
      try {
        let endpoint = '';
        const params = {};
        
        if (this.reportFilters.fromDate) params.fromDate = this.reportFilters.fromDate;
        if (this.reportFilters.toDate) params.toDate = this.reportFilters.toDate;
        
        if (this.currentReport === 'trial-balance') {
          endpoint = '/reports/trial-balance';
        } else if (this.currentReport === 'profit-loss') {
          endpoint = '/reports/profit-loss';
        } else if (this.currentReport === 'balance-sheet') {
          endpoint = '/reports/balance-sheet';
          if (this.reportFilters.toDate) params.asOfDate = this.reportFilters.toDate;
        } else if (this.currentReport === 'sales') {
          endpoint = '/reports/sales';
          if (this.reportFilters.customerId) params.customerId = this.reportFilters.customerId;
        } else if (this.currentReport === 'purchase') {
          endpoint = '/reports/purchase';
          if (this.reportFilters.supplierId) params.supplierId = this.reportFilters.supplierId;
        }

        const response = await window.api.get(endpoint, params);
        this.reportResults = response.data;
        this.showFilters = false;
        this.displayReportResults();
      } catch (error) {
        console.error('Failed to generate report:', error);
        alert('Failed to generate report: ' + (error.message || 'Unknown error'));
      }
    },
    displayReportResults() {
      const resultsEl = document.getElementById('report-results');
      if (!resultsEl) return;

      if (this.currentReport === 'trial-balance') {
        this.displayTrialBalance(resultsEl);
      } else if (this.currentReport === 'profit-loss') {
        this.displayProfitLoss(resultsEl);
      } else if (this.currentReport === 'balance-sheet') {
        this.displayBalanceSheet(resultsEl);
      } else if (this.currentReport === 'sales') {
        this.displaySalesReport(resultsEl);
      } else if (this.currentReport === 'purchase') {
        this.displayPurchaseReport(resultsEl);
      }
    },
    displayTrialBalance(el) {
      const data = this.reportResults;
      let html = '<div class="table-container"><table class="table"><thead><tr><th>Account</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead><tbody>';
      if (Array.isArray(data)) {
        data.forEach(item => {
          html += `<tr>
            <td>${item.account?.code || ''} - ${item.account?.name || ''}</td>
            <td>${this.formatCurrency(item.debit || 0)}</td>
            <td>${this.formatCurrency(item.credit || 0)}</td>
            <td>${this.formatCurrency(item.balance || 0)}</td>
          </tr>`;
        });
      }
      html += '</tbody></table></div>';
      el.innerHTML = html;
    },
    displayProfitLoss(el) {
      const data = this.reportResults;
      let html = '<div class="report-summary"><div class="summary-row"><span>Revenue:</span><span>' + this.formatCurrency(data.revenue || 0) + '</span></div>';
      html += '<div class="summary-row"><span>Expenses:</span><span>' + this.formatCurrency(data.expenses || 0) + '</span></div>';
      html += '<div class="summary-row summary-row-total"><span>Net Profit:</span><span>' + this.formatCurrency(data.netProfit || 0) + '</span></div></div>';
      el.innerHTML = html;
    },
    displayBalanceSheet(el) {
      const data = this.reportResults;
      let html = '<div class="balance-sheet"><div class="bs-section"><h3>Assets</h3><div class="table-container"><table class="table"><thead><tr><th>Account</th><th>Balance</th></tr></thead><tbody>';
      if (data.assets && Array.isArray(data.assets)) {
        data.assets.forEach(asset => {
          html += `<tr><td>${asset.code || ''} - ${asset.name || ''}</td><td>${this.formatCurrency(asset.balance || 0)}</td></tr>`;
        });
      }
      html += `<tr><td><strong>Total Assets</strong></td><td><strong>${this.formatCurrency(data.totalAssets || 0)}</strong></td></tr>`;
      html += '</tbody></table></div></div>';

      html += '<div class="bs-section"><h3>Liabilities</h3><div class="table-container"><table class="table"><thead><tr><th>Account</th><th>Balance</th></tr></thead><tbody>';
      if (data.liabilities && Array.isArray(data.liabilities)) {
        data.liabilities.forEach(liability => {
          html += `<tr><td>${liability.code || ''} - ${liability.name || ''}</td><td>${this.formatCurrency(liability.balance || 0)}</td></tr>`;
        });
      }
      html += `<tr><td><strong>Total Liabilities</strong></td><td><strong>${this.formatCurrency(data.totalLiabilities || 0)}</strong></td></tr>`;
      html += '</tbody></table></div></div>';

      html += '<div class="bs-section"><h3>Equity</h3><div class="table-container"><table class="table"><thead><tr><th>Account</th><th>Balance</th></tr></thead><tbody>';
      if (data.equity && Array.isArray(data.equity)) {
        data.equity.forEach(equity => {
          html += `<tr><td>${equity.code || ''} - ${equity.name || ''}</td><td>${this.formatCurrency(equity.balance || 0)}</td></tr>`;
        });
      }
      html += `<tr><td><strong>Total Equity</strong></td><td><strong>${this.formatCurrency(data.totalEquity || 0)}</strong></td></tr>`;
      html += '</tbody></table></div></div></div>';
      el.innerHTML = html;
    },
    displaySalesReport(el) {
      const data = this.reportResults;
      let html = '<div class="report-summary"><div class="summary-row"><span>Total Invoices:</span><span>' + (data.summary?.count || 0) + '</span></div>';
      html += '<div class="summary-row"><span>Total Sales:</span><span>' + this.formatCurrency(data.summary?.totalSales || 0) + '</span></div>';
      html += '<div class="summary-row"><span>Net Sales:</span><span>' + this.formatCurrency(data.summary?.netSales || 0) + '</span></div></div>';
      html += '<div class="table-container" style="margin-top: 1rem;"><table class="table"><thead><tr><th>Invoice No</th><th>Date</th><th>Customer</th><th>Amount</th></tr></thead><tbody>';
      if (data.invoices && Array.isArray(data.invoices)) {
        data.invoices.forEach(inv => {
          html += `<tr>
            <td>${inv.invoiceNo || ''}</td>
            <td>${this.formatDate(inv.date)}</td>
            <td>${inv.customerId?.name || 'N/A'}</td>
            <td>${this.formatCurrency(inv.grandTotal || 0)}</td>
          </tr>`;
        });
      }
      html += '</tbody></table></div>';
      el.innerHTML = html;
    },
    displayPurchaseReport(el) {
      const data = this.reportResults;
      let html = '<div class="report-summary"><div class="summary-row"><span>Total Invoices:</span><span>' + (data.summary?.count || 0) + '</span></div>';
      html += '<div class="summary-row"><span>Total Purchases:</span><span>' + this.formatCurrency(data.summary?.totalPurchases || 0) + '</span></div>';
      html += '<div class="summary-row"><span>Net Purchases:</span><span>' + this.formatCurrency(data.summary?.netPurchases || 0) + '</span></div></div>';
      html += '<div class="table-container" style="margin-top: 1rem;"><table class="table"><thead><tr><th>Invoice No</th><th>Date</th><th>Supplier</th><th>Amount</th></tr></thead><tbody>';
      if (data.invoices && Array.isArray(data.invoices)) {
        data.invoices.forEach(inv => {
          html += `<tr>
            <td>${inv.invoiceNo || ''}</td>
            <td>${this.formatDate(inv.date)}</td>
            <td>${inv.supplierId?.name || 'N/A'}</td>
            <td>${this.formatCurrency(inv.grandTotal || 0)}</td>
          </tr>`;
        });
      }
      html += '</tbody></table></div>';
      el.innerHTML = html;
    },
    exportReport() {
      alert('Export functionality to be implemented');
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

