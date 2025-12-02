// Purchase Order - Reference Design
export function renderPurchaseOrder() {
    return `
        <div class="purchase-order-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Invoice and Supplier Details (Light Purple) -->
                    <div class="form-section invoice-section purchase-order-header">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Invoice.No</label>
                                    <input type="text" x-model="orderForm.orderNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="orderForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Supplier</label>
                                    <select x-model="orderForm.supplierId" @change="loadSupplierDetails()">
                                        <option value="">Select Supplier</option>
                                        <template x-for="supplier in suppliers" :key="supplier._id">
                                            <option :value="supplier._id" x-text="supplier.name"></option>
                                        </template>
                                    </select>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Select Category</label>
                                    <select x-model="orderForm.categoryId">
                                        <option value="">Select Category</option>
                                        <template x-for="category in categories" :key="category._id">
                                            <option :value="category._id" x-text="category.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>PO.No</label>
                                    <input type="text" x-model="orderForm.poNo">
                                </div>
                                <div class="form-group">
                                    <label>Remarks</label>
                                    <input type="text" x-model="orderForm.remarks">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Middle Section: Item Entry (Light Blue) -->
                    <div class="form-section item-entry-section">
                        <div class="item-entry-grid">
                            <div class="form-group">
                                <label>Code</label>
                                <input type="text" x-model="itemEntry.code">
                            </div>
                            <div class="form-group">
                                <label>Name</label>
                                <select x-model="itemEntry.itemId" @change="loadItemDetails()">
                                    <option value="">Select Item</option>
                                    <template x-for="item in items" :key="item._id">
                                        <option :value="item._id" x-text="item.name"></option>
                                    </template>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Pack</label>
                                <input type="number" x-model="itemEntry.pack" min="0" step="1">
                            </div>
                            <div class="form-group">
                                <label>PackPrice</label>
                                <input type="number" x-model="itemEntry.packPrice" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Pcs Price</label>
                                <input type="number" x-model="itemEntry.pcsPrice" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Total</label>
                                <input type="number" x-model="itemEntry.total" readonly class="readonly-field">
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
                                <label>Tax %</label>
                                <input type="number" x-model="itemEntry.taxPercent" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Tax Rs</label>
                                <input type="number" x-model="itemEntry.taxAmount" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Total</label>
                                <input type="number" x-model="itemEntry.finalTotal" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Select Category</label>
                                <select x-model="itemEntry.categoryId">
                                    <option value="">Select Category</option>
                                    <template x-for="category in categories" :key="category._id">
                                        <option :value="category._id" x-text="category.name"></option>
                                    </template>
                                </select>
                            </div>
                        </div>
                        <div class="item-entry-actions">
                            <button type="button" class="btn btn-list" @click="showItemList()">List</button>
                            <button type="button" class="btn btn-action" @click="addItem()">Add</button>
                            <button type="button" class="btn btn-cancel" @click="clearItemEntry()">Clear</button>
                        </div>
                    </div>
                    
                    <!-- Bottom Section: Item List Table (Green Headers) -->
                    <div class="table-container">
                        <table class="data-table purchase-order-table">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Name</th>
                                    <th>Pack</th>
                                    <th>Pcs Price</th>
                                    <th>SubTotal</th>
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
                                <template x-for="(item, index) in orderItems" :key="index">
                                    <tr>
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
                                        <td>
                                            <button class="btn btn-danger btn-sm" @click="removeItem(index)">✖</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="orderItems.length === 0">
                                    <td colspan="13" class="text-center">No items added</td>
                                </tr>
                                <tr class="total-row" x-show="orderItems.length > 0">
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
                
                <!-- Right Sidebar: Summary -->
                <div class="entry-form-right">
                    <div class="summary-sidebar">
                        <h3>Summary</h3>
                        <div class="form-group">
                            <label>Total</label>
                            <input type="number" x-model="summary.total" readonly class="readonly-field">
                        </div>
                        <div class="form-actions">
                            <button class="btn btn-save" @click="saveOrder()">💾 Save</button>
                            <button class="btn btn-list" @click="showOrderList()">📋 List</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function purchaseOrderPageData() {
    return {
        suppliers: [],
        items: [],
        categories: [],
        stores: [],
        orderItems: [],
        orderForm: {
            orderNo: '',
            date: new Date().toISOString().split('T')[0],
            supplierId: '',
            categoryId: '',
            poNo: '',
            remarks: '',
        },
        itemEntry: {
            code: '',
            itemId: '',
            pack: 1,
            packPrice: 0,
            pcsPrice: 0,
            total: 0,
            discountPercent: 0,
            discountAmount: 0,
            netTotal: 0,
            taxPercent: 0,
            taxAmount: 0,
            finalTotal: 0,
            categoryId: '',
        },
        summary: {
            total: 0,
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
            // Load supplier details if needed
        },
        
        async loadItemDetails() {
            if (!this.itemEntry.itemId) {
                this.clearItemEntry();
                return;
            }
            try {
                const item = this.items.find(i => i._id === this.itemEntry.itemId);
                if (item) {
                    this.itemEntry.code = item.sku || item.code || '';
                    this.itemEntry.pcsPrice = (item.purchasePrice || 0) / 100;
                    this.itemEntry.taxPercent = item.taxRate || 0;
                    this.calculateItemTotal();
                }
            } catch (error) {
                console.error('Failed to load item details:', error);
            }
        },
        
        calculateItemTotal() {
            const pack = this.itemEntry.pack || 1;
            const pcsPrice = this.itemEntry.pcsPrice || 0;
            this.itemEntry.total = pack * pcsPrice;
            
            const discountPercent = this.itemEntry.discountPercent || 0;
            this.itemEntry.discountAmount = (this.itemEntry.total * discountPercent) / 100;
            this.itemEntry.netTotal = this.itemEntry.total - this.itemEntry.discountAmount;
            
            const taxPercent = this.itemEntry.taxPercent || 0;
            this.itemEntry.taxAmount = (this.itemEntry.netTotal * taxPercent) / 100;
            this.itemEntry.finalTotal = this.itemEntry.netTotal + this.itemEntry.taxAmount;
        },
        
        addItem() {
            if (!this.itemEntry.itemId || !this.itemEntry.pack || !this.itemEntry.pcsPrice) {
                alert('Please fill in all required item fields');
                return;
            }
            
            const item = this.items.find(i => i._id === this.itemEntry.itemId);
            this.orderItems.push({
                itemId: this.itemEntry.itemId,
                code: this.itemEntry.code,
                name: item?.name || '',
                pack: this.itemEntry.pack,
                packPrice: this.itemEntry.packPrice,
                pcsPrice: this.itemEntry.pcsPrice,
                subTotal: this.itemEntry.total,
                taxPercent: this.itemEntry.taxPercent,
                taxAmount: this.itemEntry.taxAmount,
                total: this.itemEntry.total,
                discountPercent: this.itemEntry.discountPercent,
                discountAmount: this.itemEntry.discountAmount,
                netTotal: this.itemEntry.finalTotal,
                categoryId: this.itemEntry.categoryId,
            });
            
            this.clearItemEntry();
            this.calculateSummary();
        },
        
        clearItemEntry() {
            this.itemEntry = {
                code: '',
                itemId: '',
                pack: 1,
                packPrice: 0,
                pcsPrice: 0,
                total: 0,
                discountPercent: 0,
                discountAmount: 0,
                netTotal: 0,
                taxPercent: 0,
                taxAmount: 0,
                finalTotal: 0,
                categoryId: '',
            };
        },
        
        removeItem(index) {
            this.orderItems.splice(index, 1);
            this.calculateSummary();
        },
        
        calculateSubTotal() {
            return this.orderItems.reduce((sum, item) => sum + (item.subTotal || 0), 0);
        },
        
        calculateTotal() {
            return this.orderItems.reduce((sum, item) => sum + (item.total || 0), 0);
        },
        
        calculateNetTotal() {
            return this.orderItems.reduce((sum, item) => sum + (item.netTotal || 0), 0);
        },
        
        calculateSummary() {
            this.summary.total = this.calculateNetTotal();
        },
        
        async saveOrder() {
            try {
                const data = {
                    ...this.orderForm,
                    items: this.orderItems,
                    summary: this.summary,
                };
                
                await window.api.post('/purchases/orders', data);
                alert('Purchase order saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save purchase order:', error);
                alert('Failed to save purchase order: ' + (error.message || 'Unknown error'));
            }
        },
        
        showOrderList() {
            // TODO: Navigate to purchase order list
            console.log('Show order list');
        },
        
        showItemList() {
            // TODO: Show item selection modal
            console.log('Show item list');
        },
        
        clearForm() {
            this.orderForm = {
                orderNo: '',
                date: new Date().toISOString().split('T')[0],
                supplierId: '',
                categoryId: '',
                poNo: '',
                remarks: '',
            };
            this.clearItemEntry();
            this.orderItems = [];
            this.summary = { total: 0 };
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + amount.toFixed(2);
        },
    };
}

