// Accounts Screens - Reference Design

// Account Ledger
export function renderAccountLedger() {
    return `
        <div class="account-ledger-page" x-data="pageData">
            <div class="form-section">
                <h3>Account Ledger</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Account</label>
                            <select x-model="filterForm.accountId" @change="loadLedger()">
                                <option value="">Select Account</option>
                                <template x-for="account in accounts" :key="account._id">
                                    <option :value="account._id" x-text="account.name + ' (' + account.code + ')'"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Date From</label>
                            <input type="date" x-model="filterForm.dateFrom" @change="loadLedger()">
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Date To</label>
                            <input type="date" x-model="filterForm.dateTo" @change="loadLedger()">
                        </div>
                        <div class="form-group">
                            <button class="btn btn-action" @click="loadLedger()">🔍 Search</button>
                            <button class="btn btn-cancel" @click="exportLedger()">📥 Export</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Voucher No</th>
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
                                <td x-text="entry.voucherNo || ''"></td>
                                <td x-text="entry.description || ''"></td>
                                <td x-text="formatCurrency(entry.debit || 0)"></td>
                                <td x-text="formatCurrency(entry.credit || 0)"></td>
                                <td x-text="formatCurrency(entry.balance || 0)"></td>
                            </tr>
                        </template>
                        <tr x-show="ledgerEntries.length === 0">
                            <td colspan="6" class="text-center">No ledger entries found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function accountLedgerPageData() {
    return {
        accounts: [],
        ledgerEntries: [],
        filterForm: {
            accountId: '',
            dateFrom: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
            dateTo: new Date().toISOString().split('T')[0],
        },
        
        async init() {
            await this.loadAccounts();
            await this.loadLedger();
        },
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
            }
        },
        
        async loadLedger() {
            if (!this.filterForm.accountId) {
                this.ledgerEntries = [];
                return;
            }
            try {
                const params = {
                    accountId: this.filterForm.accountId,
                    dateFrom: this.filterForm.dateFrom,
                    dateTo: this.filterForm.dateTo,
                };
                const response = await window.api.get('/accounts/ledger', params);
                this.ledgerEntries = response.data || [];
            } catch (error) {
                console.error('Failed to load ledger:', error);
                this.ledgerEntries = [];
            }
        },
        
        exportLedger() {
            // TODO: Implement export functionality
            console.log('Export ledger');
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

// Vouchers
export function renderVouchers() {
    return `
        <div class="vouchers-page" x-data="pageData">
            <div class="page-header">
                <h1>Vouchers</h1>
                <div class="page-actions">
                    <select x-model="filterForm.type" @change="loadVouchers()">
                        <option value="">All Types</option>
                        <option value="payment">Payment</option>
                        <option value="receipt">Receipt</option>
                        <option value="journal">Journal</option>
                        <option value="contra">Contra</option>
                    </select>
                    <input type="date" x-model="filterForm.dateFrom" @change="loadVouchers()">
                    <input type="date" x-model="filterForm.dateTo" @change="loadVouchers()">
                    <button class="btn btn-action" @click="showVoucherForm()">+ New Voucher</button>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Voucher No</th>
                            <th>Type</th>
                            <th>Description</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="voucher in vouchers" :key="voucher._id">
                            <tr>
                                <td x-text="formatDate(voucher.date)"></td>
                                <td x-text="voucher.voucherNo || ''"></td>
                                <td>
                                    <span class="badge" x-text="voucher.type"></span>
                                </td>
                                <td x-text="voucher.description || ''"></td>
                                <td x-text="formatCurrency(voucher.amount || 0)"></td>
                                <td>
                                    <span class="badge" :class="voucher.posted ? 'badge-success' : 'badge-warning'">
                                        <span x-text="voucher.posted ? 'Posted' : 'Draft'"></span>
                                    </span>
                                </td>
                                <td>
                                    <button class="btn btn-edit btn-sm" @click="editVoucher(voucher)">Edit</button>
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
    `;
}

export function vouchersPageData() {
    return {
        vouchers: [],
        filterForm: {
            type: '',
            dateFrom: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
            dateTo: new Date().toISOString().split('T')[0],
        },
        
        async init() {
            await this.loadVouchers();
        },
        
        async loadVouchers() {
            try {
                const params = {};
                if (this.filterForm.type) params.type = this.filterForm.type;
                if (this.filterForm.dateFrom) params.dateFrom = this.filterForm.dateFrom;
                if (this.filterForm.dateTo) params.dateTo = this.filterForm.dateTo;
                
                const response = await window.api.get('/accounts/vouchers', params);
                this.vouchers = response.data || [];
            } catch (error) {
                console.error('Failed to load vouchers:', error);
                this.vouchers = [];
            }
        },
        
        showVoucherForm() {
            // TODO: Show voucher form modal
            console.log('Show voucher form');
        },
        
        editVoucher(voucher) {
            // TODO: Edit voucher
            console.log('Edit voucher:', voucher);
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

// Journal Entry
export function renderJournalEntry() {
    return `
        <div class="journal-entry-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Journal Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Voucher No</label>
                                    <input type="text" x-model="journalForm.voucherNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="journalForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Description</label>
                                    <input type="text" x-model="journalForm.description">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Middle Section: Entry Lines -->
                    <div class="form-section item-entry-section">
                        <div class="item-entry-grid">
                            <div class="form-group">
                                <label>Account</label>
                                <select x-model="entryLine.accountId">
                                    <option value="">Select Account</option>
                                    <template x-for="account in accounts" :key="account._id">
                                        <option :value="account._id" x-text="account.name + ' (' + account.code + ')'"></option>
                                    </template>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Description</label>
                                <input type="text" x-model="entryLine.description">
                            </div>
                            <div class="form-group">
                                <label>Debit</label>
                                <input type="number" x-model="entryLine.debit" min="0" step="0.01" @input="validateEntryLine()">
                            </div>
                            <div class="form-group">
                                <label>Credit</label>
                                <input type="number" x-model="entryLine.credit" min="0" step="0.01" @input="validateEntryLine()">
                            </div>
                        </div>
                        <button type="button" class="btn btn-action" @click="addEntryLine()">Add</button>
                    </div>
                    
                    <!-- Bottom Section: Entry Lines Table -->
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Account</th>
                                    <th>Description</th>
                                    <th>Debit</th>
                                    <th>Credit</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="(line, index) in journalLines" :key="index">
                                    <tr>
                                        <td x-text="getAccountName(line.accountId)"></td>
                                        <td x-text="line.description || ''"></td>
                                        <td x-text="formatCurrency(line.debit || 0)"></td>
                                        <td x-text="formatCurrency(line.credit || 0)"></td>
                                        <td>
                                            <button class="btn btn-danger btn-sm" @click="removeLine(index)">✖</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="journalLines.length === 0">
                                    <td colspan="5" class="text-center">No entries added</td>
                                </tr>
                                <tr class="total-row" x-show="journalLines.length > 0">
                                    <td colspan="2"><strong>Total</strong></td>
                                    <td x-text="formatCurrency(calculateTotalDebit())"></td>
                                    <td x-text="formatCurrency(calculateTotalCredit())"></td>
                                    <td>
                                        <span :class="{'text-danger': !isBalanced(), 'text-success': isBalanced()}">
                                            <span x-text="isBalanced() ? '✓ Balanced' : '✗ Not Balanced'"></span>
                                        </span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveJournal()" :disabled="!isBalanced()">💾 Save</button>
                <button class="btn btn-list" @click="showJournalList()">📋 List</button>
            </div>
        </div>
    `;
}

export function journalEntryPageData() {
    return {
        accounts: [],
        journalLines: [],
        journalForm: {
            voucherNo: '',
            date: new Date().toISOString().split('T')[0],
            description: '',
        },
        entryLine: {
            accountId: '',
            description: '',
            debit: 0,
            credit: 0,
        },
        
        async init() {
            await this.loadAccounts();
        },
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
            }
        },
        
        validateEntryLine() {
            // Ensure only one of debit or credit is filled
            if (this.entryLine.debit > 0 && this.entryLine.credit > 0) {
                this.entryLine.credit = 0;
            }
        },
        
        addEntryLine() {
            if (!this.entryLine.accountId || (!this.entryLine.debit && !this.entryLine.credit)) {
                alert('Please select account and enter debit or credit amount');
                return;
            }
            
            this.journalLines.push({
                accountId: this.entryLine.accountId,
                description: this.entryLine.description,
                debit: Math.round((this.entryLine.debit || 0) * 100),
                credit: Math.round((this.entryLine.credit || 0) * 100),
            });
            
            this.entryLine = {
                accountId: '',
                description: '',
                debit: 0,
                credit: 0,
            };
        },
        
        removeLine(index) {
            this.journalLines.splice(index, 1);
        },
        
        calculateTotalDebit() {
            return this.journalLines.reduce((sum, line) => sum + (line.debit || 0), 0) / 100;
        },
        
        calculateTotalCredit() {
            return this.journalLines.reduce((sum, line) => sum + (line.credit || 0), 0) / 100;
        },
        
        isBalanced() {
            return this.calculateTotalDebit() === this.calculateTotalCredit();
        },
        
        getAccountName(accountId) {
            const account = this.accounts.find(a => a._id === accountId);
            return account ? account.name : '';
        },
        
        async saveJournal() {
            if (!this.isBalanced()) {
                alert('Debit and Credit must be equal');
                return;
            }
            
            try {
                const data = {
                    ...this.journalForm,
                    type: 'journal',
                    lines: this.journalLines,
                };
                
                await window.api.post('/accounts/vouchers', data);
                alert('Journal entry saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save journal:', error);
                alert('Failed to save journal: ' + (error.message || 'Unknown error'));
            }
        },
        
        showJournalList() {
            // TODO: Navigate to journal list
            console.log('Show journal list');
        },
        
        clearForm() {
            this.journalForm = {
                voucherNo: '',
                date: new Date().toISOString().split('T')[0],
                description: '',
            };
            this.journalLines = [];
            this.entryLine = {
                accountId: '',
                description: '',
                debit: 0,
                credit: 0,
            };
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

// Payment Entry
export function renderPaymentEntry() {
    return `
        <div class="payment-entry-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Payment Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Voucher No</label>
                                    <input type="text" x-model="paymentForm.voucherNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="paymentForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Payment To</label>
                                    <select x-model="paymentForm.paidToAccountId">
                                        <option value="">Select Account</option>
                                        <template x-for="account in accounts" :key="account._id">
                                            <option :value="account._id" x-text="account.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Payment Mode</label>
                                    <select x-model="paymentForm.paymentMode">
                                        <option value="cash">Cash</option>
                                        <option value="bank">Bank</option>
                                        <option value="cheque">Cheque</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Amount</label>
                                    <input type="number" x-model="paymentForm.amount" min="0" step="0.01" required>
                                </div>
                                <div class="form-group">
                                    <label>Payment From</label>
                                    <select x-model="paymentForm.paidFromAccountId">
                                        <option value="">Select Account</option>
                                        <template x-for="account in accounts" :key="account._id">
                                            <option :value="account._id" x-text="account.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Reference No</label>
                                    <input type="text" x-model="paymentForm.referenceNo">
                                </div>
                                <div class="form-group">
                                    <label>Description</label>
                                    <input type="text" x-model="paymentForm.description">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-save" @click="savePayment()">💾 Save</button>
                <button class="btn btn-list" @click="showPaymentList()">📋 List</button>
            </div>
        </div>
    `;
}

export function paymentEntryPageData() {
    return {
        accounts: [],
        paymentForm: {
            voucherNo: '',
            date: new Date().toISOString().split('T')[0],
            paidToAccountId: '',
            paidFromAccountId: '',
            amount: 0,
            paymentMode: 'cash',
            referenceNo: '',
            description: '',
        },
        
        async init() {
            await this.loadAccounts();
        },
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
            }
        },
        
        async savePayment() {
            try {
                const data = {
                    ...this.paymentForm,
                    type: 'payment',
                    amount: Math.round(this.paymentForm.amount * 100),
                };
                
                await window.api.post('/accounts/vouchers', data);
                alert('Payment entry saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save payment:', error);
                alert('Failed to save payment: ' + (error.message || 'Unknown error'));
            }
        },
        
        showPaymentList() {
            // TODO: Navigate to payment list
            console.log('Show payment list');
        },
        
        clearForm() {
            this.paymentForm = {
                voucherNo: '',
                date: new Date().toISOString().split('T')[0],
                paidToAccountId: '',
                paidFromAccountId: '',
                amount: 0,
                paymentMode: 'cash',
                referenceNo: '',
                description: '',
            };
        },
    };
}

// Receipt Entry
export function renderReceiptEntry() {
    return `
        <div class="receipt-entry-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Receipt Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Voucher No</label>
                                    <input type="text" x-model="receiptForm.voucherNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="receiptForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Received From</label>
                                    <select x-model="receiptForm.receivedFromAccountId">
                                        <option value="">Select Account</option>
                                        <template x-for="account in accounts" :key="account._id">
                                            <option :value="account._id" x-text="account.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Payment Mode</label>
                                    <select x-model="receiptForm.paymentMode">
                                        <option value="cash">Cash</option>
                                        <option value="bank">Bank</option>
                                        <option value="cheque">Cheque</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Amount</label>
                                    <input type="number" x-model="receiptForm.amount" min="0" step="0.01" required>
                                </div>
                                <div class="form-group">
                                    <label>Received In</label>
                                    <select x-model="receiptForm.receivedInAccountId">
                                        <option value="">Select Account</option>
                                        <template x-for="account in accounts" :key="account._id">
                                            <option :value="account._id" x-text="account.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Reference No</label>
                                    <input type="text" x-model="receiptForm.referenceNo">
                                </div>
                                <div class="form-group">
                                    <label>Description</label>
                                    <input type="text" x-model="receiptForm.description">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveReceipt()">💾 Save</button>
                <button class="btn btn-list" @click="showReceiptList()">📋 List</button>
            </div>
        </div>
    `;
}

export function receiptEntryPageData() {
    return {
        accounts: [],
        receiptForm: {
            voucherNo: '',
            date: new Date().toISOString().split('T')[0],
            receivedFromAccountId: '',
            receivedInAccountId: '',
            amount: 0,
            paymentMode: 'cash',
            referenceNo: '',
            description: '',
        },
        
        async init() {
            await this.loadAccounts();
        },
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
            }
        },
        
        async saveReceipt() {
            try {
                const data = {
                    ...this.receiptForm,
                    type: 'receipt',
                    amount: Math.round(this.receiptForm.amount * 100),
                };
                
                await window.api.post('/accounts/vouchers', data);
                alert('Receipt entry saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save receipt:', error);
                alert('Failed to save receipt: ' + (error.message || 'Unknown error'));
            }
        },
        
        showReceiptList() {
            // TODO: Navigate to receipt list
            console.log('Show receipt list');
        },
        
        clearForm() {
            this.receiptForm = {
                voucherNo: '',
                date: new Date().toISOString().split('T')[0],
                receivedFromAccountId: '',
                receivedInAccountId: '',
                amount: 0,
                paymentMode: 'cash',
                referenceNo: '',
                description: '',
            };
        },
    };
}

// Contra Entry
export function renderContraEntry() {
    return `
        <div class="contra-entry-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Contra Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Voucher No</label>
                                    <input type="text" x-model="contraForm.voucherNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="contraForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>From Account</label>
                                    <select x-model="contraForm.fromAccountId">
                                        <option value="">Select Account</option>
                                        <template x-for="account in accounts" :key="account._id">
                                            <option :value="account._id" x-text="account.name"></option>
                                        </template>
                                    </select>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>To Account</label>
                                    <select x-model="contraForm.toAccountId">
                                        <option value="">Select Account</option>
                                        <template x-for="account in accounts" :key="account._id">
                                            <option :value="account._id" x-text="account.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Amount</label>
                                    <input type="number" x-model="contraForm.amount" min="0" step="0.01" required>
                                </div>
                                <div class="form-group">
                                    <label>Description</label>
                                    <input type="text" x-model="contraForm.description">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveContra()">💾 Save</button>
                <button class="btn btn-list" @click="showContraList()">📋 List</button>
            </div>
        </div>
    `;
}

export function contraEntryPageData() {
    return {
        accounts: [],
        contraForm: {
            voucherNo: '',
            date: new Date().toISOString().split('T')[0],
            fromAccountId: '',
            toAccountId: '',
            amount: 0,
            description: '',
        },
        
        async init() {
            await this.loadAccounts();
        },
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
            }
        },
        
        async saveContra() {
            try {
                const data = {
                    ...this.contraForm,
                    type: 'contra',
                    amount: Math.round(this.contraForm.amount * 100),
                };
                
                await window.api.post('/accounts/vouchers', data);
                alert('Contra entry saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save contra:', error);
                alert('Failed to save contra: ' + (error.message || 'Unknown error'));
            }
        },
        
        showContraList() {
            // TODO: Navigate to contra list
            console.log('Show contra list');
        },
        
        clearForm() {
            this.contraForm = {
                voucherNo: '',
                date: new Date().toISOString().split('T')[0],
                fromAccountId: '',
                toAccountId: '',
                amount: 0,
                description: '',
            };
        },
    };
}

// Account Group
export function renderAccountGroup() {
    return `
        <div class="account-group-page" x-data="pageData">
            <div class="form-section">
                <h3>Account Group</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>Code</label>
                        <input type="text" x-model="groupForm.code" readonly class="readonly-field">
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" x-model="groupForm.name" required>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="groupForm.active" checked>
                            Active
                        </label>
                    </div>
                    <div class="form-group">
                        <button class="btn btn-save" @click="saveGroup()">Save</button>
                    </div>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" class="search-input" placeholder="Search" x-model="searchQuery" @input="searchGroups()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Active</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="group in filteredGroups" :key="group._id">
                            <tr>
                                <td x-text="group.code || ''"></td>
                                <td x-text="group.name"></td>
                                <td>
                                    <span x-text="group.active ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editGroup(group)">Edit</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredGroups.length === 0">
                            <td colspan="4" class="text-center">No account groups found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function accountGroupPageData() {
    return {
        groups: [],
        filteredGroups: [],
        searchQuery: '',
        editingGroup: null,
        groupForm: {
            code: '',
            name: '',
            active: true,
        },
        
        async init() {
            await this.loadGroups();
        },
        
        async loadGroups() {
            try {
                const response = await window.api.get('/accounts/groups');
                this.groups = response.data || [];
                this.filteredGroups = this.groups;
            } catch (error) {
                console.error('Failed to load account groups:', error);
                this.groups = [];
                this.filteredGroups = [];
            }
        },
        
        searchGroups() {
            if (!this.searchQuery) {
                this.filteredGroups = this.groups;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredGroups = this.groups.filter(g => 
                g.name?.toLowerCase().includes(query) ||
                g.code?.toString().includes(query)
            );
        },
        
        async saveGroup() {
            try {
                const data = { ...this.groupForm };
                if (this.editingGroup) {
                    await window.api.put(`/accounts/groups/${this.editingGroup._id}`, data);
                } else {
                    await window.api.post('/accounts/groups', data);
                }
                this.clearForm();
                await this.loadGroups();
                alert('Account group saved successfully');
            } catch (error) {
                alert('Failed to save account group: ' + (error.message || 'Unknown error'));
            }
        },
        
        editGroup(group) {
            this.editingGroup = group;
            this.groupForm = {
                code: group.code || '',
                name: group.name || '',
                active: group.active !== false,
            };
        },
        
        clearForm() {
            this.editingGroup = null;
            this.groupForm = {
                code: '',
                name: '',
                active: true,
            };
        },
    };
}

// Account Categories
export function renderAccountCategories() {
    return `
        <div class="account-categories-page" x-data="pageData">
            <div class="form-section">
                <h3>Account Categories</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label>Code</label>
                        <input type="text" x-model="categoryForm.code" readonly class="readonly-field">
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" x-model="categoryForm.name" required>
                    </div>
                    <div class="form-group">
                        <label>Group</label>
                        <select x-model="categoryForm.groupId" required>
                            <option value="">Select Group</option>
                            <template x-for="group in groups" :key="group._id">
                                <option :value="group._id" x-text="group.name"></option>
                            </template>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="categoryForm.active" checked>
                            Active
                        </label>
                    </div>
                    <div class="form-group">
                        <button class="btn btn-save" @click="saveCategory()">Save</button>
                    </div>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" class="search-input" placeholder="Search" x-model="searchQuery" @input="searchCategories()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Group</th>
                            <th>Active</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="category in filteredCategories" :key="category._id">
                            <tr>
                                <td x-text="category.code || ''"></td>
                                <td x-text="category.name"></td>
                                <td x-text="category.group?.name || ''"></td>
                                <td>
                                    <span x-text="category.active ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editCategory(category)">Edit</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredCategories.length === 0">
                            <td colspan="5" class="text-center">No account categories found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function accountCategoriesPageData() {
    return {
        categories: [],
        filteredCategories: [],
        groups: [],
        searchQuery: '',
        editingCategory: null,
        categoryForm: {
            code: '',
            name: '',
            groupId: '',
            active: true,
        },
        
        async init() {
            await Promise.all([
                this.loadCategories(),
                this.loadGroups(),
            ]);
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/accounts/categories');
                this.categories = response.data || [];
                this.filteredCategories = this.categories;
            } catch (error) {
                console.error('Failed to load account categories:', error);
                this.categories = [];
                this.filteredCategories = [];
            }
        },
        
        async loadGroups() {
            try {
                const response = await window.api.get('/accounts/groups');
                this.groups = response.data || [];
            } catch (error) {
                console.error('Failed to load account groups:', error);
                this.groups = [];
            }
        },
        
        searchCategories() {
            if (!this.searchQuery) {
                this.filteredCategories = this.categories;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredCategories = this.categories.filter(c => 
                c.name?.toLowerCase().includes(query) ||
                c.code?.toString().includes(query)
            );
        },
        
        async saveCategory() {
            try {
                const data = { ...this.categoryForm };
                if (this.editingCategory) {
                    await window.api.put(`/accounts/categories/${this.editingCategory._id}`, data);
                } else {
                    await window.api.post('/accounts/categories', data);
                }
                this.clearForm();
                await this.loadCategories();
                alert('Account category saved successfully');
            } catch (error) {
                alert('Failed to save account category: ' + (error.message || 'Unknown error'));
            }
        },
        
        editCategory(category) {
            this.editingCategory = category;
            this.categoryForm = {
                code: category.code || '',
                name: category.name || '',
                groupId: category.groupId || '',
                active: category.active !== false,
            };
        },
        
        clearForm() {
            this.editingCategory = null;
            this.categoryForm = {
                code: '',
                name: '',
                groupId: '',
                active: true,
            };
        },
    };
}

// Account Registration (Chart of Accounts)
export function renderAccountRegistration() {
    return `
        <div class="account-registration-page" x-data="pageData">
            <div class="form-section">
                <h3>Account Registration</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Code</label>
                            <input type="text" x-model="accountForm.code" required>
                        </div>
                        <div class="form-group">
                            <label>Name</label>
                            <input type="text" x-model="accountForm.name" required>
                        </div>
                        <div class="form-group">
                            <label>Type</label>
                            <select x-model="accountForm.type" required>
                                <option value="">Select Type</option>
                                <option value="asset">Asset</option>
                                <option value="liability">Liability</option>
                                <option value="equity">Equity</option>
                                <option value="revenue">Revenue</option>
                                <option value="expense">Expense</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Category</label>
                            <select x-model="accountForm.categoryId">
                                <option value="">Select Category</option>
                                <template x-for="category in categories" :key="category._id">
                                    <option :value="category._id" x-text="category.name"></option>
                                </template>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Parent Account</label>
                            <select x-model="accountForm.parentId">
                                <option value="">None (Root Account)</option>
                                <template x-for="account in accounts" :key="account._id">
                                    <option :value="account._id" x-text="account.name + ' (' + account.code + ')'"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Opening Balance</label>
                            <input type="number" x-model="accountForm.openingBalance" min="0" step="0.01">
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" x-model="accountForm.active" checked>
                                Active
                            </label>
                        </div>
                        <div class="form-group">
                            <button class="btn btn-save" @click="saveAccount()">Save</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" class="search-input" placeholder="Search" x-model="searchQuery" @input="searchAccounts()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Category</th>
                            <th>Balance</th>
                            <th>Active</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="account in filteredAccounts" :key="account._id">
                            <tr>
                                <td x-text="account.code"></td>
                                <td x-text="account.name"></td>
                                <td>
                                    <span class="badge badge-info" x-text="account.type"></span>
                                </td>
                                <td x-text="account.category?.name || ''"></td>
                                <td x-text="formatCurrency(account.balance || 0)"></td>
                                <td>
                                    <span x-text="account.active ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editAccount(account)">Edit</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredAccounts.length === 0">
                            <td colspan="7" class="text-center">No accounts found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function accountRegistrationPageData() {
    return {
        accounts: [],
        filteredAccounts: [],
        categories: [],
        searchQuery: '',
        editingAccount: null,
        accountForm: {
            code: '',
            name: '',
            type: '',
            categoryId: '',
            parentId: '',
            openingBalance: 0,
            active: true,
        },
        
        async init() {
            await Promise.all([
                this.loadAccounts(),
                this.loadCategories(),
            ]);
        },
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
                this.filteredAccounts = this.accounts;
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
                this.filteredAccounts = [];
            }
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/accounts/categories');
                this.categories = response.data || [];
            } catch (error) {
                console.error('Failed to load account categories:', error);
                this.categories = [];
            }
        },
        
        searchAccounts() {
            if (!this.searchQuery) {
                this.filteredAccounts = this.accounts;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredAccounts = this.accounts.filter(a => 
                a.name?.toLowerCase().includes(query) ||
                a.code?.toString().includes(query)
            );
        },
        
        async saveAccount() {
            try {
                const data = {
                    ...this.accountForm,
                    openingBalance: Math.round((this.accountForm.openingBalance || 0) * 100),
                };
                if (this.editingAccount) {
                    await window.api.put(`/accounts/chart/${this.editingAccount._id}`, data);
                } else {
                    await window.api.post('/accounts/chart', data);
                }
                this.clearForm();
                await this.loadAccounts();
                alert('Account saved successfully');
            } catch (error) {
                alert('Failed to save account: ' + (error.message || 'Unknown error'));
            }
        },
        
        editAccount(account) {
            this.editingAccount = account;
            this.accountForm = {
                code: account.code || '',
                name: account.name || '',
                type: account.type || '',
                categoryId: account.categoryId || '',
                parentId: account.parentId || '',
                openingBalance: (account.openingBalance || 0) / 100,
                active: account.active !== false,
            };
        },
        
        clearForm() {
            this.editingAccount = null;
            this.accountForm = {
                code: '',
                name: '',
                type: '',
                categoryId: '',
                parentId: '',
                openingBalance: 0,
                active: true,
            };
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + (amount / 100).toFixed(2);
        },
    };
}

// Supplier Payments
export function renderSupplierPayments() {
    return `
        <div class="supplier-payments-page" x-data="pageData">
            <div class="form-section">
                <h3>Supplier Payment</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Payment No</label>
                            <input type="text" x-model="paymentForm.paymentNo" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" x-model="paymentForm.date" required>
                        </div>
                        <div class="form-group">
                            <label>Supplier</label>
                            <select x-model="paymentForm.supplierId" @change="loadSupplierInvoices()" required>
                                <option value="">Select Supplier</option>
                                <template x-for="supplier in suppliers" :key="supplier._id">
                                    <option :value="supplier._id" x-text="supplier.name"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Payment Mode</label>
                            <select x-model="paymentForm.paymentMode" required>
                                <option value="cash">Cash</option>
                                <option value="bank">Bank</option>
                                <option value="cheque">Cheque</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Account</label>
                            <select x-model="paymentForm.accountId" required>
                                <option value="">Select Account</option>
                                <template x-for="account in accounts" :key="account._id">
                                    <option :value="account._id" x-text="account.name"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Total Amount</label>
                            <input type="number" x-model="paymentForm.totalAmount" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Remarks</label>
                            <textarea x-model="paymentForm.remarks" rows="3"></textarea>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Invoice No</th>
                            <th>Date</th>
                            <th>Invoice Amount</th>
                            <th>Paid Amount</th>
                            <th>Balance</th>
                            <th>Payment</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="(invoice, index) in supplierInvoices" :key="invoice._id">
                            <tr>
                                <td x-text="invoice.invoiceNo"></td>
                                <td x-text="formatDate(invoice.date)"></td>
                                <td x-text="formatCurrency(invoice.grandTotal)"></td>
                                <td x-text="formatCurrency(invoice.paidAmount || 0)"></td>
                                <td x-text="formatCurrency((invoice.grandTotal || 0) - (invoice.paidAmount || 0))"></td>
                                <td>
                                    <input type="number" 
                                           x-model="invoice.paymentAmount" 
                                           min="0" 
                                           :max="(invoice.grandTotal || 0) - (invoice.paidAmount || 0)"
                                           @input="calculateTotal()"
                                           style="width: 120px;">
                                </td>
                            </tr>
                        </template>
                        <tr x-show="supplierInvoices.length === 0">
                            <td colspan="6" class="text-center">No invoices found for selected supplier</td>
                        </tr>
                        <tr class="total-row" x-show="supplierInvoices.length > 0">
                            <td colspan="5"><strong>Total Payment</strong></td>
                            <td x-text="formatCurrency(paymentForm.totalAmount)"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="footer-bar">
                <button class="btn btn-save" @click="savePayment()">💾 Save</button>
                <button class="btn btn-list" @click="showPaymentList()">📋 List</button>
            </div>
        </div>
    `;
}

export function supplierPaymentsPageData() {
    return {
        suppliers: [],
        accounts: [],
        supplierInvoices: [],
        paymentForm: {
            paymentNo: '',
            date: new Date().toISOString().split('T')[0],
            supplierId: '',
            paymentMode: 'cash',
            accountId: '',
            totalAmount: 0,
            remarks: '',
        },
        
        async init() {
            await Promise.all([
                this.loadSuppliers(),
                this.loadAccounts(),
            ]);
        },
        
        async loadSuppliers() {
            try {
                const response = await window.api.get('/contacts', { params: { type: 'supplier' } });
                this.suppliers = response.data || [];
            } catch (error) {
                console.error('Failed to load suppliers:', error);
                this.suppliers = [];
            }
        },
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
            }
        },
        
        async loadSupplierInvoices() {
            if (!this.paymentForm.supplierId) {
                this.supplierInvoices = [];
                return;
            }
            try {
                const response = await window.api.get('/purchases/invoices', {
                    params: { 
                        supplierId: this.paymentForm.supplierId,
                        status: 'posted',
                    }
                });
                this.supplierInvoices = (response.data || []).map(inv => ({
                    ...inv,
                    paymentAmount: 0,
                }));
                this.calculateTotal();
            } catch (error) {
                console.error('Failed to load supplier invoices:', error);
                this.supplierInvoices = [];
            }
        },
        
        calculateTotal() {
            this.paymentForm.totalAmount = this.supplierInvoices.reduce((sum, inv) => {
                return sum + (Math.round((inv.paymentAmount || 0) * 100));
            }, 0);
        },
        
        async savePayment() {
            try {
                const allocations = this.supplierInvoices
                    .filter(inv => inv.paymentAmount > 0)
                    .map(inv => ({
                        invoiceId: inv._id,
                        amount: Math.round(inv.paymentAmount * 100),
                    }));
                
                const data = {
                    ...this.paymentForm,
                    totalAmount: this.paymentForm.totalAmount,
                    allocations,
                };
                
                await window.api.post('/payments/supplier', data);
                alert('Supplier payment saved successfully');
                this.clearForm();
            } catch (error) {
                alert('Failed to save payment: ' + (error.message || 'Unknown error'));
            }
        },
        
        showPaymentList() {
            // TODO: Navigate to payment list
            console.log('Show payment list');
        },
        
        clearForm() {
            this.paymentForm = {
                paymentNo: '',
                date: new Date().toISOString().split('T')[0],
                supplierId: '',
                paymentMode: 'cash',
                accountId: '',
                totalAmount: 0,
                remarks: '',
            };
            this.supplierInvoices = [];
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

// Customer Payments (Receipts)
export function renderCustomerPayments() {
    return `
        <div class="customer-payments-page" x-data="pageData">
            <div class="form-section">
                <h3>Customer Payment (Receipt)</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Receipt No</label>
                            <input type="text" x-model="receiptForm.receiptNo" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" x-model="receiptForm.date" required>
                        </div>
                        <div class="form-group">
                            <label>Customer</label>
                            <select x-model="receiptForm.customerId" @change="loadCustomerInvoices()" required>
                                <option value="">Select Customer</option>
                                <template x-for="customer in customers" :key="customer._id">
                                    <option :value="customer._id" x-text="customer.name"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Payment Mode</label>
                            <select x-model="receiptForm.paymentMode" required>
                                <option value="cash">Cash</option>
                                <option value="bank">Bank</option>
                                <option value="cheque">Cheque</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Account</label>
                            <select x-model="receiptForm.accountId" required>
                                <option value="">Select Account</option>
                                <template x-for="account in accounts" :key="account._id">
                                    <option :value="account._id" x-text="account.name"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Total Amount</label>
                            <input type="number" x-model="receiptForm.totalAmount" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Remarks</label>
                            <textarea x-model="receiptForm.remarks" rows="3"></textarea>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Invoice No</th>
                            <th>Date</th>
                            <th>Invoice Amount</th>
                            <th>Paid Amount</th>
                            <th>Balance</th>
                            <th>Payment</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="(invoice, index) in customerInvoices" :key="invoice._id">
                            <tr>
                                <td x-text="invoice.invoiceNo"></td>
                                <td x-text="formatDate(invoice.date)"></td>
                                <td x-text="formatCurrency(invoice.grandTotal)"></td>
                                <td x-text="formatCurrency(invoice.paidAmount || 0)"></td>
                                <td x-text="formatCurrency((invoice.grandTotal || 0) - (invoice.paidAmount || 0))"></td>
                                <td>
                                    <input type="number" 
                                           x-model="invoice.paymentAmount" 
                                           min="0" 
                                           :max="(invoice.grandTotal || 0) - (invoice.paidAmount || 0)"
                                           @input="calculateTotal()"
                                           style="width: 120px;">
                                </td>
                            </tr>
                        </template>
                        <tr x-show="customerInvoices.length === 0">
                            <td colspan="6" class="text-center">No invoices found for selected customer</td>
                        </tr>
                        <tr class="total-row" x-show="customerInvoices.length > 0">
                            <td colspan="5"><strong>Total Receipt</strong></td>
                            <td x-text="formatCurrency(receiptForm.totalAmount)"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveReceipt()">💾 Save</button>
                <button class="btn btn-list" @click="showReceiptList()">📋 List</button>
            </div>
        </div>
    `;
}

export function customerPaymentsPageData() {
    return {
        customers: [],
        accounts: [],
        customerInvoices: [],
        receiptForm: {
            receiptNo: '',
            date: new Date().toISOString().split('T')[0],
            customerId: '',
            paymentMode: 'cash',
            accountId: '',
            totalAmount: 0,
            remarks: '',
        },
        
        async init() {
            await Promise.all([
                this.loadCustomers(),
                this.loadAccounts(),
            ]);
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
        
        async loadAccounts() {
            try {
                const response = await window.api.get('/accounts/chart');
                this.accounts = response.data || [];
            } catch (error) {
                console.error('Failed to load accounts:', error);
                this.accounts = [];
            }
        },
        
        async loadCustomerInvoices() {
            if (!this.receiptForm.customerId) {
                this.customerInvoices = [];
                return;
            }
            try {
                const response = await window.api.get('/sales/invoices', {
                    params: { 
                        customerId: this.receiptForm.customerId,
                        status: 'posted',
                    }
                });
                this.customerInvoices = (response.data || []).map(inv => ({
                    ...inv,
                    paymentAmount: 0,
                }));
                this.calculateTotal();
            } catch (error) {
                console.error('Failed to load customer invoices:', error);
                this.customerInvoices = [];
            }
        },
        
        calculateTotal() {
            this.receiptForm.totalAmount = this.customerInvoices.reduce((sum, inv) => {
                return sum + (Math.round((inv.paymentAmount || 0) * 100));
            }, 0);
        },
        
        async saveReceipt() {
            try {
                const allocations = this.customerInvoices
                    .filter(inv => inv.paymentAmount > 0)
                    .map(inv => ({
                        invoiceId: inv._id,
                        amount: Math.round(inv.paymentAmount * 100),
                    }));
                
                const data = {
                    ...this.receiptForm,
                    totalAmount: this.receiptForm.totalAmount,
                    allocations,
                };
                
                await window.api.post('/payments/customer', data);
                alert('Customer receipt saved successfully');
                this.clearForm();
            } catch (error) {
                alert('Failed to save receipt: ' + (error.message || 'Unknown error'));
            }
        },
        
        showReceiptList() {
            // TODO: Navigate to receipt list
            console.log('Show receipt list');
        },
        
        clearForm() {
            this.receiptForm = {
                receiptNo: '',
                date: new Date().toISOString().split('T')[0],
                customerId: '',
                paymentMode: 'cash',
                accountId: '',
                totalAmount: 0,
                remarks: '',
            };
            this.customerInvoices = [];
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

