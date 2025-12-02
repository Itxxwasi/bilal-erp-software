// Administration Screens - EXACT Reference Design Match

// Home Screen
export function renderAdministrationHome() {
    return `
        <div class="administration-home" x-data="pageData">
            <div class="empty-content">
                <h2>Welcome to Haris Bakhtawari Warehouse</h2>
                <p>Select a menu item from the sidebar to get started.</p>
            </div>
        </div>
    `;
}

// User Groups Screen - EXACT MATCH
export function renderUserGroups() {
    return `
        <div class="user-groups-page" x-data="pageData">
            <div class="two-panel-layout">
                <div class="left-panel">
                    <div class="form-section">
                        <h3>User Group</h3>
                        <form @submit.prevent="saveUserGroup()">
                            <div class="form-group">
                                <label>Name</label>
                                <input type="text" x-model="userGroupForm.name" required>
                            </div>
                            <div class="form-group">
                                <label>
                                    <input type="checkbox" x-model="userGroupForm.active" checked>
                                    Active
                                </label>
                            </div>
                            <button type="submit" class="btn btn-save">Save</button>
                        </form>
                    </div>
                    
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Active</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="group in userGroups" :key="group._id">
                                    <tr>
                                        <td x-text="group.name"></td>
                                        <td>
                                            <span x-text="group.active ? 'true' : 'false'"></span>
                                        </td>
                                        <td>
                                            <button class="btn btn-edit" @click="editUserGroup(group)">✏️ Edit</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="userGroups.length === 0">
                                    <td colspan="3" class="text-center">No user groups found</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="right-panel">
                    <div class="permissions-panel">
                        <h3>Group Access</h3>
                        <div class="permissions-tree">
                            <template x-for="permission in permissions" :key="permission.id">
                                <div class="permission-item">
                                    <label>
                                        <input type="checkbox" 
                                               :checked="isPermissionChecked(permission.id)"
                                               @change="togglePermission(permission.id)">
                                        <span x-text="permission.name"></span>
                                    </label>
                                    <template x-if="permission.children && permission.children.length > 0">
                                        <div class="permission-children">
                                            <template x-for="child in permission.children" :key="child.id">
                                                <label class="permission-child">
                                                    <input type="checkbox" 
                                                           :checked="isPermissionChecked(child.id)"
                                                           @change="togglePermission(child.id)">
                                                    <span x-text="child.name"></span>
                                                </label>
                                            </template>
                                        </div>
                                    </template>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function userGroupsPageData() {
    return {
        userGroups: [],
        userGroupForm: {
            name: '',
            active: true,
        },
        editingGroup: null,
        permissions: [
            {
                id: 'administration',
                name: 'Administration',
                children: [
                    { id: 'user-groups', name: 'User Groups' },
                    { id: 'users', name: 'Users' },
                    { id: 'item', name: 'Item Registration' },
                    { id: 'customers', name: 'Customer' },
                    { id: 'banks', name: 'Banks' },
                    { id: 'business-profile', name: 'BusinessProfile' },
                    { id: 'application-parameters', name: 'ApplicationParameters' },
                ]
            },
            {
                id: 'dashboard',
                name: 'Dashboard',
            },
            {
                id: 'opening',
                name: 'Opening',
                children: [
                    { id: 'customer-opening', name: 'Customer Opening' },
                    { id: 'stock-opening', name: 'Stock Opening' },
                    { id: 'cash-opening', name: 'Cash Opening' },
                    { id: 'bank-opening', name: 'Bank Opening' },
                    { id: 'employee-opening', name: 'Employee Opening' },
                ]
            },
            {
                id: 'purchase',
                name: 'Purchase',
                children: [
                    { id: 'purchase-entry', name: 'Purchase Entry' },
                    { id: 'purchase-return', name: 'Purchase Return Entry' },
                    { id: 'purchase-order', name: 'Purchase Order' },
                ]
            },
            {
                id: 'sale',
                name: 'Sale',
                children: [
                    { id: 'sale-entry', name: 'Sale Entry' },
                    { id: 'sale-return', name: 'Sale Return Entry' },
                    { id: 'quotation', name: 'Quotation Entry' },
                    { id: 'customer-demand', name: 'Customer Demand' },
                ]
            },
            {
                id: 'accounts',
                name: 'Accounts',
                children: [
                    { id: 'account-ledger', name: 'Account Ledger' },
                    { id: 'chart-of-accounts', name: 'Chart of Accounts' },
                    { id: 'vouchers', name: 'Vouchers' },
                    { id: 'journal', name: 'Journal Entry' },
                    { id: 'payment', name: 'Payment Entry' },
                    { id: 'receipt', name: 'Receipt Entry' },
                    { id: 'contra', name: 'Contra Entry' },
                ]
            },
            {
                id: 'expenses',
                name: 'Expenses',
                children: [
                    { id: 'expense-entry', name: 'Expense Entry' },
                    { id: 'expense-categories', name: 'Expense Categories' },
                ]
            },
            {
                id: 'reports',
                name: 'Reports',
                children: [
                    { id: 'sales-report', name: 'Sales Report' },
                    { id: 'purchase-report', name: 'Purchase Report' },
                    { id: 'inventory-report', name: 'Inventory Report' },
                    { id: 'financial-reports', name: 'Financial Reports' },
                ]
            },
            {
                id: 'stock',
                name: 'Stock',
                children: [
                    { id: 'stock-available', name: 'Stock Available' },
                    { id: 'stock-order', name: 'Order Available' },
                    { id: 'stock-transfer', name: 'Stock Transfer' },
                    { id: 'stock-adjustment', name: 'Stock Adjustment' },
                ]
            },
        ],
        selectedPermissions: new Set(),
        
        async init() {
            await this.loadUserGroups();
        },
        
        async loadUserGroups() {
            try {
                const response = await window.api.get('/admin/user-groups');
                this.userGroups = response.data || [];
            } catch (error) {
                console.error('Failed to load user groups:', error);
                this.userGroups = [];
            }
        },
        
        async saveUserGroup() {
            try {
                const data = {
                    ...this.userGroupForm,
                    permissions: Array.from(this.selectedPermissions),
                };
                
                if (this.editingGroup) {
                    await window.api.put(`/admin/user-groups/${this.editingGroup._id}`, data);
                } else {
                    await window.api.post('/admin/user-groups', data);
                }
                
                this.userGroupForm = { name: '', active: true };
                this.editingGroup = null;
                this.selectedPermissions.clear();
                await this.loadUserGroups();
                alert('User group saved successfully');
            } catch (error) {
                alert('Failed to save user group: ' + (error.message || 'Unknown error'));
            }
        },
        
        editUserGroup(group) {
            this.editingGroup = group;
            this.userGroupForm = {
                name: group.name,
                active: group.active !== false,
            };
            this.selectedPermissions = new Set(group.permissions || []);
        },
        
        isPermissionChecked(id) {
            return this.selectedPermissions.has(id);
        },
        
        togglePermission(id) {
            if (this.selectedPermissions.has(id)) {
                this.selectedPermissions.delete(id);
            } else {
                this.selectedPermissions.add(id);
            }
        },
    };
}

// Users Screen - EXACT MATCH
export function renderUsers() {
    return `
        <div class="users-page" x-data="pageData">
            <div class="users-layout">
                <div class="main-content-area">
                    <div class="form-section">
                        <h3>User</h3>
                        <form @submit.prevent="saveUser()">
                            <div class="form-row">
                                <div class="form-col">
                                    <div class="form-group">
                                        <label>Group</label>
                                        <select x-model="userForm.groupId" required>
                                            <option value="">Select Group</option>
                                            <template x-for="group in userGroups" :key="group._id">
                                                <option :value="group._id" x-text="group.name"></option>
                                            </template>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label>Name</label>
                                        <input type="text" x-model="userForm.name" required>
                                    </div>
                                    <div class="form-group">
                                        <label>Login Id</label>
                                        <input type="text" x-model="userForm.loginId" required>
                                    </div>
                                    <div class="form-group">
                                        <label>Password</label>
                                        <input type="password" x-model="userForm.password" :required="!editingUser">
                                    </div>
                                    <div class="form-group">
                                        <label>Confirm Password</label>
                                        <input type="password" x-model="userForm.confirmPassword" :required="!editingUser">
                                    </div>
                                    <div class="form-group">
                                        <label>Branch</label>
                                        <select x-model="userForm.branchId">
                                            <option value="">Select Branch</option>
                                            <template x-for="branch in branches" :key="branch._id">
                                                <option :value="branch._id" x-text="branch.name"></option>
                                            </template>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label>Department</label>
                                        <select x-model="userForm.departmentId">
                                            <option value="">Select Department</option>
                                            <template x-for="dept in departments" :key="dept._id">
                                                <option :value="dept._id" x-text="dept.name"></option>
                                            </template>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label>Customer Category</label>
                                        <select x-model="userForm.customerCategoryId">
                                            <option value="">Select Customer Category</option>
                                            <template x-for="cat in customerCategories" :key="cat._id">
                                                <option :value="cat._id" x-text="cat.name"></option>
                                            </template>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label>
                                            <input type="checkbox" x-model="userForm.active" checked>
                                            Active
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div class="form-actions">
                                <button type="submit" class="btn btn-save">Save</button>
                                <button type="button" class="btn btn-cancel" @click="cancelEdit()">Cancel</button>
                            </div>
                        </form>
                    </div>
                    
                    <div class="search-bar">
                        <input type="text" 
                               class="search-input" 
                               placeholder="Search.." 
                               x-model="searchQuery"
                               @input="searchUsers()">
                    </div>
                    
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Login Id</th>
                                    <th>Group</th>
                                    <th>Allow Direct Sales</th>
                                    <th>Active</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="user in filteredUsers" :key="user._id">
                                    <tr>
                                        <td x-text="user.name"></td>
                                        <td x-text="user.loginId"></td>
                                        <td x-text="user.group?.name || ''"></td>
                                        <td>
                                            <span x-text="user.allowDirectSales ? 'true' : 'false'"></span>
                                        </td>
                                        <td>
                                            <span x-text="user.active ? 'true' : 'false'"></span>
                                        </td>
                                        <td>
                                            <button class="btn btn-edit" @click="editUser(user)">✏️ Edit</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="filteredUsers.length === 0">
                                    <td colspan="6" class="text-center">No users found</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="right-sidebar">
                    <div class="access-controls">
                        <h3>User Access Controls</h3>
                        <div class="access-section">
                            <div class="form-group">
                                <label>Select User Type</label>
                                <select x-model="userForm.userType">
                                    <option value="">Select Counter User</option>
                                    <option value="counter">Counter User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Allow Sale Delete</label>
                                <select x-model="userForm.allowSaleDelete">
                                    <option value="all">Allow Delete/All</option>
                                    <option value="none">No Delete</option>
                                </select>
                            </div>
                        </div>
                        <div class="access-section">
                            <h4>Items Category</h4>
                            <div class="checkbox-list">
                                <label>
                                    <input type="checkbox" x-model="userForm.allowAdvMoreThanSalary">
                                    <span>01: Allow Adv More Than Salary</span>
                                </label>
                                <label>
                                    <input type="checkbox" x-model="userForm.allowAccessEmployeePara">
                                    <span>02: Allow Access Employee Para</span>
                                </label>
                                <label>
                                    <input type="checkbox" x-model="userForm.allowDirectSales">
                                    <span>03: Allow Direct Sales</span>
                                </label>
                                <label>
                                    <input type="checkbox" x-model="userForm.salaryEditAccess">
                                    <span>04: Salary Edit Access</span>
                                </label>
                                <label>
                                    <input type="checkbox" x-model="userForm.allowItemWiseDiscount" checked>
                                    <span>05: Allow Item Wise Discount</span>
                                </label>
                                <label>
                                    <input type="checkbox" x-model="userForm.allowInvWiseDiscount" checked>
                                    <span>06: Allow Inv Wise Discount</span>
                                </label>
                                <label>
                                    <input type="checkbox" x-model="userForm.allowItemWiseTax" checked>
                                    <span>07: Allow Item Wise Tax</span>
                                </label>
                                <label>
                                    <input type="checkbox" x-model="userForm.allowInvWiseTax" checked>
                                    <span>08: Allow Inv Wise Tax</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function usersPageData() {
    return {
        users: [],
        filteredUsers: [],
        userGroups: [],
        branches: [],
        departments: [],
        customerCategories: [],
        searchQuery: '',
        editingUser: null,
        userForm: {
            name: '',
            loginId: '',
            password: '',
            confirmPassword: '',
            groupId: '',
            branchId: '',
            departmentId: '',
            customerCategoryId: '',
            active: true,
            allowDirectSales: false,
            userType: '',
            allowSaleDelete: 'all',
            allowAdvMoreThanSalary: false,
            allowAccessEmployeePara: false,
            salaryEditAccess: false,
            allowItemWiseDiscount: true,
            allowInvWiseDiscount: true,
            allowItemWiseTax: true,
            allowInvWiseTax: true,
        },
        
        async init() {
            await Promise.all([
                this.loadUsers(),
                this.loadUserGroups(),
                this.loadBranches(),
                this.loadDepartments(),
                this.loadCustomerCategories(),
            ]);
        },
        
        async loadUsers() {
            try {
                const response = await window.api.get('/admin/users');
                this.users = response.data || [];
                this.filteredUsers = this.users;
            } catch (error) {
                console.error('Failed to load users:', error);
                this.users = [];
                this.filteredUsers = [];
            }
        },
        
        async loadUserGroups() {
            try {
                const response = await window.api.get('/admin/user-groups');
                this.userGroups = response.data || [];
            } catch (error) {
                console.error('Failed to load user groups:', error);
                this.userGroups = [];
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
        
        async loadDepartments() {
            try {
                const response = await window.api.get('/admin/departments');
                this.departments = response.data || [];
            } catch (error) {
                console.error('Failed to load departments:', error);
                this.departments = [];
            }
        },
        
        async loadCustomerCategories() {
            try {
                const response = await window.api.get('/admin/customer-categories');
                this.customerCategories = response.data || [];
            } catch (error) {
                console.error('Failed to load customer categories:', error);
                this.customerCategories = [];
            }
        },
        
        searchUsers() {
            if (!this.searchQuery) {
                this.filteredUsers = this.users;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredUsers = this.users.filter(user => 
                user.name?.toLowerCase().includes(query) ||
                user.loginId?.toLowerCase().includes(query)
            );
        },
        
        async saveUser() {
            try {
                if (this.userForm.password && this.userForm.password !== this.userForm.confirmPassword) {
                    alert('Passwords do not match');
                    return;
                }
                
                const data = { ...this.userForm };
                if (!this.userForm.password) {
                    delete data.password;
                    delete data.confirmPassword;
                }
                
                if (this.editingUser) {
                    await window.api.put(`/admin/users/${this.editingUser._id}`, data);
                } else {
                    await window.api.post('/admin/users', data);
                }
                
                this.cancelEdit();
                await this.loadUsers();
                alert('User saved successfully');
            } catch (error) {
                alert('Failed to save user: ' + (error.message || 'Unknown error'));
            }
        },
        
        editUser(user) {
            this.editingUser = user;
            this.userForm = {
                name: user.name || '',
                loginId: user.loginId || '',
                password: '',
                confirmPassword: '',
                groupId: user.groupId || '',
                branchId: user.branchId || '',
                departmentId: user.departmentId || '',
                customerCategoryId: user.customerCategoryId || '',
                active: user.active !== false,
                allowDirectSales: user.allowDirectSales || false,
                userType: user.userType || '',
                allowSaleDelete: user.allowSaleDelete || 'all',
                allowAdvMoreThanSalary: user.allowAdvMoreThanSalary || false,
                allowAccessEmployeePara: user.allowAccessEmployeePara || false,
                salaryEditAccess: user.salaryEditAccess || false,
                allowItemWiseDiscount: user.allowItemWiseDiscount !== false,
                allowInvWiseDiscount: user.allowInvWiseDiscount !== false,
                allowItemWiseTax: user.allowItemWiseTax !== false,
                allowInvWiseTax: user.allowInvWiseTax !== false,
            };
        },
        
        cancelEdit() {
            this.editingUser = null;
            this.userForm = {
                name: '',
                loginId: '',
                password: '',
                confirmPassword: '',
                groupId: '',
                branchId: '',
                departmentId: '',
                customerCategoryId: '',
                active: true,
                allowDirectSales: false,
                userType: '',
                allowSaleDelete: 'all',
                allowAdvMoreThanSalary: false,
                allowAccessEmployeePara: false,
                salaryEditAccess: false,
                allowItemWiseDiscount: true,
                allowInvWiseDiscount: true,
                allowItemWiseTax: true,
                allowInvWiseTax: true,
            };
        },
    };
}
