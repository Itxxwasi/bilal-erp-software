// Stock Screens - Reference Design
import { renderInventory, inventoryPageData } from './inventory.js';

// Stock Available
export function renderStockAvailable() {
    return `
        <div class="stock-available-page" x-data="pageData">
            <div class="form-section">
                <h3>Stock Available</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Warehouse</label>
                            <select x-model="filterForm.warehouseId" @change="loadStock()">
                                <option value="">All Warehouses</option>
                                <template x-for="warehouse in warehouses" :key="warehouse._id">
                                    <option :value="warehouse._id" x-text="warehouse.name"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Category</label>
                            <select x-model="filterForm.categoryId" @change="loadStock()">
                                <option value="">All Categories</option>
                                <template x-for="category in categories" :key="category._id">
                                    <option :value="category._id" x-text="category.name"></option>
                                </template>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Search Item</label>
                            <input type="text" x-model="filterForm.search" @input="loadStock()" placeholder="Search by name or code">
                        </div>
                        <div class="form-group">
                            <button class="btn btn-action" @click="exportStock()">📥 Export</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Item Code</th>
                            <th>Item Name</th>
                            <th>Category</th>
                            <th>Warehouse</th>
                            <th>Available Qty</th>
                            <th>Unit</th>
                            <th>Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="stock in stockItems" :key="stock._id">
                            <tr>
                                <td x-text="stock.item?.sku || stock.item?.code || ''"></td>
                                <td x-text="stock.item?.name || ''"></td>
                                <td x-text="stock.item?.categoryId?.name || ''"></td>
                                <td x-text="stock.warehouse?.name || ''"></td>
                                <td x-text="stock.qty || 0"></td>
                                <td x-text="stock.item?.unit || 'pcs'"></td>
                                <td x-text="formatCurrency((stock.qty || 0) * ((stock.item?.purchasePrice || 0) / 100))"></td>
                            </tr>
                        </template>
                        <tr x-show="stockItems.length === 0">
                            <td colspan="7" class="text-center">No stock items found</td>
                        </tr>
                        <tr class="total-row" x-show="stockItems.length > 0">
                            <td colspan="6"><strong>Total Value</strong></td>
                            <td x-text="formatCurrency(calculateTotalValue())"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function stockAvailablePageData() {
    return {
        warehouses: [],
        categories: [],
        stockItems: [],
        filterForm: {
            warehouseId: '',
            categoryId: '',
            search: '',
        },
        
        async init() {
            await Promise.all([
                this.loadWarehouses(),
                this.loadCategories(),
                this.loadStock(),
            ]);
        },
        
        async loadWarehouses() {
            try {
                const response = await window.api.get('/admin/warehouses');
                this.warehouses = response.data || [];
            } catch (error) {
                console.error('Failed to load warehouses:', error);
                this.warehouses = [];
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
        
        async loadStock() {
            try {
                const params = {};
                if (this.filterForm.warehouseId) params.warehouseId = this.filterForm.warehouseId;
                if (this.filterForm.categoryId) params.categoryId = this.filterForm.categoryId;
                if (this.filterForm.search) params.search = this.filterForm.search;
                
                const response = await window.api.get('/stock/available', params);
                this.stockItems = response.data || [];
            } catch (error) {
                console.error('Failed to load stock:', error);
                this.stockItems = [];
            }
        },
        
        calculateTotalValue() {
            return this.stockItems.reduce((sum, stock) => {
                const qty = stock.qty || 0;
                const price = (stock.item?.purchasePrice || 0) / 100;
                return sum + (qty * price);
            }, 0);
        },
        
        exportStock() {
            // TODO: Implement export functionality
            console.log('Export stock');
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + amount.toFixed(2);
        },
    };
}

// Order Available (Stock Orders)
export function renderStockOrder() {
    return `
        <div class="stock-order-page" x-data="pageData">
            <div class="page-header">
                <h1>Stock Orders</h1>
                <div class="page-actions">
                    <button class="btn btn-primary" @click="showOrderForm()">+ New Order</button>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Order No</th>
                            <th>Date</th>
                            <th>Supplier</th>
                            <th>Status</th>
                            <th>Total Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="order in orders" :key="order._id">
                            <tr>
                                <td x-text="order.orderNo || ''"></td>
                                <td x-text="formatDate(order.date)"></td>
                                <td x-text="order.supplierId?.name || ''"></td>
                                <td>
                                    <span class="badge" :class="getStatusClass(order.status)">
                                        <span x-text="order.status || 'pending'"></span>
                                    </span>
                                </td>
                                <td x-text="formatCurrency(order.totalAmount || 0)"></td>
                                <td>
                                    <button class="btn btn-edit btn-sm" @click="viewOrder(order)">View</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="orders.length === 0">
                            <td colspan="6" class="text-center">No orders found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function stockOrderPageData() {
    return {
        orders: [],
        
        async init() {
            await this.loadOrders();
        },
        
        async loadOrders() {
            try {
                const response = await window.api.get('/stock/orders');
                this.orders = response.data || [];
            } catch (error) {
                console.error('Failed to load orders:', error);
                this.orders = [];
            }
        },
        
        showOrderForm() {
            // Navigate to purchase order
            window.router.navigate('purchase/order');
        },
        
        viewOrder(order) {
            // TODO: Show order details
            console.log('View order:', order);
        },
        
        getStatusClass(status) {
            const classes = {
                pending: 'badge-warning',
                received: 'badge-success',
                cancelled: 'badge-danger',
            };
            return classes[status] || 'badge-info';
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

// Stock Transfer (already exists in inventory.js, but create wrapper)
export function renderStockTransfer() {
    // Use existing inventory renderer
    return renderInventory();
}

export function stockTransferPageData() {
    return inventoryPageData();
}

// Stock Adjustment
export function renderStockAdjustment() {
    return `
        <div class="stock-adjustment-page" x-data="pageData">
            <div class="entry-form">
                <div class="entry-form-left">
                    <!-- Top Section: Adjustment Details -->
                    <div class="form-section invoice-section">
                        <div class="form-row">
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Adjustment No</label>
                                    <input type="text" x-model="adjustmentForm.adjustmentNo" readonly class="readonly-field">
                                </div>
                                <div class="form-group">
                                    <label>Date</label>
                                    <input type="date" x-model="adjustmentForm.date" required>
                                </div>
                                <div class="form-group">
                                    <label>Warehouse</label>
                                    <select x-model="adjustmentForm.warehouseId">
                                        <option value="">Select Warehouse</option>
                                        <template x-for="warehouse in warehouses" :key="warehouse._id">
                                            <option :value="warehouse._id" x-text="warehouse.name"></option>
                                        </template>
                                    </select>
                                </div>
                            </div>
                            <div class="form-col">
                                <div class="form-group">
                                    <label>Reason</label>
                                    <select x-model="adjustmentForm.reason">
                                        <option value="count">Stock Count</option>
                                        <option value="damage">Damage</option>
                                        <option value="loss">Loss</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Description</label>
                                    <input type="text" x-model="adjustmentForm.description">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Middle Section: Item Entry -->
                    <div class="form-section item-entry-section">
                        <div class="item-entry-grid">
                            <div class="form-group">
                                <label>Item</label>
                                <select x-model="itemEntry.itemId" @change="loadItemDetails()">
                                    <option value="">Select Item</option>
                                    <template x-for="item in items" :key="item._id">
                                        <option :value="item._id" x-text="item.name"></option>
                                    </template>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Current Stock</label>
                                <input type="number" x-model="itemEntry.currentStock" readonly class="readonly-field">
                            </div>
                            <div class="form-group">
                                <label>Adjustment Type</label>
                                <select x-model="itemEntry.adjustmentType">
                                    <option value="increase">Increase</option>
                                    <option value="decrease">Decrease</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Quantity</label>
                                <input type="number" x-model="itemEntry.quantity" min="0" step="1" required>
                            </div>
                            <div class="form-group">
                                <label>New Stock</label>
                                <input type="number" x-model="itemEntry.newStock" readonly class="readonly-field">
                            </div>
                        </div>
                        <button type="button" class="btn btn-action" @click="addItem()">Add</button>
                    </div>
                    
                    <!-- Bottom Section: Adjustment Items Table -->
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Current Stock</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>New Stock</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="(item, index) in adjustmentItems" :key="index">
                                    <tr>
                                        <td x-text="getItemName(item.itemId)"></td>
                                        <td x-text="item.currentStock"></td>
                                        <td>
                                            <span class="badge" :class="item.adjustmentType === 'increase' ? 'badge-success' : 'badge-danger'">
                                                <span x-text="item.adjustmentType === 'increase' ? 'Increase' : 'Decrease'"></span>
                                            </span>
                                        </td>
                                        <td x-text="item.quantity"></td>
                                        <td x-text="item.newStock"></td>
                                        <td>
                                            <button class="btn btn-danger btn-sm" @click="removeItem(index)">✖</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="adjustmentItems.length === 0">
                                    <td colspan="6" class="text-center">No items added</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            <!-- Footer Bar -->
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveAdjustment()">💾 Save</button>
                <button class="btn btn-list" @click="showAdjustmentList()">📋 List</button>
            </div>
        </div>
    `;
}

export function stockAdjustmentPageData() {
    return {
        warehouses: [],
        items: [],
        adjustmentItems: [],
        adjustmentForm: {
            adjustmentNo: '',
            date: new Date().toISOString().split('T')[0],
            warehouseId: '',
            reason: 'count',
            description: '',
        },
        itemEntry: {
            itemId: '',
            currentStock: 0,
            adjustmentType: 'increase',
            quantity: 0,
            newStock: 0,
        },
        
        async init() {
            await Promise.all([
                this.loadWarehouses(),
                this.loadItems(),
            ]);
        },
        
        async loadWarehouses() {
            try {
                const response = await window.api.get('/admin/warehouses');
                this.warehouses = response.data || [];
            } catch (error) {
                console.error('Failed to load warehouses:', error);
                this.warehouses = [];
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
        
        async loadItemDetails() {
            if (!this.itemEntry.itemId || !this.adjustmentForm.warehouseId) {
                this.itemEntry.currentStock = 0;
                this.itemEntry.newStock = 0;
                return;
            }
            try {
                const response = await window.api.get(`/stock/available?warehouseId=${this.adjustmentForm.warehouseId}&itemId=${this.itemEntry.itemId}`);
                if (response.data && response.data.length > 0) {
                    this.itemEntry.currentStock = response.data[0].qty || 0;
                    this.calculateNewStock();
                } else {
                    this.itemEntry.currentStock = 0;
                    this.itemEntry.newStock = 0;
                }
            } catch (error) {
                console.error('Failed to load item details:', error);
            }
        },
        
        calculateNewStock() {
            const current = this.itemEntry.currentStock || 0;
            const quantity = this.itemEntry.quantity || 0;
            if (this.itemEntry.adjustmentType === 'increase') {
                this.itemEntry.newStock = current + quantity;
            } else {
                this.itemEntry.newStock = Math.max(0, current - quantity);
            }
        },
        
        addItem() {
            if (!this.itemEntry.itemId || !this.itemEntry.quantity) {
                alert('Please select item and enter quantity');
                return;
            }
            
            this.adjustmentItems.push({
                itemId: this.itemEntry.itemId,
                currentStock: this.itemEntry.currentStock,
                adjustmentType: this.itemEntry.adjustmentType,
                quantity: this.itemEntry.quantity,
                newStock: this.itemEntry.newStock,
            });
            
            this.itemEntry = {
                itemId: '',
                currentStock: 0,
                adjustmentType: 'increase',
                quantity: 0,
                newStock: 0,
            };
        },
        
        removeItem(index) {
            this.adjustmentItems.splice(index, 1);
        },
        
        getItemName(itemId) {
            const item = this.items.find(i => i._id === itemId);
            return item ? item.name : '';
        },
        
        async saveAdjustment() {
            try {
                const data = {
                    ...this.adjustmentForm,
                    items: this.adjustmentItems,
                };
                
                await window.api.post('/stock/adjustments', data);
                alert('Stock adjustment saved successfully');
                this.clearForm();
            } catch (error) {
                console.error('Failed to save adjustment:', error);
                alert('Failed to save adjustment: ' + (error.message || 'Unknown error'));
            }
        },
        
        showAdjustmentList() {
            // TODO: Navigate to adjustment list
            console.log('Show adjustment list');
        },
        
        clearForm() {
            this.adjustmentForm = {
                adjustmentNo: '',
                date: new Date().toISOString().split('T')[0],
                warehouseId: '',
                reason: 'count',
                description: '',
            };
            this.itemEntry = {
                itemId: '',
                currentStock: 0,
                adjustmentType: 'increase',
                quantity: 0,
                newStock: 0,
            };
            this.adjustmentItems = [];
        },
    };
}

// Stock Audit
export function renderStockAudit() {
    return `
        <div class="stock-audit-page" x-data="pageData">
            <div class="form-section">
                <h3>Stock Audit</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Audit No</label>
                            <input type="text" x-model="auditForm.auditNo" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" x-model="auditForm.date" required>
                        </div>
                        <div class="form-group">
                            <label>Warehouse</label>
                            <select x-model="auditForm.warehouseId" @change="loadWarehouseStock()">
                                <option value="">Select Warehouse</option>
                                <template x-for="warehouse in warehouses" :key="warehouse._id">
                                    <option :value="warehouse._id" x-text="warehouse.name"></option>
                                </template>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Audited By</label>
                            <input type="text" x-model="auditForm.auditedBy" required>
                        </div>
                        <div class="form-group">
                            <label>Remarks</label>
                            <textarea x-model="auditForm.remarks" rows="3"></textarea>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Item Code</th>
                            <th>Item Name</th>
                            <th>System Qty</th>
                            <th>Physical Qty</th>
                            <th>Difference</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="(item, index) in auditItems" :key="index">
                            <tr>
                                <td x-text="item.itemCode || ''"></td>
                                <td x-text="item.itemName || ''"></td>
                                <td x-text="item.systemQty || 0"></td>
                                <td>
                                    <input type="number" x-model="item.physicalQty" min="0" @input="calculateDifference(index)" style="width: 100px;">
                                </td>
                                <td x-text="item.difference || 0"></td>
                                <td>
                                    <button class="btn btn-danger btn-sm" @click="removeAuditItem(index)">✖</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="auditItems.length === 0">
                            <td colspan="6" class="text-center">No audit items added</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveAudit()">Save</button>
                <button class="btn btn-list" @click="showAuditList()">List</button>
            </div>
        </div>
    `;
}

export function stockAuditPageData() {
    return {
        warehouses: [],
        auditItems: [],
        auditForm: {
            auditNo: '',
            date: new Date().toISOString().split('T')[0],
            warehouseId: '',
            auditedBy: '',
            remarks: '',
        },
        
        async init() {
            await this.loadWarehouses();
        },
        
        async loadWarehouses() {
            try {
                const response = await window.api.get('/warehouses');
                this.warehouses = response.data || [];
            } catch (error) {
                console.error('Failed to load warehouses:', error);
                this.warehouses = [];
            }
        },
        
        async loadWarehouseStock() {
            if (!this.auditForm.warehouseId) return;
            try {
                const response = await window.api.get('/stock/available', {
                    params: { warehouseId: this.auditForm.warehouseId }
                });
                this.auditItems = (response.data || []).map(item => ({
                    itemId: item.itemId,
                    itemCode: item.item?.sku || item.item?.code || '',
                    itemName: item.item?.name || '',
                    systemQty: item.qty || 0,
                    physicalQty: item.qty || 0,
                    difference: 0,
                }));
            } catch (error) {
                console.error('Failed to load warehouse stock:', error);
                this.auditItems = [];
            }
        },
        
        calculateDifference(index) {
            const item = this.auditItems[index];
            item.difference = (item.physicalQty || 0) - (item.systemQty || 0);
        },
        
        removeAuditItem(index) {
            this.auditItems.splice(index, 1);
        },
        
        async saveAudit() {
            try {
                const data = {
                    ...this.auditForm,
                    items: this.auditItems,
                };
                await window.api.post('/stock/audits', data);
                alert('Stock audit saved successfully');
                this.clearForm();
            } catch (error) {
                alert('Failed to save audit: ' + (error.message || 'Unknown error'));
            }
        },
        
        showAuditList() {
            // TODO: Navigate to audit list
            console.log('Show audit list');
        },
        
        clearForm() {
            this.auditForm = {
                auditNo: '',
                date: new Date().toISOString().split('T')[0],
                warehouseId: '',
                auditedBy: '',
                remarks: '',
            };
            this.auditItems = [];
        },
        
        formatCurrency(amount) {
            if (!amount) return '$0.00';
            return '$' + (amount / 100).toFixed(2);
        },
    };
}

// Damage Stock
export function renderDamageStock() {
    return `
        <div class="damage-stock-page" x-data="pageData">
            <div class="form-section">
                <h3>Damage Stock Entry</h3>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label>Damage No</label>
                            <input type="text" x-model="damageForm.damageNo" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Date</label>
                            <input type="date" x-model="damageForm.date" required>
                        </div>
                        <div class="form-group">
                            <label>Warehouse</label>
                            <select x-model="damageForm.warehouseId">
                                <option value="">Select Warehouse</option>
                                <template x-for="warehouse in warehouses" :key="warehouse._id">
                                    <option :value="warehouse._id" x-text="warehouse.name"></option>
                                </template>
                            </select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label>Item</label>
                            <select x-model="itemEntry.itemId" @change="loadItemDetails()">
                                <option value="">Select Item</option>
                                <template x-for="item in items" :key="item._id">
                                    <option :value="item._id" x-text="item.name + ' (' + (item.sku || item.code) + ')'"></option>
                                </template>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Available Qty</label>
                            <input type="number" x-model="itemEntry.availableQty" readonly class="readonly-field">
                        </div>
                        <div class="form-group">
                            <label>Damage Qty</label>
                            <input type="number" x-model="itemEntry.damageQty" min="0" @input="validateQty()">
                        </div>
                        <div class="form-group">
                            <label>Reason</label>
                            <textarea x-model="itemEntry.reason" rows="2"></textarea>
                        </div>
                        <div class="form-group">
                            <button class="btn btn-action" @click="addDamageItem()">Add Item</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Item Code</th>
                            <th>Item Name</th>
                            <th>Available Qty</th>
                            <th>Damage Qty</th>
                            <th>Reason</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="(item, index) in damageItems" :key="index">
                            <tr>
                                <td x-text="item.itemCode || ''"></td>
                                <td x-text="item.itemName || ''"></td>
                                <td x-text="item.availableQty || 0"></td>
                                <td x-text="item.damageQty || 0"></td>
                                <td x-text="item.reason || ''"></td>
                                <td>
                                    <button class="btn btn-danger btn-sm" @click="removeDamageItem(index)">✖</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="damageItems.length === 0">
                            <td colspan="6" class="text-center">No damage items added</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="footer-bar">
                <button class="btn btn-save" @click="saveDamageStock()">Save</button>
                <button class="btn btn-list" @click="showDamageList()">List</button>
            </div>
        </div>
    `;
}

export function damageStockPageData() {
    return {
        warehouses: [],
        items: [],
        damageItems: [],
        damageForm: {
            damageNo: '',
            date: new Date().toISOString().split('T')[0],
            warehouseId: '',
        },
        itemEntry: {
            itemId: '',
            availableQty: 0,
            damageQty: 0,
            reason: '',
        },
        
        async init() {
            await Promise.all([
                this.loadWarehouses(),
                this.loadItems(),
            ]);
        },
        
        async loadWarehouses() {
            try {
                const response = await window.api.get('/warehouses');
                this.warehouses = response.data || [];
            } catch (error) {
                console.error('Failed to load warehouses:', error);
                this.warehouses = [];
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
        
        async loadItemDetails() {
            if (!this.itemEntry.itemId || !this.damageForm.warehouseId) return;
            try {
                const response = await window.api.get('/stock/available', {
                    params: {
                        itemId: this.itemEntry.itemId,
                        warehouseId: this.damageForm.warehouseId,
                    }
                });
                const stock = response.data?.[0];
                this.itemEntry.availableQty = stock?.qty || 0;
            } catch (error) {
                console.error('Failed to load item details:', error);
                this.itemEntry.availableQty = 0;
            }
        },
        
        validateQty() {
            if (this.itemEntry.damageQty > this.itemEntry.availableQty) {
                alert('Damage quantity cannot exceed available quantity');
                this.itemEntry.damageQty = this.itemEntry.availableQty;
            }
        },
        
        addDamageItem() {
            if (!this.itemEntry.itemId || !this.itemEntry.damageQty || this.itemEntry.damageQty <= 0) {
                alert('Please select an item and enter damage quantity');
                return;
            }
            
            const item = this.items.find(i => i._id === this.itemEntry.itemId);
            this.damageItems.push({
                itemId: this.itemEntry.itemId,
                itemCode: item?.sku || item?.code || '',
                itemName: item?.name || '',
                availableQty: this.itemEntry.availableQty,
                damageQty: this.itemEntry.damageQty,
                reason: this.itemEntry.reason || '',
            });
            
            this.itemEntry = {
                itemId: '',
                availableQty: 0,
                damageQty: 0,
                reason: '',
            };
        },
        
        removeDamageItem(index) {
            this.damageItems.splice(index, 1);
        },
        
        async saveDamageStock() {
            try {
                const data = {
                    ...this.damageForm,
                    items: this.damageItems,
                };
                await window.api.post('/stock/damage', data);
                alert('Damage stock saved successfully');
                this.clearForm();
            } catch (error) {
                alert('Failed to save damage stock: ' + (error.message || 'Unknown error'));
            }
        },
        
        showDamageList() {
            // TODO: Navigate to damage list
            console.log('Show damage list');
        },
        
        clearForm() {
            this.damageForm = {
                damageNo: '',
                date: new Date().toISOString().split('T')[0],
                warehouseId: '',
            };
            this.damageItems = [];
            this.itemEntry = {
                itemId: '',
                availableQty: 0,
                damageQty: 0,
                reason: '',
            };
        },
    };
}

