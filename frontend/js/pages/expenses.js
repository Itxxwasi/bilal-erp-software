// Expenses Screens - Reference Design

// Expense Entry
export function renderExpenseEntry() {
    return `
        <div class="expense-entry-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Expense Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Expense No</label>
                                    <input type="text" x-model="expenseForm.expenseNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="expenseForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Category</label>
                                    <select x-model="expenseForm.categoryId" @change="loadCategoryDetails()">
                                        <option value="">Select Category</option>
                                        <template x-for="category in categories" :key="category._id">
                                            <option :value="category._id" x-text="category.name"></option>
                                        </template>
                                    </select>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Amount</label>
                                    <input type="number" x-model="expenseForm.amount" min="0" step="0.01" required @input="calculateTotal()">
                                </div>
                                <div class="form-group">
                                    <label>Payment Mode</label>
                                    <select x-model="expenseForm.paymentMode">
                                        <option value="cash">Cash</option>
                                        <option value="bank">Bank</option>
                                        <option value="cheque">Cheque</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Account</label>
                                    <select x-model="expenseForm.accountId">
                                        <option value="">Select Account</option>
                                        <template x-for="account in accounts" :key="account._id">
                                            <option :value="account._id" x-text="account.name"></option>
                                        </template>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group full-width">
                                <label>Description</label>
                                <textarea x-model="expenseForm.description" rows="3"></textarea>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Expense Items Table -->
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Description</th>
                                    <th>Amount</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="(item, index) in expenseItems" :key="index">
                                    <tr>
                                        <td x-text="getCategoryName(item.categoryId)"></td>
                                        <td x-text="item.description || ''"></td>
                                        <td x-text="formatCurrency(item.amount)"></td>
                                        <td>
                                            <button class="btn btn-danger btn-sm" @click="removeItem(index)">✖</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="expenseItems.length === 0">
                                    <td colspan="4" class="text-center">No expense items added</td>
                                </tr>
                                <tr class="total-row" x-show="expenseItems.length > 0">
                                    <td colspan="2"><strong>Total</strong></td>
                                    <td x-text="formatCurrency(calculateTotal())"></td>
                                    <td></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveExpense()">💾 Save</button>
                <button class="btn btn-list" @click="showExpenseList()">📋 List</button>
            </div>
        </div>
    `;
}

export function expenseEntryPageData() {
    return {
        categories: [],
        accounts: [],
        expenseItems: [],
        expenseForm: {
            expenseNo: '',
            date: new Date().toISOString().split('T')[0],
            categoryId: '',
            amount: 0,
            paymentMode: 'cash',
            accountId: '',
            description: '',
        },
        
        async init() {
            await Promise.all([
                this.loadCategories(),
                this.loadAccounts(),
            ]);
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/expenses/categories');
                this.categories = response.data || [];
            } catch (error) {
                console.error('Failed to load categories:', error);
                this.categories = [];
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
        
        loadCategoryDetails() {
            // Load category details if needed
        },
        
        addExpenseItem() {
            if (!this.expenseForm.categoryId || !this.expenseForm.amount) {
                alert('Please select category and enter amount');
                return;
            }
            
            this.expenseItems.push({
                categoryId: this.expenseForm.categoryId,
                description: this.expenseForm.description,
                amount: Math.round(this.expenseForm.amount * 100),
            });
            
            this.expenseForm.amount = 0;
            this.expenseForm.description = '';
        },
        
        removeItem(index) {
            this.expenseItems.splice(index, 1);
        },
        
        calculateTotal() {
            return this.expenseItems.reduce((sum, item) => sum + (item.amount || 0), 0) / 100;
        },
        
        getCategoryName(categoryId) {
            const category = this.categories.find(c => c._id === categoryId);
            return category ? category.name : '';
        },
        
        async saveExpense() {
            try {
                const data = {
                    ...this.expenseForm,
                    items: this.expenseItems,
                    amount: Math.round(this.calculateTotal() * 100),
                };
                
                await window.api.post('/expenses', data);
                alert('Expense saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save expense:', error);
                alert('Failed to save expense: ' + (error.message || 'Unknown error'));
            }
        },
        
        showExpenseList() {
            // TODO: Navigate to expense list
            console.log('Show expense list');
        },
        
        clearForm() {
            this.expenseForm = {
                expenseNo: '',
                date: new Date().toISOString().split('T')[0],
                categoryId: '',
                amount: 0,
                paymentMode: 'cash',
                accountId: '',
                description: '',
            };
            this.expenseItems = [];
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + (amount / 100).toFixed(2);
        },
    };
}

// Expense Categories
export function renderExpenseCategories() {
    return `
        <div class="expense-categories-page" x-data="pageData">
            <div class="page-header">
                <h1>Expense Categories</h1>
                <div class="page-actions">
                    <button class="btn btn-primary" @click="showCategoryForm()">+ New Category</button>
                </div>
            </div>
            
            <div class="card">
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Active</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <template x-for="category in categories" :key="category._id">
                                <tr>
                                    <td x-text="category.name"></td>
                                    <td x-text="category.description || ''"></td>
                                    <td>
                                        <span class="badge" :class="category.active ? 'badge-success' : 'badge-danger'">
                                            <span x-text="category.active ? 'Active' : 'Inactive'"></span>
                                        </span>
                                    </td>
                                    <td>
                                        <button class="btn btn-edit btn-sm" @click="editCategory(category)">Edit</button>
                                        <button class="btn btn-danger btn-sm" @click="deleteCategory(category)">Delete</button>
                                    </td>
                                </tr>
                            </template>
                            <tr x-show="categories.length === 0">
                                <td colspan="4" class="text-center">No categories found</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
            <!-- Category Form Modal -->
            <div class="modal" x-show="showForm" @click.away="closeCategoryForm()">
                <div class="modal-content" @click.stop>
                    <div class="modal-header">
                        <h2 x-text="editingCategory ? 'Edit Category' : 'New Category'"></h2>
                        <button class="modal-close" @click="closeCategoryForm()">×</button>
                    </div>
                    <form @submit.prevent="saveCategory()">
                        <div class="form-group">
                            <label>Name *</label>
                            <input type="text" x-model="categoryForm.name" required>
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <textarea x-model="categoryForm.description" rows="3"></textarea>
                        </div>
                        <div class="form-group">
                            <label>
                                <input type="checkbox" x-model="categoryForm.active" checked>
                                Active
                            </label>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" @click="closeCategoryForm()">Cancel</button>
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
}

export function expenseCategoriesPageData() {
    return {
        categories: [],
        showForm: false,
        editingCategory: null,
        categoryForm: {
            name: '',
            description: '',
            active: true,
        },
        
        async init() {
            await this.loadCategories();
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/expenses/categories');
                this.categories = response.data || [];
            } catch (error) {
                console.error('Failed to load categories:', error);
                this.categories = [];
            }
        },
        
        showCategoryForm(category = null) {
            this.editingCategory = category;
            if (category) {
                this.categoryForm = { ...category };
            } else {
                this.categoryForm = {
                    name: '',
                    description: '',
                    active: true,
                };
            }
            this.showForm = true;
        },
        
        closeCategoryForm() {
            this.showForm = false;
            this.editingCategory = null;
        },
        
        async saveCategory() {
            try {
                if (this.editingCategory) {
                    await window.api.put(`/expenses/categories/${this.editingCategory._id}`, this.categoryForm);
                } else {
                    await window.api.post('/expenses/categories', this.categoryForm);
                }
                this.closeCategoryForm();
                await this.loadCategories();
                alert('Category saved successfully');
            } catch (error) {
                console.error('Failed to save category:', error);
                alert('Failed to save category: ' + (error.message || 'Unknown error'));
            }
        },
        
        editCategory(category) {
            this.showCategoryForm(category);
        },
        
        async deleteCategory(category) {
            if (!confirm(`Delete category "${category.name}"?`)) return;
            try {
                await window.api.delete(`/expenses/categories/${category._id}`);
                await this.loadCategories();
                alert('Category deleted successfully');
            } catch (error) {
                console.error('Failed to delete category:', error);
                alert('Failed to delete category');
            }
        },
    };
}

// Expense Report
export function renderExpenseReport() {
    return `
        <div class="expense-report-page" x-data="pageData">
            <div class="form-section">
                <h3>Expense Report</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Date From</label>
                            <input type="date" x-model="filterForm.dateFrom" required>
                        </div>
                        <div class="form-group">
                            <label>Date To</label>
                            <input type="date" x-model="filterForm.dateTo" required>
                        </div>
                        <div class="form-group">
                            <label>Category</label>
                            <select x-model="filterForm.categoryId">
                                <option value="">All Categories</option>
                                <template x-for="category in categories" :key="category._id">
                                    <option :value="category._id" x-text="category.name"></option>
                                </template>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Payment Mode</label>
                            <select x-model="filterForm.paymentMode">
                                <option value="">All Modes</option>
                                <option value="cash">Cash</option>
                                <option value="bank">Bank</option>
                                <option value="cheque">Cheque</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <button class="btn btn-action" @click="loadReport()">🔍 Search</button>
                            <button class="btn btn-cancel" @click="exportReport()">📥 Export</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Expense No</th>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Payment Mode</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="expense in expenses" :key="expense._id">
                            <tr>
                                <td x-text="formatDate(expense.date)"></td>
                                <td x-text="expense.expenseNo || ''"></td>
                                <td x-text="expense.category?.name || ''"></td>
                                <td x-text="expense.description || ''"></td>
                                <td x-text="expense.paymentMode || ''"></td>
                                <td x-text="formatCurrency(expense.amount)"></td>
                            </tr>
                        </template>
                        <tr x-show="expenses.length === 0">
                            <td colspan="6" class="text-center">No expenses found</td>
                        </tr>
                        <tr class="total-row" x-show="expenses.length > 0">
                            <td colspan="5"><strong>Total</strong></td>
                            <td x-text="formatCurrency(calculateTotal())"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function expenseReportPageData() {
    return {
        expenses: [],
        categories: [],
        filterForm: {
            dateFrom: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
            dateTo: new Date().toISOString().split('T')[0],
            categoryId: '',
            paymentMode: '',
        },
        
        async init() {
            await Promise.all([
                this.loadCategories(),
                this.loadReport(),
            ]);
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/expenses/categories');
                this.categories = response.data || [];
            } catch (error) {
                console.error('Failed to load categories:', error);
                this.categories = [];
            }
        },
        
        async loadReport() {
            try {
                const params = {
                    dateFrom: this.filterForm.dateFrom,
                    dateTo: this.filterForm.dateTo,
                };
                if (this.filterForm.categoryId) {
                    params.categoryId = this.filterForm.categoryId;
                }
                if (this.filterForm.paymentMode) {
                    params.paymentMode = this.filterForm.paymentMode;
                }
                const response = await window.api.get('/expenses/report', { params });
                this.expenses = response.data || [];
            } catch (error) {
                console.error('Failed to load expense report:', error);
                this.expenses = [];
            }
        },
        
        calculateTotal() {
            return this.expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
        },
        
        exportReport() {
            // TODO: Implement export functionality
            console.log('Export expense report');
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

// Branch Wise Expense
export function renderBranchWiseExpense() {
    return `
        <div class="branch-wise-expense-page" x-data="pageData">
            <div class="form-section">
                <h3>Branch Wise Expense Report</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Date From</label>
                            <input type="date" x-model="filterForm.dateFrom" required>
                        </div>
                        <div class="form-group">
                            <label>Date To</label>
                            <input type="date" x-model="filterForm.dateTo" required>
                        </div>
                        <div class="form-group">
                            <label>Branch</label>
                            <select x-model="filterForm.branchId">
                                <option value="">All Branches</option>
                                <template x-for="branch in branches" :key="branch._id">
                                    <option :value="branch._id" x-text="branch.name"></option>
                                </template>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Category</label>
                            <select x-model="filterForm.categoryId">
                                <option value="">All Categories</option>
                                <template x-for="category in categories" :key="category._id">
                                    <option :value="category._id" x-text="category.name"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <button class="btn btn-action" @click="loadReport()">🔍 Search</button>
                            <button class="btn btn-cancel" @click="exportReport()">📥 Export</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Branch</th>
                            <th>Date</th>
                            <th>Expense No</th>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="expense in expenses" :key="expense._id">
                            <tr>
                                <td x-text="expense.branch?.name || ''"></td>
                                <td x-text="formatDate(expense.date)"></td>
                                <td x-text="expense.expenseNo || ''"></td>
                                <td x-text="expense.category?.name || ''"></td>
                                <td x-text="expense.description || ''"></td>
                                <td x-text="formatCurrency(expense.amount)"></td>
                            </tr>
                        </template>
                        <tr x-show="expenses.length === 0">
                            <td colspan="6" class="text-center">No expenses found</td>
                        </tr>
                        <tr class="total-row" x-show="expenses.length > 0">
                            <td colspan="5"><strong>Total</strong></td>
                            <td x-text="formatCurrency(calculateTotal())"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function branchWiseExpensePageData() {
    return {
        expenses: [],
        categories: [],
        branches: [],
        filterForm: {
            dateFrom: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
            dateTo: new Date().toISOString().split('T')[0],
            branchId: '',
            categoryId: '',
        },
        
        async init() {
            await Promise.all([
                this.loadCategories(),
                this.loadBranches(),
                this.loadReport(),
            ]);
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/expenses/categories');
                this.categories = response.data || [];
            } catch (error) {
                console.error('Failed to load categories:', error);
                this.categories = [];
            }
        },
        
        async loadBranches() {
            try {
                const response = await window.api.get('/admin/branches');
                this.branches = response.data || [];
            } catch (error) {
                console.error('Failed to load branches:', error);
                this.branches = [];
            }
        },
        
        async loadReport() {
            try {
                const params = {
                    dateFrom: this.filterForm.dateFrom,
                    dateTo: this.filterForm.dateTo,
                };
                if (this.filterForm.branchId) {
                    params.branchId = this.filterForm.branchId;
                }
                if (this.filterForm.categoryId) {
                    params.categoryId = this.filterForm.categoryId;
                }
                const response = await window.api.get('/expenses/branch-wise', { params });
                this.expenses = response.data || [];
            } catch (error) {
                console.error('Failed to load branch wise expense report:', error);
                this.expenses = [];
            }
        },
        
        calculateTotal() {
            return this.expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
        },
        
        exportReport() {
            // TODO: Implement export functionality
            console.log('Export branch wise expense report');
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

