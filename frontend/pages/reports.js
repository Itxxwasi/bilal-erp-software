// Reports page logic
function reportsData() {
    return {
        menuOpen: false,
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
            // Set default dates to current month
            const now = new Date();
            const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
            const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            this.reportFilters.fromDate = firstDay.toISOString().split('T')[0];
            this.reportFilters.toDate = lastDay.toISOString().split('T')[0];
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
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
                alert('Failed to generate report: ' + error.message);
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
            data.forEach(item => {
                html += `<tr>
                    <td>${item.account.code} - ${item.account.name}</td>
                    <td>${this.formatCurrency(item.debit)}</td>
                    <td>${this.formatCurrency(item.credit)}</td>
                    <td>${this.formatCurrency(item.balance)}</td>
                </tr>`;
            });
            html += '</tbody></table></div>';
            el.innerHTML = html;
        },
        displayProfitLoss(el) {
            const data = this.reportResults;
            let html = '<div class="report-summary"><div class="summary-row"><span>Revenue:</span><span>' + this.formatCurrency(data.revenue) + '</span></div>';
            html += '<div class="summary-row"><span>Expenses:</span><span>' + this.formatCurrency(data.expenses) + '</span></div>';
            html += '<div class="summary-row summary-row-total"><span>Net Profit:</span><span>' + this.formatCurrency(data.netProfit) + '</span></div></div>';
            el.innerHTML = html;
        },
        displayBalanceSheet(el) {
            const data = this.reportResults;
            let html = '<div class="balance-sheet"><div class="bs-section"><h3>Assets</h3><div class="table-container"><table class="table"><thead><tr><th>Account</th><th>Balance</th></tr></thead><tbody>';
            data.assets.forEach(asset => {
                html += `<tr><td>${asset.code} - ${asset.name}</td><td>${this.formatCurrency(asset.balance)}</td></tr>`;
            });
            html += `<tr><td><strong>Total Assets</strong></td><td><strong>${this.formatCurrency(data.totalAssets)}</strong></td></tr>`;
            html += '</tbody></table></div></div>';

            html += '<div class="bs-section"><h3>Liabilities</h3><div class="table-container"><table class="table"><thead><tr><th>Account</th><th>Balance</th></tr></thead><tbody>';
            data.liabilities.forEach(liability => {
                html += `<tr><td>${liability.code} - ${liability.name}</td><td>${this.formatCurrency(liability.balance)}</td></tr>`;
            });
            html += `<tr><td><strong>Total Liabilities</strong></td><td><strong>${this.formatCurrency(data.totalLiabilities)}</strong></td></tr>`;
            html += '</tbody></table></div></div>';

            html += '<div class="bs-section"><h3>Equity</h3><div class="table-container"><table class="table"><thead><tr><th>Account</th><th>Balance</th></tr></thead><tbody>';
            data.equity.forEach(equity => {
                html += `<tr><td>${equity.code} - ${equity.name}</td><td>${this.formatCurrency(equity.balance)}</td></tr>`;
            });
            html += `<tr><td><strong>Total Equity</strong></td><td><strong>${this.formatCurrency(data.totalEquity)}</strong></td></tr>`;
            html += '</tbody></table></div></div></div>';
            el.innerHTML = html;
        },
        displaySalesReport(el) {
            const data = this.reportResults;
            let html = '<div class="report-summary"><div class="summary-row"><span>Total Invoices:</span><span>' + data.summary.count + '</span></div>';
            html += '<div class="summary-row"><span>Total Sales:</span><span>' + this.formatCurrency(data.summary.totalSales) + '</span></div>';
            html += '<div class="summary-row"><span>Net Sales:</span><span>' + this.formatCurrency(data.summary.netSales) + '</span></div></div>';
            html += '<div class="table-container" style="margin-top: 1rem;"><table class="table"><thead><tr><th>Invoice No</th><th>Date</th><th>Customer</th><th>Amount</th></tr></thead><tbody>';
            data.invoices.forEach(inv => {
                html += `<tr>
                    <td>${inv.invoiceNo}</td>
                    <td>${this.formatDate(inv.date)}</td>
                    <td>${inv.customerId?.name || 'N/A'}</td>
                    <td>${this.formatCurrency(inv.grandTotal)}</td>
                </tr>`;
            });
            html += '</tbody></table></div>';
            el.innerHTML = html;
        },
        displayPurchaseReport(el) {
            const data = this.reportResults;
            let html = '<div class="report-summary"><div class="summary-row"><span>Total Invoices:</span><span>' + data.summary.count + '</span></div>';
            html += '<div class="summary-row"><span>Total Purchases:</span><span>' + this.formatCurrency(data.summary.totalPurchases) + '</span></div>';
            html += '<div class="summary-row"><span>Net Purchases:</span><span>' + this.formatCurrency(data.summary.netPurchases) + '</span></div></div>';
            html += '<div class="table-container" style="margin-top: 1rem;"><table class="table"><thead><tr><th>Invoice No</th><th>Date</th><th>Supplier</th><th>Amount</th></tr></thead><tbody>';
            data.invoices.forEach(inv => {
                html += `<tr>
                    <td>${inv.invoiceNo}</td>
                    <td>${this.formatDate(inv.date)}</td>
                    <td>${inv.supplierId?.name || 'N/A'}</td>
                    <td>${this.formatCurrency(inv.grandTotal)}</td>
                </tr>`;
            });
            html += '</tbody></table></div>';
            el.innerHTML = html;
        },
        exportReport() {
            alert('Export functionality to be implemented');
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

