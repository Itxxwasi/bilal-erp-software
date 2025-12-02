// Customers Screen - Reference Design

export function renderCustomers() {
    return `
        <div class="customers-page" x-data="pageData">
            <div class="form-section">
                <h3>Customer</h3>
                <form @submit.prevent="saveCustomer()">
                    <div class="form-row">
                        <div class="form-col">
                            <div class="form-group">
                                <label>Code</label>
                                <input type="text" x-model="customerForm.code" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>City</label>
                                <div class="input-with-button">
                                    <select x-model="customerForm.cityId">
                                        <option value="">Select City</option>
                                        <template x-for="city in cities" :key="city._id">
                                            <option :value="city._id" x-text="city.name"></option>
                                        </template>
                                    </select>
                                    <button type="button" class="btn-icon" @click="addCity()">+</button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>NTN</label>
                                <input type="text" x-model="customerForm.ntn">
                            </div>
                            <div class="form-group">
                                <label>Category</label>
                                <div class="input-with-button">
                                    <select x-model="customerForm.categoryId">
                                        <option value="">Select Customer</option>
                                        <template x-for="category in categories" :key="category._id">
                                            <option :value="category._id" x-text="category.name"></option>
                                        </template>
                                    </select>
                                    <button type="button" class="btn-icon" @click="addCategory()">+</button>
                                </div>
                            </div>
                        </div>
                        <div class="form-col">
                            <div class="form-group">
                                <label>Branch</label>
                                <select x-model="customerForm.branchId">
                                    <option value="">Shop</option>
                                    <template x-for="branch in branches" :key="branch._id">
                                        <option :value="branch._id" x-text="branch.name"></option>
                                    </template>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Phone No</label>
                                <input type="text" x-model="customerForm.phoneNo">
                            </div>
                            <div class="form-group">
                                <label>STRN</label>
                                <input type="text" x-model="customerForm.strn">
                            </div>
                            <div class="form-group">
                                <label>Type</label>
                                <div class="input-with-button">
                                    <select x-model="customerForm.typeId">
                                        <option value="">Select Type</option>
                                        <template x-for="type in types" :key="type._id">
                                            <option :value="type._id" x-text="type.name"></option>
                                        </template>
                                    </select>
                                    <button type="button" class="btn-icon" @click="addType()">+</button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Name</label>
                                <input type="text" x-model="customerForm.name" required>
                            </div>
                            <div class="form-group">
                                <label>Mobile No</label>
                                <input type="text" x-model="customerForm.mobileNo">
                            </div>
                            <div class="form-group">
                                <label>Opening</label>
                                <input type="number" x-model="customerForm.opening" step="0.01">
                            </div>
                            <div class="form-group">
                                <label>Address</label>
                                <textarea x-model="customerForm.address" rows="2"></textarea>
                            </div>
                            <div class="form-group">
                                <label>CNIC</label>
                                <input type="text" x-model="customerForm.cnic">
                            </div>
                            <div class="form-group">
                                <label>C Limit</label>
                                <input type="number" x-model="customerForm.creditLimit" step="0.01">
                            </div>
                        </div>
                    </div>
                    <div class="form-checkboxes">
                        <label>
                            <input type="checkbox" x-model="customerForm.active" checked>
                            Active
                        </label>
                        <label>
                            <input type="checkbox" x-model="customerForm.cash">
                            Cash
                        </label>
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
                       placeholder="Search customers.." 
                       x-model="searchQuery"
                       @input="searchCustomers()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th class="highlight">Code</th>
                            <th class="highlight">Customer Name</th>
                            <th>Phone No</th>
                            <th>Mobile No</th>
                            <th>Address</th>
                            <th>CNIC</th>
                            <th>NTN</th>
                            <th>STRN</th>
                            <th>City</th>
                            <th>CLimit</th>
                            <th>Active</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="customer in filteredCustomers" :key="customer._id">
                            <tr>
                                <td x-text="customer.code || ''"></td>
                                <td x-text="customer.name || ''"></td>
                                <td x-text="customer.phoneNo || ''"></td>
                                <td x-text="customer.mobileNo || ''"></td>
                                <td x-text="customer.address || ''"></td>
                                <td x-text="customer.cnic || ''"></td>
                                <td x-text="customer.ntn || ''"></td>
                                <td x-text="customer.strn || ''"></td>
                                <td x-text="customer.city?.name || ''"></td>
                                <td x-text="formatCurrency(customer.creditLimit || 0)"></td>
                                <td>
                                    <span class="badge" :class="customer.active ? 'badge-success' : 'badge-danger'">
                                        <span x-text="customer.active ? 'Yes' : 'No'"></span>
                                    </span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editCustomer(customer)">✏️</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredCustomers.length === 0">
                            <td colspan="12" class="text-center">No customers found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function customersPageData() {
    return {
        customers: [],
        filteredCustomers: [],
        cities: [],
        categories: [],
        types: [],
        branches: [],
        searchQuery: '',
        editingCustomer: null,
        customerForm: {
            code: '',
            name: '',
            phoneNo: '',
            mobileNo: '',
            address: '',
            cnic: '',
            ntn: '',
            strn: '',
            cityId: '',
            categoryId: '',
            typeId: '',
            branchId: '',
            opening: 0,
            creditLimit: 0,
            active: true,
            cash: false,
        },
        
        async init() {
            await Promise.all([
                this.loadCustomers(),
                this.loadCities(),
                this.loadCategories(),
                this.loadTypes(),
                this.loadBranches(),
            ]);
        },
        
        async loadCustomers() {
            try {
                const response = await window.api.get('/contacts?type=customer');
                this.customers = response.data || [];
                this.filteredCustomers = this.customers;
            } catch (error) {
                console.error('Failed to load customers:', error);
                this.customers = [];
                this.filteredCustomers = [];
            }
        },
        
        async loadCities() {
            try {
                const response = await window.api.get('/admin/cities');
                this.cities = response.data || [];
            } catch (error) {
                console.error('Failed to load cities:', error);
                this.cities = [];
            }
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/admin/customer-categories');
                this.categories = response.data || [];
            } catch (error) {
                console.error('Failed to load categories:', error);
                this.categories = [];
            }
        },
        
        async loadTypes() {
            try {
                const response = await window.api.get('/admin/customer-types');
                this.types = response.data || [];
            } catch (error) {
                console.error('Failed to load types:', error);
                this.types = [];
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
        
        searchCustomers() {
            if (!this.searchQuery) {
                this.filteredCustomers = this.customers;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredCustomers = this.customers.filter(customer => 
                customer.name?.toLowerCase().includes(query) ||
                customer.code?.toLowerCase().includes(query) ||
                customer.phoneNo?.toLowerCase().includes(query) ||
                customer.mobileNo?.toLowerCase().includes(query)
            );
        },
        
        async saveCustomer() {
            try {
                const data = {
                    ...this.customerForm,
                    type: 'customer',
                };
                
                if (this.editingCustomer) {
                    await window.api.put(`/contacts/${this.editingCustomer._id}`, data);
                } else {
                    await window.api.post('/contacts', data);
                }
                
                this.customerForm = {
                    code: '',
                    name: '',
                    phoneNo: '',
                    mobileNo: '',
                    address: '',
                    cnic: '',
                    ntn: '',
                    strn: '',
                    cityId: '',
                    categoryId: '',
                    typeId: '',
                    branchId: '',
                    opening: 0,
                    creditLimit: 0,
                    active: true,
                    cash: false,
                };
                this.editingCustomer = null;
                await this.loadCustomers();
            } catch (error) {
                alert('Failed to save customer: ' + (error.message || 'Unknown error'));
            }
        },
        
        editCustomer(customer) {
            this.editingCustomer = customer;
            this.customerForm = {
                code: customer.code || '',
                name: customer.name || '',
                phoneNo: customer.phoneNo || '',
                mobileNo: customer.mobileNo || '',
                address: customer.address || '',
                cnic: customer.cnic || '',
                ntn: customer.ntn || '',
                strn: customer.strn || '',
                cityId: customer.cityId || '',
                categoryId: customer.categoryId || '',
                typeId: customer.typeId || '',
                branchId: customer.branchId || '',
                opening: customer.opening || 0,
                creditLimit: customer.creditLimit || 0,
                active: customer.active !== false,
                cash: customer.cash || false,
            };
        },
        
        cancelEdit() {
            this.editingCustomer = null;
            this.customerForm = {
                code: '',
                name: '',
                phoneNo: '',
                mobileNo: '',
                address: '',
                cnic: '',
                ntn: '',
                strn: '',
                cityId: '',
                categoryId: '',
                typeId: '',
                branchId: '',
                opening: 0,
                creditLimit: 0,
                active: true,
                cash: false,
            };
        },
        
        addCity() {
            const name = prompt('Enter city name:');
            if (name) {
                // TODO: Implement add city API call
                console.log('Add city:', name);
            }
        },
        
        addCategory() {
            const name = prompt('Enter category name:');
            if (name) {
                // TODO: Implement add category API call
                console.log('Add category:', name);
            }
        },
        
        addType() {
            const name = prompt('Enter type name:');
            if (name) {
                // TODO: Implement add type API call
                console.log('Add type:', name);
            }
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + (amount / 100).toFixed(2);
        },
    };
}

