// Quotation Entry - Reference Design
export function renderQuotation() {
    return `
        <div class="quotation-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Quotation Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Inv.No</label>
                                    <input type="text" x-model="quotationForm.quotationNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="quotationForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Customer</label>
                                    <select x-model="quotationForm.customerId" @change="loadCustomerDetails()">
                                        <option value="">Select Customer</option>
                                        <template x-for="customer in customers" :key="customer._id">
                                            <option :value="customer._id" x-text="customer.name"></option>
                                        </template>
                                    </select>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Customer Address</label>
                                    <input type="text" x-model="quotationForm.customerAddress" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>ContactNo</label>
                                    <input type="text" x-model="quotationForm.contactNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Remarks</label>
                                    <input type="text" x-model="quotationForm.remarks">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Middle Section: Item Entry -->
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
                                    <button type="button" class="btn btn-list" @click="showItemList()">List</button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Pack</label>
                                <input type="number" x-model="itemEntry.pack" min="0" step="1">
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
                                <label>Pcs Price</label>
                                <input type="number" x-model="itemEntry.price" min="0" step="0.01" @input="calculateItemTotal()">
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
                                <label>Disc%</label>
                                <input type="number" x-model="itemEntry.discountPercent" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>NetTotal</label>
                                <input type="number" x-model="itemEntry.netTotal" readonly class="readonly-field">
                            </div>
                        </div>
                        <button type="button" class="btn btn-action" @click="addItem()">Add</button>
                    </div>
                    
                    <!-- Bottom Section: Item List Table -->
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Name</th>
                                    <th>Pack</th>
                                    <th>Pcs Price</th>
                                    <th>Sub_Total</th>
                                    <th>Tax %</th>
                                    <th>Tax Rs</th>
                                    <th>Total</th>
                                    <th>Dis %</th>
                                    <th>Dis Rs</th>
                                    <th>Net Total</th>
                                    <th>Store</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="(item, index) in quotationItems" :key="index">
                                    <tr>
                                        <td x-text="item.code"></td>
                                        <td x-text="item.name"></td>
                                        <td x-text="item.pack"></td>
                                        <td x-text="formatCurrency(item.price)"></td>
                                        <td x-text="formatCurrency(item.subTotal)"></td>
                                        <td x-text="item.taxPercent + '%'"></td>
                                        <td x-text="formatCurrency(item.taxAmount)"></td>
                                        <td x-text="formatCurrency(item.total)"></td>
                                        <td x-text="item.discountPercent + '%'"></td>
                                        <td x-text="formatCurrency(item.discountAmount)"></td>
                                        <td x-text="formatCurrency(item.netTotal)"></td>
                                        <td x-text="item.storeName || 'Shop'"></td>
                                        <td>
                                            <button class="btn btn-danger btn-sm" @click="removeItem(index)">✖</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="quotationItems.length === 0">
                                    <td colspan="13" class="text-center">No items added</td>
                                </tr>
                                <tr class="total-row" x-show="quotationItems.length > 0">
                                    <td colspan="4"><strong>Total</strong></td>
                                    <td x-text="formatCurrency(calculateSubTotal())"></td>
                                    <td colspan="2"></td>
                                    <td x-text="formatCurrency(calculateTotal())"></td>
                                    <td colspan="2"></td>
                                    <td x-text="formatCurrency(calculateNetTotal())"></td>
                                    <td colspan="2"></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <!-- Right Sidebar: Summary/Totals -->
                <div class="entry-form-right">
                    <div class="summary-sidebar">
                        <h3>Summary</h3>
                        <div class="form-group">
                            <label>Total</label>
                            <input type="number" x-model="summary.total" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Discount %</label>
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
                            <label>Print Size</label>
                            <select x-model="quotationForm.printSize">
                                <option value="A4">A-4</option>
                                <option value="A5">A-5</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveQuotation()">💾 Save</button>
                <button class="btn btn-list" @click="showQuotationList()">📋 List</button>
            </div>
        </div>
    `;
}

export function quotationPageData() {
    return {
        customers: [],
        items: [],
        stores: [],
        quotationItems: [],
        quotationForm: {
            quotationNo: '',
            date: new Date().toISOString().split('T')[0],
            customerId: '',
            customerAddress: '',
            contactNo: '',
            remarks: '',
            printSize: 'A4',
        },
        itemEntry: {
            code: '',
            itemId: '',
            pack: 1,
            storeId: '',
            stock: 0,
            price: 0,
            total: 0,
            taxPercent: 0,
            taxAmount: 0,
            discountPercent: 0,
            discountAmount: 0,
            netTotal: 0,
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
        },
        
        async init() {
            await Promise.all([
                this.loadCustomers(),
                this.loadItems(),
                this.loadStores(),
            ]);
        },
        
        async loadCustomers() {
            try {
                const response = await window.api.get('/contacts?type=customer');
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
        
        async loadStores() {
            try {
                const response = await window.api.get('/admin/warehouses');
                this.stores = response.data || [];
            } catch (error) {
                console.error('Failed to load stores:', error);
                this.stores = [];
            }
        },
        
        async loadCustomerDetails() {
            if (!this.quotationForm.customerId) {
                this.quotationForm.contactNo = '';
                this.quotationForm.customerAddress = '';
                return;
            }
            try {
                const customer = this.customers.find(c => c._id === this.quotationForm.customerId);
                if (customer) {
                    this.quotationForm.contactNo = customer.phoneNo || customer.mobileNo || '';
                    this.quotationForm.customerAddress = customer.address || '';
                }
            } catch (error) {
                console.error('Failed to load customer details:', error);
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
                    price: 0,
                    total: 0,
                    taxPercent: 0,
                    taxAmount: 0,
                    discountPercent: 0,
                    discountAmount: 0,
                    netTotal: 0,
                };
                return;
            }
            try {
                const item = this.items.find(i => i._id === this.itemEntry.itemId);
                if (item) {
                    this.itemEntry.code = item.sku || item.code || '';
                    this.itemEntry.price = (item.salePrice || 0) / 100;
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
            const price = this.itemEntry.price || 0;
            this.itemEntry.total = pack * price;
            
            const discountPercent = this.itemEntry.discountPercent || 0;
            this.itemEntry.discountAmount = (this.itemEntry.total * discountPercent) / 100;
            
            const afterDiscount = this.itemEntry.total - this.itemEntry.discountAmount;
            const taxPercent = this.itemEntry.taxPercent || 0;
            this.itemEntry.taxAmount = (afterDiscount * taxPercent) / 100;
            this.itemEntry.netTotal = afterDiscount + this.itemEntry.taxAmount;
        },
        
        addItem() {
            if (!this.itemEntry.itemId || !this.itemEntry.pack || !this.itemEntry.price) {
                alert('Please fill in all required item fields');
                return;
            }
            
            const item = this.items.find(i => i._id === this.itemEntry.itemId);
            const store = this.stores.find(s => s._id === this.itemEntry.storeId);
            this.quotationItems.push({
                itemId: this.itemEntry.itemId,
                code: this.itemEntry.code,
                name: item?.name || '',
                pack: this.itemEntry.pack,
                price: this.itemEntry.price,
                subTotal: this.itemEntry.total,
                taxPercent: this.itemEntry.taxPercent,
                taxAmount: this.itemEntry.taxAmount,
                total: this.itemEntry.total,
                discountPercent: this.itemEntry.discountPercent,
                discountAmount: this.itemEntry.discountAmount,
                netTotal: this.itemEntry.netTotal,
                storeId: this.itemEntry.storeId,
                storeName: store?.name || 'Shop',
            });
            
            this.itemEntry = {
                code: '',
                itemId: '',
                pack: 1,
                storeId: '',
                stock: 0,
                price: 0,
                total: 0,
                taxPercent: 0,
                taxAmount: 0,
                discountPercent: 0,
                discountAmount: 0,
                netTotal: 0,
            };
            
            this.calculateSummary();
        },
        
        removeItem(index) {
            this.quotationItems.splice(index, 1);
            this.calculateSummary();
        },
        
        calculateSubTotal() {
            return this.quotationItems.reduce((sum, item) => sum + (item.subTotal || 0), 0);
        },
        
        calculateTotal() {
            return this.quotationItems.reduce((sum, item) => sum + (item.total || 0), 0);
        },
        
        calculateNetTotal() {
            return this.quotationItems.reduce((sum, item) => sum + (item.netTotal || 0), 0);
        },
        
        calculateSummary() {
            this.summary.total = this.calculateNetTotal();
            
            const discountPercent = this.summary.discountPercent || 0;
            this.summary.discountAmount = (this.summary.total * discountPercent) / 100;
            
            const afterDiscount = this.summary.total - this.summary.discountAmount;
            const taxPercent = this.summary.taxPercent || 0;
            this.summary.taxAmount = (afterDiscount * taxPercent) / 100;
            
            this.summary.netTotal = afterDiscount + this.summary.taxAmount + (this.summary.misc || 0) + (this.summary.freight || 0);
        },
        
        async saveQuotation() {
            try {
                const data = {
                    ...this.quotationForm,
                    items: this.quotationItems,
                    summary: this.summary,
                };
                
                await window.api.post('/sales/quotations', data);
                alert('Quotation saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save quotation:', error);
                alert('Failed to save quotation: ' + (error.message || 'Unknown error'));
            }
        },
        
        showQuotationList() {
            // TODO: Navigate to quotation list
            console.log('Show quotation list');
        },
        
        showItemList() {
            // TODO: Show item selection modal
            console.log('Show item list');
        },
        
        clearForm() {
            this.quotationForm = {
                quotationNo: '',
                date: new Date().toISOString().split('T')[0],
                customerId: '',
                customerAddress: '',
                contactNo: '',
                remarks: '',
                printSize: 'A4',
            };
            this.itemEntry = {
                code: '',
                itemId: '',
                pack: 1,
                storeId: '',
                stock: 0,
                price: 0,
                total: 0,
                taxPercent: 0,
                taxAmount: 0,
                discountPercent: 0,
                discountAmount: 0,
                netTotal: 0,
            };
            this.quotationItems = [];
            this.summary = {
                total: 0,
                discountPercent: 0,
                discountAmount: 0,
                taxPercent: 0,
                taxAmount: 0,
                misc: 0,
                freight: 0,
                netTotal: 0,
            };
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + amount.toFixed(2);
        },
    };
}

