// Purchase Entry - EXACT Reference Design Match

export function renderPurchaseEntry() {
    return `
        <div class="purchase-entry-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Invoice Details (Light Purple Background) -->
                    <div class="form-section invoice-section purchase-header">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Invoice.No</label>
                                    <input type="text" x-model="invoiceForm.invoiceNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="invoiceForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Supplier</label>
                                    <div class="input-with-button">
                                        <select x-model="invoiceForm.supplierId" @change="loadSupplierDetails()">
                                            <option value="">Select Supplier</option>
                                            <template x-for="supplier in suppliers" :key="supplier._id">
                                                <option :value="supplier._id" x-text="supplier.name"></option>
                                            </template>
                                        </select>
                                        <button type="button" class="btn-icon" @click="addSupplier()">+</button>
                                        <button type="button" class="btn btn-refresh" @click="refreshSuppliers()">🔄</button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Ref No</label>
                                    <input type="text" x-model="invoiceForm.refNo">
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Bilty No</label>
                                    <input type="text" x-model="invoiceForm.biltyNo">
                                </div>
                                <div class="form-group">
                                    <label>Remarks</label>
                                    <input type="text" x-model="invoiceForm.remarks">
                                </div>
                                <div class="form-group">
                                    <label>Select Category</label>
                                    <div class="input-with-button">
                                        <select x-model="invoiceForm.categoryId">
                                            <option value="">Select Category</option>
                                            <template x-for="category in categories" :key="category._id">
                                                <option :value="category._id" x-text="category.name"></option>
                                            </template>
                                        </select>
                                        <button type="button" class="btn-icon" @click="addCategory()">+</button>
                                        <button type="button" class="btn btn-refresh" @click="refreshCategories()">🔄</button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <button class="btn" :class="invoiceForm.posted ? 'btn-success' : 'btn-warning'" @click="togglePosted()">
                                        <span x-text="invoiceForm.posted ? 'Posted' : 'Un-Posted'"></span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Middle Section: Item Entry (Light Blue Background) -->
                    <div class="form-section item-entry-section">
                        <div class="item-entry-grid">
                            <div class="form-group">
                                <label>Code</label>
                                <input type="text" x-model="itemEntry.code">
                            </div>
                            <div class="form-group">
                                <label>Name</label>
                                <div class="input-with-button">
                                    <select x-model="itemEntry.itemId" @change="loadItemDetails()">
                                        <option value="">Select Item</option>
                                        <template x-for="item in items" :key="item._id">
                                            <option :value="item._id" x-text="item.name"></option>
                                        </template>
                                    </select>
                                    <button type="button" class="btn-icon" @click="addItem()">+</button>
                                    <button type="button" class="btn btn-refresh" @click="refreshItems()">🔄</button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Pack</label>
                                <input type="number" x-model="itemEntry.pack" min="0" step="1" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Store</label>
                                <select x-model="itemEntry.storeId">
                                    <option value="">Shop</option>
                                    <template x-for="store in stores" :key="store._id">
                                        <option :value="store._id" x-text="store.name"></option>
                                    </template>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Stock</label>
                                <input type="number" x-model="itemEntry.stock" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Cost Price</label>
                                <input type="number" x-model="itemEntry.costPrice" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Total</label>
                                <input type="number" x-model="itemEntry.total" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Tax %</label>
                                <input type="number" x-model="itemEntry.taxPercent" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Rs</label>
                                <input type="number" x-model="itemEntry.taxAmount" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Dis %</label>
                                <input type="number" x-model="itemEntry.discountPercent" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Dis Rs</label>
                                <input type="number" x-model="itemEntry.discountAmount" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>NetTotal</label>
                                <input type="number" x-model="itemEntry.netTotal" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Sale Price</label>
                                <input type="number" x-model="itemEntry.salePrice" min="0" step="0.01">
                            </div>
                            <div class="form-group">
                                <label>Total</label>
                                <input type="number" x-model="itemEntry.finalTotal" readonly class="readonly-field">
                            </div>
                        </div>
                        <button type="button" class="btn btn-action" @click="addItemToInvoice()">Add</button>
                    </div>
                    
                    <!-- Bottom Section: Item List Table (Blue Headers) -->
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Sr.No</th>
                                    <th>Code</th>
                                    <th>Name</th>
                                    <th>Pack</th>
                                    <th>Pcs Price</th>
                                    <th>Sub Total</th>
                                    <th>Tax %</th>
                                    <th>Tax Rs</th>
                                    <th>Total</th>
                                    <th>Dis %</th>
                                    <th>Dis Rs</th>
                                    <th>Net Total</th>
                                    <th>Store</th>
                                    <th>Pcs Sale Price</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="(item, index) in invoiceItems" :key="index">
                                    <tr>
                                        <td x-text="index + 1"></td>
                                        <td x-text="item.code"></td>
                                        <td x-text="item.name"></td>
                                        <td x-text="item.pack"></td>
                                        <td x-text="formatCurrency(item.pcsPrice)"></td>
                                        <td x-text="formatCurrency(item.subTotal)"></td>
                                        <td x-text="item.taxPercent + '%'"></td>
                                        <td x-text="formatCurrency(item.taxAmount)"></td>
                                        <td x-text="formatCurrency(item.total)"></td>
                                        <td x-text="item.discountPercent + '%'"></td>
                                        <td x-text="formatCurrency(item.discountAmount)"></td>
                                        <td x-text="formatCurrency(item.netTotal)"></td>
                                        <td x-text="item.storeName || 'Shop'"></td>
                                        <td x-text="formatCurrency(item.salePrice)"></td>
                                        <td>
                                            <button class="btn btn-danger btn-sm" @click="removeItem(index)">✖</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="invoiceItems.length === 0">
                                    <td colspan="15" class="text-center">No items added</td>
                                </tr>
                                <tr class="total-row" x-show="invoiceItems.length > 0">
                                    <td colspan="5"><strong>Total</strong></td>
                                    <td x-text="formatCurrency(calculateSubTotal())"></td>
                                    <td colspan="2"></td>
                                    <td x-text="formatCurrency(calculateTotal())"></td>
                                    <td colspan="2"></td>
                                    <td x-text="formatCurrency(calculateNetTotal())"></td>
                                    <td colspan="3"></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <!-- Right Sidebar: Summary Totals (Light Beige Background) -->
                <div class="entry-form-right">
                    <div class="summary-sidebar">
                        <h3>Summary</h3>
                        <div class="form-group">
                            <label>Total</label>
                            <input type="number" x-model="summary.total" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Dis%</label>
                            <div class="input-group">
                                <input type="number" x-model="summary.discountPercent" min="0" step="0.01" @input="calculateSummary()">
                                <span>Rs</span>
                                <input type="number" x-model="summary.discountAmount" readonly class="readonly-field">
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Tax %</label>
                            <div class="input-group">
                                <input type="number" x-model="summary.taxPercent" min="0" step="0.01" @input="calculateSummary()">
                                <span>Rs</span>
                                <input type="number" x-model="summary.taxAmount" readonly class="readonly-field">
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Misc</label>
                            <input type="number" x-model="summary.misc" min="0" step="0.01" @input="calculateSummary()">
                        </div>
                        <div class="form-group">
                            <label>Freight</label>
                            <input type="number" x-model="summary.freight" min="0" step="0.01" @input="calculateSummary()">
                        </div>
                        <div class="form-group">
                            <label>Net Total</label>
                            <input type="number" x-model="summary.netTotal" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Paid</label>
                            <input type="number" x-model="summary.paid" min="0" step="0.01" @input="calculateSummary()">
                        </div>
                        <div class="form-group">
                            <label>Inv Balance</label>
                            <input type="number" x-model="summary.invBalance" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Pre Balance</label>
                            <input type="number" x-model="summary.preBalance" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>New Balance</label>
                            <input type="number" x-model="summary.newBalance" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Pay Mode</label>
                            <select x-model="invoiceForm.payMode">
                                <option value="credit">Credit</option>
                                <option value="cash">Cash</option>
                                <option value="bank">Bank</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <a href="#" class="search-invoice-link" @click.prevent="searchInvoice()">Search Invoice (Alt+X)</a>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-danger" @click="holdInvoice()">📁 Hold Inv</button>
                <button class="btn btn-save" @click="saveInvoice()">💾 Save</button>
                <button class="btn btn-danger" @click="showUnpostedList()">📋 Unposted List</button>
                <button class="btn btn-list" @click="showInvoiceList()">📋 List</button>
                <span style="margin-left: 1rem;">0 Price</span>
                <input type="number" x-model="applyDiscount.amount" style="width: 100px; margin: 0 0.5rem;">
                <span>Apply Discount</span>
                <input type="number" x-model="applyDiscount.percent" style="width: 80px; margin: 0 0.5rem;">
                <select x-model="applyDiscount.type" style="width: 60px;">
                    <option value="percent">%</option>
                    <option value="amount">Rs</option>
                </select>
            </div>
        </div>
    `;
}

export function purchaseEntryPageData() {
    return {
        suppliers: [],
        items: [],
        categories: [],
        stores: [],
        invoiceItems: [],
        invoiceForm: {
            invoiceNo: '',
            date: new Date().toISOString().split('T')[0],
            supplierId: '',
            refNo: '',
            biltyNo: '',
            remarks: '',
            categoryId: '',
            payMode: 'credit',
            posted: false,
        },
        itemEntry: {
            code: '',
            itemId: '',
            pack: 1,
            storeId: '',
            stock: 0,
            costPrice: 0,
            total: 0,
            taxPercent: 0,
            taxAmount: 0,
            discountPercent: 0,
            discountAmount: 0,
            netTotal: 0,
            salePrice: 0,
            finalTotal: 0,
        },
        summary: {
            total: 0,
            discountPercent: 0,
            discountAmount: 0,
            taxPercent: 0,
            taxAmount: 0,
            misc: 0,
            freight: 0,
            netTotal: 0,
            paid: 0,
            invBalance: 0,
            preBalance: 0,
            newBalance: 0,
        },
        applyDiscount: {
            amount: 0,
            percent: 0,
            type: 'percent',
        },
        
        async init() {
            await Promise.all([
                this.loadSuppliers(),
                this.loadItems(),
                this.loadCategories(),
                this.loadStores(),
            ]);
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
        
        async loadItems() {
            try {
                const response = await window.api.get('/items');
                this.items = response.data || [];
            } catch (error) {
                console.error('Failed to load items:', error);
                this.items = [];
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
        
        async loadStores() {
            try {
                const response = await window.api.get('/admin/warehouses');
                this.stores = response.data || [];
            } catch (error) {
                console.error('Failed to load stores:', error);
                this.stores = [];
            }
        },
        
        async loadSupplierDetails() {
            if (!this.invoiceForm.supplierId) {
                this.summary.preBalance = 0;
                return;
            }
            try {
                const supplier = this.suppliers.find(s => s._id === this.invoiceForm.supplierId);
                if (supplier) {
                    this.summary.preBalance = (supplier.outstandingBalance || 0) / 100;
                    this.calculateSummary();
                }
            } catch (error) {
                console.error('Failed to load supplier details:', error);
            }
        },
        
        async loadItemDetails() {
            if (!this.itemEntry.itemId) {
                this.itemEntry = {
                    code: '',
                    itemId: '',
                    pack: 1,
                    storeId: '',
                    stock: 0,
                    costPrice: 0,
                    total: 0,
                    taxPercent: 0,
                    taxAmount: 0,
                    discountPercent: 0,
                    discountAmount: 0,
                    netTotal: 0,
                    salePrice: 0,
                    finalTotal: 0,
                };
                return;
            }
            try {
                const item = this.items.find(i => i._id === this.itemEntry.itemId);
                if (item) {
                    this.itemEntry.code = item.sku || item.code || '';
                    this.itemEntry.costPrice = (item.purchasePrice || 0) / 100;
                    this.itemEntry.salePrice = (item.salePrice || 0) / 100;
                    this.itemEntry.taxPercent = item.taxRate || 0;
                    if (this.itemEntry.storeId) {
                        const stock = item.warehouseStocks?.find(ws => ws.warehouseId === this.itemEntry.storeId);
                        this.itemEntry.stock = stock?.qty || 0;
                    }
                    this.calculateItemTotal();
                }
            } catch (error) {
                console.error('Failed to load item details:', error);
            }
        },
        
        calculateItemTotal() {
            const pack = this.itemEntry.pack || 1;
            const costPrice = this.itemEntry.costPrice || 0;
            this.itemEntry.total = pack * costPrice;
            
            const discountPercent = this.itemEntry.discountPercent || 0;
            this.itemEntry.discountAmount = (this.itemEntry.total * discountPercent) / 100;
            
            const afterDiscount = this.itemEntry.total - this.itemEntry.discountAmount;
            const taxPercent = this.itemEntry.taxPercent || 0;
            this.itemEntry.taxAmount = (afterDiscount * taxPercent) / 100;
            this.itemEntry.netTotal = afterDiscount + this.itemEntry.taxAmount;
            this.itemEntry.finalTotal = this.itemEntry.netTotal;
        },
        
        addItemToInvoice() {
            if (!this.itemEntry.itemId || !this.itemEntry.pack || !this.itemEntry.costPrice) {
                alert('Please fill in all required item fields');
                return;
            }
            
            const item = this.items.find(i => i._id === this.itemEntry.itemId);
            const store = this.stores.find(s => s._id === this.itemEntry.storeId);
            this.invoiceItems.push({
                itemId: this.itemEntry.itemId,
                code: this.itemEntry.code,
                name: item?.name || '',
                pack: this.itemEntry.pack,
                pcsPrice: this.itemEntry.costPrice,
                subTotal: this.itemEntry.total,
                taxPercent: this.itemEntry.taxPercent,
                taxAmount: this.itemEntry.taxAmount,
                total: this.itemEntry.total,
                discountPercent: this.itemEntry.discountPercent,
                discountAmount: this.itemEntry.discountAmount,
                netTotal: this.itemEntry.netTotal,
                salePrice: this.itemEntry.salePrice,
                storeId: this.itemEntry.storeId,
                storeName: store?.name || 'Shop',
            });
            
            this.itemEntry = {
                code: '',
                itemId: '',
                pack: 1,
                storeId: '',
                stock: 0,
                costPrice: 0,
                total: 0,
                taxPercent: 0,
                taxAmount: 0,
                discountPercent: 0,
                discountAmount: 0,
                netTotal: 0,
                salePrice: 0,
                finalTotal: 0,
            };
            
            this.calculateSummary();
        },
        
        removeItem(index) {
            this.invoiceItems.splice(index, 1);
            this.calculateSummary();
        },
        
        calculateSubTotal() {
            return this.invoiceItems.reduce((sum, item) => sum + (item.subTotal || 0), 0);
        },
        
        calculateTotal() {
            return this.invoiceItems.reduce((sum, item) => sum + (item.total || 0), 0);
        },
        
        calculateNetTotal() {
            return this.invoiceItems.reduce((sum, item) => sum + (item.netTotal || 0), 0);
        },
        
        calculateSummary() {
            this.summary.total = this.calculateNetTotal();
            
            const discountPercent = this.summary.discountPercent || 0;
            this.summary.discountAmount = (this.summary.total * discountPercent) / 100;
            
            const afterDiscount = this.summary.total - this.summary.discountAmount;
            const taxPercent = this.summary.taxPercent || 0;
            this.summary.taxAmount = (afterDiscount * taxPercent) / 100;
            
            this.summary.netTotal = afterDiscount + this.summary.taxAmount + (this.summary.misc || 0) + (this.summary.freight || 0);
            this.summary.invBalance = this.summary.netTotal - (this.summary.paid || 0);
            this.summary.newBalance = (this.summary.preBalance || 0) + this.summary.invBalance;
        },
        
        togglePosted() {
            this.invoiceForm.posted = !this.invoiceForm.posted;
        },
        
        async saveInvoice() {
            try {
                const data = {
                    ...this.invoiceForm,
                    items: this.invoiceItems,
                    summary: this.summary,
                    type: 'purchase',
                };
                
                await window.api.post('/purchases/invoices', data);
                alert('Purchase invoice saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save purchase invoice:', error);
                alert('Failed to save purchase invoice: ' + (error.message || 'Unknown error'));
            }
        },
        
        holdInvoice() {
            // TODO: Implement hold invoice
            console.log('Hold invoice');
        },
        
        showUnpostedList() {
            // TODO: Navigate to unposted list
            console.log('Show unposted list');
        },
        
        showInvoiceList() {
            // TODO: Navigate to invoice list
            console.log('Show invoice list');
        },
        
        searchInvoice() {
            const invoiceNo = prompt('Enter invoice number:');
            if (invoiceNo) {
                // TODO: Load invoice by number
                console.log('Search invoice:', invoiceNo);
            }
        },
        
        addSupplier() {
            // TODO: Show supplier form
            console.log('Add supplier');
        },
        
        refreshSuppliers() {
            this.loadSuppliers();
        },
        
        addCategory() {
            // TODO: Show category form
            console.log('Add category');
        },
        
        refreshCategories() {
            this.loadCategories();
        },
        
        addItem() {
            // TODO: Show item form
            console.log('Add item');
        },
        
        refreshItems() {
            this.loadItems();
        },
        
        clearForm() {
            this.invoiceForm = {
                invoiceNo: '',
                date: new Date().toISOString().split('T')[0],
                supplierId: '',
                refNo: '',
                biltyNo: '',
                remarks: '',
                categoryId: '',
                payMode: 'credit',
                posted: false,
            };
            this.itemEntry = {
                code: '',
                itemId: '',
                pack: 1,
                storeId: '',
                stock: 0,
                costPrice: 0,
                total: 0,
                taxPercent: 0,
                taxAmount: 0,
                discountPercent: 0,
                discountAmount: 0,
                netTotal: 0,
                salePrice: 0,
                finalTotal: 0,
            };
            this.invoiceItems = [];
            this.summary = {
                total: 0,
                discountPercent: 0,
                discountAmount: 0,
                taxPercent: 0,
                taxAmount: 0,
                misc: 0,
                freight: 0,
                netTotal: 0,
                paid: 0,
                invBalance: 0,
                preBalance: 0,
                newBalance: 0,
            };
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + amount.toFixed(2);
        },
    };
}

