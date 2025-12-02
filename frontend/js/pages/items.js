// Item Registration - Reference Design
export function renderItems() {
    return `
        <div class="item-registration-page" x-data="pageData">
            <div class="item-registration-layout">
                <div class="left-panel">
                    <div class="form-section">
                        <h3>Item Registration</h3>
                        
                        <!-- Search Section -->
                        <div class="search-section">
                            <div class="form-group">
                                <label class="search-label">Search By Barcode</label>
                                <input type="text" 
                                       class="search-input" 
                                       x-model="searchBarcode"
                                       @input="searchByBarcode()"
                                       placeholder="Scan or enter barcode">
                            </div>
                            <div class="form-group">
                                <label class="search-label">Search By Name</label>
                                <select x-model="selectedItemId" @change="loadItemDetails()">
                                    <option value="">Select Item</option>
                                    <template x-for="item in items" :key="item._id">
                                        <option :value="item._id" x-text="item.name"></option>
                                    </template>
                                </select>
                            </div>
                        </div>
                        
                        <!-- Item Details Form -->
                        <div class="item-details-form">
                            <div class="form-group">
                                <label>ID</label>
                                <input type="text" x-model="itemForm.id" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Item Name</label>
                                <input type="text" x-model="itemForm.name" required class="focused-field">
                            </div>
                            <div class="form-group">
                                <label>Item Code</label>
                                <input type="text" x-model="itemForm.code" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Given Pcs Bar Code</label>
                                <input type="text" x-model="itemForm.barcode">
                            </div>
                            <div class="form-group">
                                <label>Cost Price</label>
                                <input type="number" x-model="itemForm.costPrice" step="0.01" min="0">
                            </div>
                            <div class="form-group">
                                <label>Sale Price</label>
                                <input type="number" x-model="itemForm.salePrice" step="0.01" min="0">
                            </div>
                            <div class="form-group">
                                <label>Retail Price</label>
                                <input type="number" x-model="itemForm.retailPrice" step="0.01" min="0">
                            </div>
                            <div class="form-group">
                                <label>Incentive</label>
                                <input type="number" x-model="itemForm.incentive" step="0.01" min="0">
                            </div>
                        </div>
                        
                        <!-- Stock Information Table -->
                        <div class="stock-table-section">
                            <table class="data-table stock-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Store</th>
                                        <th>Stock In Hand</th>
                                        <th>Opening</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <template x-for="(stock, index) in itemForm.stocks" :key="index">
                                        <tr>
                                            <td x-text="index + 1"></td>
                                            <td x-text="stock.storeName || 'Shop'"></td>
                                            <td x-text="stock.stockInHand || 0"></td>
                                            <td x-text="stock.opening || 0"></td>
                                        </tr>
                                    </template>
                                    <tr x-show="!itemForm.stocks || itemForm.stocks.length === 0">
                                        <td colspan="4" class="text-center">No stock information</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                
                <div class="right-sidebar">
                    <div class="categorization-panel">
                        <h3>Categorization</h3>
                        
                        <div class="form-group">
                            <label>Company</label>
                            <div class="input-with-button">
                                <select x-model="itemForm.companyId">
                                    <option value="">Select Company</option>
                                    <template x-for="company in companies" :key="company._id">
                                        <option :value="company._id" x-text="company.name"></option>
                                    </template>
                                </select>
                                <button type="button" class="btn-icon" @click="addCompany()" title="Alt+A">+</button>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Category</label>
                            <div class="input-with-button">
                                <select x-model="itemForm.categoryId">
                                    <option value="">Select Category</option>
                                    <template x-for="category in categories" :key="category._id">
                                        <option :value="category._id" x-text="category.name"></option>
                                    </template>
                                </select>
                                <button type="button" class="btn-icon" @click="addCategory()" title="Alt+C">+</button>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Class</label>
                            <div class="input-with-button">
                                <select x-model="itemForm.classId">
                                    <option value="">Select Class</option>
                                    <template x-for="cls in classes" :key="cls._id">
                                        <option :value="cls._id" x-text="cls.name"></option>
                                    </template>
                                </select>
                                <button type="button" class="btn-icon" @click="addClass()" title="Alt+D">+</button>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>SubClass</label>
                            <div class="input-with-button">
                                <select x-model="itemForm.subClassId">
                                    <option value="">Select SubClass</option>
                                    <template x-for="subClass in subClasses" :key="subClass._id">
                                        <option :value="subClass._id" x-text="subClass.name"></option>
                                    </template>
                                </select>
                                <button type="button" class="btn-icon" @click="addSubClass()" title="Alt+F">+</button>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Supplier</label>
                            <div class="input-with-button">
                                <select x-model="itemForm.supplierId">
                                    <option value="">Select Supplier</option>
                                    <template x-for="supplier in suppliers" :key="supplier._id">
                                        <option :value="supplier._id" x-text="supplier.name"></option>
                                    </template>
                                </select>
                                <button type="button" class="btn-icon" @click="addSupplier()" title="Alt+H">+</button>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>
                                <input type="checkbox" x-model="itemForm.active" checked>
                                Active
                            </label>
                        </div>
                        
                        <div class="form-actions">
                            <button type="button" class="btn btn-save" @click="saveItem()">💾 Save</button>
                            <button type="button" class="btn btn-cancel" @click="clearForm()">✖ Clear</button>
                            <button type="button" class="btn btn-list" @click="showItemList()">📋 List</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function itemsPageData() {
    return {
        items: [],
        companies: [],
        categories: [],
        classes: [],
        subClasses: [],
        suppliers: [],
        searchBarcode: '',
        selectedItemId: '',
        itemForm: {
            id: '',
            name: '',
            code: '',
            barcode: '',
            costPrice: 0,
            salePrice: 0,
            retailPrice: 0,
            incentive: 0,
            companyId: '',
            categoryId: '',
            classId: '',
            subClassId: '',
            supplierId: '',
            active: true,
            stocks: [],
        },
        
        async init() {
            await Promise.all([
                this.loadItems(),
                this.loadCompanies(),
                this.loadCategories(),
                this.loadClasses(),
                this.loadSubClasses(),
                this.loadSuppliers(),
            ]);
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
        
        async loadCompanies() {
            try {
                const response = await window.api.get('/admin/companies');
                this.companies = response.data || [];
            } catch (error) {
                console.error('Failed to load companies:', error);
                this.companies = [];
            }
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/categories');
                this.categories = response.data || [];
            } catch (error) {
                console.error('Failed to load categories:', error);
                this.categories = [];
            }
        },
        
        async loadClasses() {
            try {
                const response = await window.api.get('/admin/classes');
                this.classes = response.data || [];
            } catch (error) {
                console.error('Failed to load classes:', error);
                this.classes = [];
            }
        },
        
        async loadSubClasses() {
            try {
                const response = await window.api.get('/admin/sub-classes');
                this.subClasses = response.data || [];
            } catch (error) {
                console.error('Failed to load sub-classes:', error);
                this.subClasses = [];
            }
        },
        
        async loadSuppliers() {
            try {
                const response = await window.api.get('/contacts?type=supplier');
                this.suppliers = response.data || [];
            } catch (error) {
                console.error('Failed to load suppliers:', error);
                this.suppliers = [];
            }
        },
        
        async searchByBarcode() {
            if (!this.searchBarcode) return;
            try {
                const response = await window.api.get(`/items?barcode=${this.searchBarcode}`);
                if (response.data && response.data.length > 0) {
                    this.loadItemDetails(response.data[0]._id);
                }
            } catch (error) {
                console.error('Failed to search by barcode:', error);
            }
        },
        
        async loadItemDetails() {
            if (!this.selectedItemId) {
                this.clearForm();
                return;
            }
            try {
                const response = await window.api.get(`/items/${this.selectedItemId}`);
                const item = response.data;
                this.itemForm = {
                    id: item._id || '',
                    name: item.name || '',
                    code: item.code || item.sku || '',
                    barcode: item.barcode || '',
                    costPrice: (item.purchasePrice || 0) / 100,
                    salePrice: (item.salePrice || 0) / 100,
                    retailPrice: (item.retailPrice || 0) / 100,
                    incentive: (item.incentive || 0) / 100,
                    companyId: item.companyId || '',
                    categoryId: item.categoryId || '',
                    classId: item.classId || '',
                    subClassId: item.subClassId || '',
                    supplierId: item.supplierId || '',
                    active: item.active !== false,
                    stocks: item.warehouseStocks || [],
                };
            } catch (error) {
                console.error('Failed to load item details:', error);
                alert('Failed to load item details');
            }
        },
        
        async saveItem() {
            try {
                const data = {
                    name: this.itemForm.name,
                    sku: this.itemForm.code,
                    barcode: this.itemForm.barcode,
                    purchasePrice: Math.round(this.itemForm.costPrice * 100),
                    salePrice: Math.round(this.itemForm.salePrice * 100),
                    retailPrice: Math.round(this.itemForm.retailPrice * 100),
                    incentive: Math.round(this.itemForm.incentive * 100),
                    companyId: this.itemForm.companyId,
                    categoryId: this.itemForm.categoryId,
                    classId: this.itemForm.classId,
                    subClassId: this.itemForm.subClassId,
                    supplierId: this.itemForm.supplierId,
                    active: this.itemForm.active,
                };
                
                if (this.itemForm.id) {
                    await window.api.put(`/items/${this.itemForm.id}`, data);
                } else {
                    await window.api.post('/items', data);
                }
                
                await this.loadItems();
                alert('Item saved successfully');
            } catch (error) {
                console.error('Failed to save item:', error);
                alert('Failed to save item: ' + (error.message || 'Unknown error'));
            }
        },
        
        clearForm() {
            this.itemForm = {
                id: '',
                name: '',
                code: '',
                barcode: '',
                costPrice: 0,
                salePrice: 0,
                retailPrice: 0,
                incentive: 0,
                companyId: '',
                categoryId: '',
                classId: '',
                subClassId: '',
                supplierId: '',
                active: true,
                stocks: [],
            };
            this.selectedItemId = '';
            this.searchBarcode = '';
        },
        
        showItemList() {
            window.router.navigate('administration/item');
        },
        
        addCompany() {
            const name = prompt('Enter company name:');
            if (name) {
                // TODO: Implement add company API
                console.log('Add company:', name);
            }
        },
        
        addCategory() {
            const name = prompt('Enter category name:');
            if (name) {
                // TODO: Implement add category API
                console.log('Add category:', name);
            }
        },
        
        addClass() {
            const name = prompt('Enter class name:');
            if (name) {
                // TODO: Implement add class API
                console.log('Add class:', name);
            }
        },
        
        addSubClass() {
            const name = prompt('Enter sub-class name:');
            if (name) {
                // TODO: Implement add sub-class API
                console.log('Add sub-class:', name);
            }
        },
        
        addSupplier() {
            const name = prompt('Enter supplier name:');
            if (name) {
                // TODO: Implement add supplier API
                console.log('Add supplier:', name);
            }
        },
    };
}
