// Sale Return Entry - Reference Design
export function renderSaleReturn() {
    return `
        <div class="sale-return-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Invoice and Customer Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Inv.No</label>
                                    <input type="text" x-model="invoiceForm.invoiceNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Customer</label>
                                    <select x-model="invoiceForm.customerId" @change="loadCustomerDetails()">
                                        <option value="">Select Customer</option>
                                        <template x-for="customer in customers" :key="customer._id">
                                            <option :value="customer._id" x-text="customer.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>ContactNo</label>
                                    <input type="text" x-model="invoiceForm.contactNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="invoiceForm.date" required>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>DC No</label>
                                    <input type="text" x-model="invoiceForm.dcNo">
                                </div>
                                <div class="form-group">
                                    <label>Select Transporter</label>
                                    <select x-model="invoiceForm.transporterId">
                                        <option value="">Select Transporter</option>
                                        <template x-for="transporter in transporters" :key="transporter._id">
                                            <option :value="transporter._id" x-text="transporter.name"></option>
                                        </template>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Bilty No</label>
                                    <input type="text" x-model="invoiceForm.biltyNo">
                                </div>
                                <div class="form-group">
                                    <label>Remarks</label>
                                    <input type="text" x-model="invoiceForm.remarks">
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
                                <label>Price</label>
                                <input type="number" x-model="itemEntry.price" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Total</label>
                                <input type="number" x-model="itemEntry.total" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Tax %</label>
                                <input type="number" x-model="itemEntry.taxPercent" min="0" step="0.01" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Disc%</label>
                                <input type="number" x-model="itemEntry.discountPercent" min="0" step="0.01" @input="calculateItemTotal()">
                            </div>
                            <div class="form-group">
                                <label>Rs</label>
                                <input type="number" x-model="itemEntry.discountAmount" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>NetTotal</label>
                                <input type="number" x-model="itemEntry.netTotal" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Remarks</label>
                                <input type="text" x-model="itemEntry.remarks">
                            </div>
                        </div>
                        <button type="button" class="btn btn-action" @click="addItem()">Add</button>
                    </div>
                    
                    <!-- Bottom Section: Returned Items Table -->
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Sr.No</th>
                                    <th>Code</th>
                                    <th>Name</th>
                                    <th>Pack</th>
                                    <th>Price</th>
                                    <th>Sub_Total</th>
                                    <th>Tax %</th>
                                    <th>Tax Rs</th>
                                    <th>Total</th>
                                    <th>Dis %</th>
                                    <th>Dis Rs</th>
                                    <th>Net Total</th>
                                    <th>Remarks</th>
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
                                        <td x-text="formatCurrency(item.price)"></td>
                                        <td x-text="formatCurrency(item.subTotal)"></td>
                                        <td x-text="item.taxPercent + '%'"></td>
                                        <td x-text="formatCurrency(item.taxAmount)"></td>
                                        <td x-text="formatCurrency(item.total)"></td>
                                        <td x-text="item.discountPercent + '%'"></td>
                                        <td x-text="formatCurrency(item.discountAmount)"></td>
                                        <td x-text="formatCurrency(item.netTotal)"></td>
                                        <td x-text="item.remarks || ''"></td>
                                        <td>
                                            <button class="btn btn-danger btn-sm" @click="removeItem(index)">✖</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="invoiceItems.length === 0">
                                    <td colspan="14" class="text-center">No items added</td>
                                </tr>
                                <tr class="total-row" x-show="invoiceItems.length > 0">
                                    <td colspan="5"><strong>Total</strong></td>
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
                
                <!-- Right Sidebar: Summary and Payment -->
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
                            <label>Print Size</label>
                            <select x-model="invoiceForm.printSize">
                                <option value="A4">A-4</option>
                                <option value="A5">A-5</option>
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
                <button class="btn btn-save" @click="saveInvoice()">💾 Save</button>
                <button class="btn btn-save-print" @click="saveAndPrint()">🖨️ Save & Print</button>
                <button class="btn btn-list" @click="showInvoiceList()">📋 List</button>
            </div>
        </div>
    `;
}

export function saleReturnPageData() {
    return {
        customers: [],
        items: [],
        stores: [],
        transporters: [],
        invoiceItems: [],
        invoiceForm: {
            invoiceNo: '',
            customerId: '',
            contactNo: '',
            date: new Date().toISOString().split('T')[0],
            dcNo: '',
            transporterId: '',
            biltyNo: '',
            remarks: '',
            payMode: 'credit',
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
            discountPercent: 0,
            discountAmount: 0,
            netTotal: 0,
            remarks: '',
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
        
        async init() {
            await Promise.all([
                this.loadCustomers(),
                this.loadItems(),
                this.loadStores(),
                this.loadTransporters(),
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
        
        async loadTransporters() {
            try {
                const response = await window.api.get('/admin/transporters');
                this.transporters = response.data || [];
            } catch (error) {
                console.error('Failed to load transporters:', error);
                this.transporters = [];
            }
        },
        
        async loadCustomerDetails() {
            if (!this.invoiceForm.customerId) {
                this.invoiceForm.contactNo = '';
                this.summary.preBalance = 0;
                return;
            }
            try {
                const customer = this.customers.find(c => c._id === this.invoiceForm.customerId);
                if (customer) {
                    this.invoiceForm.contactNo = customer.phoneNo || customer.mobileNo || '';
                    this.summary.preBalance = (customer.outstandingBalance || 0) / 100;
                    this.calculateSummary();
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
                    discountPercent: 0,
                    discountAmount: 0,
                    netTotal: 0,
                    remarks: '',
                };
                return;
            }
            try {
                const item = this.items.find(i => i._id === this.itemEntry.itemId);
                if (item) {
                    this.itemEntry.code = item.sku || item.code || '';
                    this.itemEntry.price = (item.salePrice || 0) / 100;
                    this.itemEntry.taxPercent = item.taxRate || 0;
                    // Load stock for selected store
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
            const taxAmount = (afterDiscount * taxPercent) / 100;
            
            this.itemEntry.netTotal = afterDiscount + taxAmount;
        },
        
        addItem() {
            if (!this.itemEntry.itemId || !this.itemEntry.pack || !this.itemEntry.price) {
                alert('Please fill in all required item fields');
                return;
            }
            
            const item = this.items.find(i => i._id === this.itemEntry.itemId);
            this.invoiceItems.push({
                itemId: this.itemEntry.itemId,
                code: this.itemEntry.code,
                name: item?.name || '',
                pack: this.itemEntry.pack,
                price: this.itemEntry.price,
                subTotal: this.itemEntry.total,
                taxPercent: this.itemEntry.taxPercent,
                taxAmount: (this.itemEntry.netTotal - (this.itemEntry.total - this.itemEntry.discountAmount)),
                total: this.itemEntry.total,
                discountPercent: this.itemEntry.discountPercent,
                discountAmount: this.itemEntry.discountAmount,
                netTotal: this.itemEntry.netTotal,
                remarks: this.itemEntry.remarks,
                storeId: this.itemEntry.storeId,
            });
            
            // Reset item entry
            this.itemEntry = {
                code: '',
                itemId: '',
                pack: 1,
                storeId: '',
                stock: 0,
                price: 0,
                total: 0,
                taxPercent: 0,
                discountPercent: 0,
                discountAmount: 0,
                netTotal: 0,
                remarks: '',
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
        
        async saveInvoice() {
            try {
                const data = {
                    ...this.invoiceForm,
                    items: this.invoiceItems,
                    summary: this.summary,
                    type: 'sale-return',
                };
                
                await window.api.post('/sales/returns', data);
                alert('Sale return saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save sale return:', error);
                alert('Failed to save sale return: ' + (error.message || 'Unknown error'));
            }
        },
        
        async saveAndPrint() {
            await this.saveInvoice();
            // TODO: Implement print functionality
            window.print();
        },
        
        showInvoiceList() {
            // TODO: Navigate to sale return list
            console.log('Show invoice list');
        },
        
        showItemList() {
            // TODO: Show item selection modal
            console.log('Show item list');
        },
        
        searchInvoice() {
            // TODO: Implement invoice search
            const invoiceNo = prompt('Enter invoice number:');
            if (invoiceNo) {
                console.log('Search invoice:', invoiceNo);
            }
        },
        
        clearForm() {
            this.invoiceForm = {
                invoiceNo: '',
                customerId: '',
                contactNo: '',
                date: new Date().toISOString().split('T')[0],
                dcNo: '',
                transporterId: '',
                biltyNo: '',
                remarks: '',
                payMode: 'credit',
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
                discountPercent: 0,
                discountAmount: 0,
                netTotal: 0,
                remarks: '',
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

