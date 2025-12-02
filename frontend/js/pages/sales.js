// Sales Invoice page - Reference Design Style
export function renderSales() {
  return `
    <div class="sales-page" x-data="pageData">
      <div class="entry-form">
        <div class="entry-form-left">
          <!-- Invoice and Customer Details Section -->
          <div class="form-section">
            <div class="form-row" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
              <div class="form-group">
                <label>Inv.No</label>
                <input type="text" x-model="invoiceForm.invoiceNo" readonly>
              </div>
              <div class="form-group">
                <label>Customer</label>
                <div style="display: flex; gap: 0.25rem; align-items: center;">
                  <select x-model="invoiceForm.customerId" style="flex: 1;">
                    <option value="">Select Customer</option>
                    <template x-for="customer in customerResults" :key="customer._id">
                      <option :value="customer._id" x-text="customer.name"></option>
                    </template>
                  </select>
                  <input 
                    type="text" 
                    x-model="customerSearch"
                    @input="searchCustomers()"
                    placeholder="Search..."
                    style="flex: 1;"
                  >
                  <button type="button" class="btn btn-primary btn-sm" @click="showCustomerForm()">+</button>
                  <button type="button" class="btn btn-sm" style="background: #f59e0b; color: white;">🔄</button>
                </div>
              </div>
              <div class="form-group">
                <label>Date</label>
                <input type="date" x-model="invoiceForm.date" required>
              </div>
              <div class="form-group">
                <label>Remarks</label>
                <input type="text" x-model="invoiceForm.remarks">
              </div>
              <div class="form-group">
                <label>Contact No</label>
                <input type="text" x-model="invoiceForm.contactNo">
              </div>
              <div class="form-group">
                <label>Select Category</label>
                <div style="display: flex; gap: 0.25rem;">
                  <select x-model="invoiceForm.categoryId" style="flex: 1;">
                    <option value="">Select Category</option>
                  </select>
                  <button type="button" class="btn btn-primary btn-sm">+</button>
                  <button type="button" class="btn btn-sm" style="background: #f59e0b; color: white;">🔄</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Item Entry Section -->
          <div class="form-section">
            <div class="item-entry-grid">
              <div class="form-group">
                <label>Code</label>
                <input type="text" x-model="currentLine.code">
              </div>
              <div class="form-group">
                <label>Name</label>
                <div style="display: flex; gap: 0.25rem;">
                  <select x-model="currentLine.itemId" style="flex: 1;">
                    <option value="">Select Item</option>
                    <template x-for="item in itemResults" :key="item._id">
                      <option :value="item._id" x-text="item.name"></option>
                    </template>
                  </select>
                  <input 
                    type="text" 
                    x-model="itemSearch"
                    @input="searchItems()"
                    placeholder="Search..."
                    style="flex: 1;"
                  >
                  <button type="button" class="btn btn-primary btn-sm" @click="showItemForm()">+</button>
                  <button type="button" class="btn btn-sm" style="background: #f59e0b; color: white;">🔄</button>
                  <button type="button" class="btn btn-primary btn-sm">List</button>
                </div>
              </div>
              <div class="form-group">
                <label>Pack</label>
                <input type="text" x-model="currentLine.pack">
              </div>
              <div class="form-group">
                <label>Store</label>
                <select x-model="invoiceForm.warehouseId">
                  <option value="">Shop</option>
                  <template x-for="wh in warehouses" :key="wh._id">
                    <option :value="wh._id" x-text="wh.name"></option>
                  </template>
                </select>
              </div>
              <div class="form-group">
                <label>Price</label>
                <input type="number" x-model="currentLine.unitPrice" @input="calculateCurrentLine()" min="0">
              </div>
              <div class="form-group">
                <label>Stock</label>
                <input type="text" x-model="currentLine.stock" readonly>
              </div>
              <div class="form-group">
                <label>Incentive</label>
                <input type="number" x-model="currentLine.incentive" @input="calculateCurrentLine()" min="0">
              </div>
              <div class="form-group">
                <label>Total</label>
                <input type="number" x-model="currentLine.total" readonly style="background: var(--input-bg);">
              </div>
              <div class="form-group">
                <label>Tax %</label>
                <input type="number" x-model="currentLine.taxRate" @input="calculateCurrentLine()" min="0" max="100" step="0.01">
              </div>
              <div class="form-group">
                <label>Disc%</label>
                <input type="number" x-model="currentLine.discountPercent" @input="calculateCurrentLine()" min="0" max="100" step="0.01">
              </div>
              <div class="form-group">
                <label>Rs</label>
                <input type="number" x-model="currentLine.taxAmount" readonly style="background: var(--input-bg);">
              </div>
              <div class="form-group">
                <label>Rs</label>
                <input type="number" x-model="currentLine.discountAmount" readonly style="background: var(--input-bg);">
              </div>
              <div class="form-group">
                <label>NetTotal</label>
                <input type="number" x-model="currentLine.netTotal" readonly style="background: var(--input-bg);">
              </div>
            </div>
            <button type="button" class="btn btn-primary" @click="addLine()" style="margin-top: 0.5rem;">Add</button>
          </div>

          <!-- Item List Table -->
          <div class="card" style="margin-top: 1rem;">
            <div class="table-container">
              <table class="table">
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
                    <th>Incentive</th>
                    <th>Dis %</th>
                    <th>Dis Rs</th>
                    <th>Net Total</th>
                    <th>Store</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <template x-for="(line, index) in invoiceForm.lines" :key="index">
                    <tr>
                      <td x-text="index + 1"></td>
                      <td x-text="line.code || '-'"></td>
                      <td x-text="line.itemName || '-'"></td>
                      <td x-text="line.pack || '-'"></td>
                      <td x-text="formatCurrency(line.unitPrice)"></td>
                      <td x-text="formatCurrency(line.subTotal)"></td>
                      <td x-text="line.taxRate + '%'"></td>
                      <td x-text="formatCurrency(line.taxAmount)"></td>
                      <td x-text="formatCurrency(line.total)"></td>
                      <td x-text="formatCurrency(line.incentive)"></td>
                      <td x-text="line.discountPercent + '%'"></td>
                      <td x-text="formatCurrency(line.discountAmount)"></td>
                      <td x-text="formatCurrency(line.netTotal)"></td>
                      <td x-text="line.store || '-'"></td>
                      <td>
                        <button type="button" class="btn btn-sm btn-danger" @click="removeLine(index)">Remove</button>
                      </td>
                    </tr>
                  </template>
                  <tr x-show="invoiceForm.lines.length === 0">
                    <td colspan="15" class="text-center">No items added</td>
                  </tr>
                  <tr style="background: var(--bg-light); font-weight: 600;">
                    <td colspan="5">Total</td>
                    <td x-text="formatCurrency(calculateSubtotal())"></td>
                    <td></td>
                    <td x-text="formatCurrency(calculateTaxTotal())"></td>
                    <td x-text="formatCurrency(calculateTotal())"></td>
                    <td x-text="formatCurrency(calculateIncentiveTotal())"></td>
                    <td></td>
                    <td x-text="formatCurrency(calculateDiscountTotal())"></td>
                    <td x-text="formatCurrency(calculateNetTotal())"></td>
                    <td colspan="2"></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Summary Sidebar -->
        <div class="summary-sidebar" style="grid-column: 2;">
          <h3>Transaction Summary</h3>
          <div class="summary-row">
            <span>Total</span>
            <span x-text="formatCurrency(calculateSubtotal())"></span>
          </div>
          <div class="summary-row">
            <span>Discount %</span>
            <div style="display: flex; gap: 0.5rem;">
              <input type="number" x-model="invoiceForm.discountPercent" @input="calculateTotals()" style="width: 60px;" min="0" max="100">
              <span>Rs</span>
              <input type="number" x-model="invoiceForm.discountAmount" readonly style="width: 80px; background: var(--input-bg);">
            </div>
          </div>
          <div class="summary-row">
            <span>Tax %</span>
            <div style="display: flex; gap: 0.5rem;">
              <input type="number" x-model="invoiceForm.taxPercent" @input="calculateTotals()" style="width: 60px;" min="0" max="100">
              <span>Rs</span>
              <input type="number" x-model="invoiceForm.taxAmount" readonly style="width: 80px; background: var(--input-bg);">
            </div>
          </div>
          <div class="form-group">
            <label>Misc</label>
            <input type="number" x-model="invoiceForm.misc" @input="calculateTotals()" min="0">
          </div>
          <div class="form-group">
            <label>Freight</label>
            <input type="number" x-model="invoiceForm.freight" @input="calculateTotals()" min="0">
          </div>
          <div class="summary-row summary-row-total">
            <span>Net Total</span>
            <span x-text="formatCurrency(calculateGrandTotal())"></span>
          </div>
          <div class="form-group">
            <label>Paid</label>
            <input type="number" x-model="invoiceForm.paid" @input="calculateBalance()" min="0">
          </div>
          <div class="summary-row">
            <span>Inv Balance</span>
            <span x-text="formatCurrency(calculateInvoiceBalance())"></span>
          </div>
          <div class="summary-row">
            <span>Pre Balance</span>
            <span x-text="formatCurrency(customerPreBalance || 0)"></span>
          </div>
          <div class="summary-row summary-row-total">
            <span>New Balance</span>
            <span x-text="formatCurrency(calculateNewBalance())"></span>
          </div>
          <div class="form-group">
            <label>Print Size</label>
            <select x-model="invoiceForm.printSize">
              <option value="A4">A-4</option>
              <option value="A5">A-5</option>
            </select>
          </div>
          <div class="form-group">
            <label>Pay Mode</label>
            <select x-model="invoiceForm.payMode">
              <option value="cash">Cash</option>
              <option value="credit">Credit</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" x-model="invoiceForm.showPreBalance">
              Show Pre Balance
            </label>
          </div>
          <div style="margin-top: 1rem;">
            <a href="#" style="color: var(--danger-color); text-decoration: underline;">Search Invoice (Alt+X)</a>
          </div>
        </div>
      </div>

      <!-- Footer Bar -->
      <div class="footer-bar">
        <div class="footer-actions">
          <button type="button" class="btn btn-success" @click="saveInvoice('draft')">
            💾 Save
          </button>
          <button type="button" class="btn btn-success" @click="saveInvoice('post')">
            🖨️ Save & Print
          </button>
          <button type="button" class="btn btn-primary" @click="showInvoiceList()">
            📋 List
          </button>
          <button type="button" class="btn btn-primary" @click="showOrderList()">
            📋 Order
          </button>
          <button type="button" class="btn btn-danger" @click="deleteInvoice()">
            🗑️ Delete
          </button>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <input type="number" x-model="invoiceForm.applyDiscount" placeholder="0 Price" style="width: 100px; padding: 0.5rem;">
          <input type="number" x-model="invoiceForm.discountValue" placeholder="Apply Discount" style="width: 120px; padding: 0.5rem;">
          <select x-model="invoiceForm.discountType" style="padding: 0.5rem;">
            <option value="percent">%</option>
            <option value="amount">Rs</option>
          </select>
        </div>
      </div>
    </div>
  `;
}

export function salesPageData() {
  return {
    invoices: [],
    warehouses: [],
    customerSearch: '',
    customerResults: [],
    itemSearch: '',
    itemResults: [],
    customerPreBalance: 0,
    currentLine: {
      code: '',
      itemId: '',
      itemName: '',
      pack: '',
      unitPrice: 0,
      qty: 1,
      stock: 0,
      incentive: 0,
      total: 0,
      taxRate: 0,
      taxAmount: 0,
      discountPercent: 0,
      discountAmount: 0,
      netTotal: 0,
      store: '',
    },
    invoiceForm: {
      invoiceNo: '',
      date: new Date().toISOString().split('T')[0],
      customerId: '',
      contactNo: '',
      categoryId: '',
      warehouseId: '',
      remarks: '',
      lines: [],
      discountPercent: 0,
      discountAmount: 0,
      taxPercent: 0,
      taxAmount: 0,
      misc: 0,
      freight: 0,
      paid: 0,
      printSize: 'A4',
      payMode: 'cash',
      showPreBalance: false,
      applyDiscount: 0,
      discountValue: 0,
      discountType: 'percent',
    },
    async init() {
      await this.loadWarehouses();
      await this.loadInvoices();
    },
    async loadInvoices() {
      try {
        const response = await window.api.get('/sales/invoices');
        this.invoices = response.data || [];
      } catch (error) {
        console.error('Failed to load invoices:', error);
        this.invoices = [];
      }
    },
    async loadWarehouses() {
      try {
        const response = await window.api.get('/warehouses');
        this.warehouses = response.data || [];
      } catch (error) {
        console.error('Failed to load warehouses:', error);
      }
    },
    async searchCustomers() {
      if (this.customerSearch.length < 2) {
        this.customerResults = [];
        return;
      }
      try {
        const response = await window.api.get('/contacts/search', { q: this.customerSearch, type: 'customer' });
        this.customerResults = response.data || [];
      } catch (error) {
        console.error('Failed to search customers:', error);
      }
    },
    async searchItems() {
      if (this.itemSearch.length < 2) {
        this.itemResults = [];
        return;
      }
      try {
        const response = await window.api.get('/items/search', { q: this.itemSearch });
        this.itemResults = response.data || [];
      } catch (error) {
        console.error('Failed to search items:', error);
      }
    },
    selectItem(item) {
      this.currentLine.itemId = item._id;
      this.currentLine.itemName = item.name;
      this.currentLine.code = item.sku;
      this.currentLine.unitPrice = item.salePrice || 0;
      this.currentLine.stock = this.getStockForItem(item);
      this.itemSearch = '';
      this.itemResults = [];
      this.calculateCurrentLine();
    },
    getStockForItem(item) {
      // TODO: Get stock from warehouse
      return 0;
    },
    calculateCurrentLine() {
      const line = this.currentLine;
      line.total = (line.unitPrice * line.qty) || 0;
      line.taxAmount = (line.total * line.taxRate / 100) || 0;
      line.discountAmount = (line.total * line.discountPercent / 100) || 0;
      line.netTotal = line.total + line.taxAmount - line.discountAmount - line.incentive;
    },
    addLine() {
      if (!this.currentLine.itemId) {
        alert('Please select an item');
        return;
      }
      this.invoiceForm.lines.push({ ...this.currentLine });
      this.currentLine = {
        code: '',
        itemId: '',
        itemName: '',
        pack: '',
        unitPrice: 0,
        qty: 1,
        stock: 0,
        incentive: 0,
        total: 0,
        taxRate: 0,
        taxAmount: 0,
        discountPercent: 0,
        discountAmount: 0,
        netTotal: 0,
        store: '',
      };
    },
    removeLine(index) {
      this.invoiceForm.lines.splice(index, 1);
    },
    calculateSubtotal() {
      return this.invoiceForm.lines.reduce((sum, line) => sum + (line.subTotal || line.total || 0), 0);
    },
    calculateTaxTotal() {
      return this.invoiceForm.lines.reduce((sum, line) => sum + (line.taxAmount || 0), 0);
    },
    calculateTotal() {
      return this.invoiceForm.lines.reduce((sum, line) => sum + (line.total || 0), 0);
    },
    calculateIncentiveTotal() {
      return this.invoiceForm.lines.reduce((sum, line) => sum + (line.incentive || 0), 0);
    },
    calculateDiscountTotal() {
      return this.invoiceForm.lines.reduce((sum, line) => sum + (line.discountAmount || 0), 0);
    },
    calculateNetTotal() {
      return this.invoiceForm.lines.reduce((sum, line) => sum + (line.netTotal || 0), 0);
    },
    calculateTotals() {
      const subtotal = this.calculateSubtotal();
      this.invoiceForm.discountAmount = (subtotal * this.invoiceForm.discountPercent / 100) || 0;
      this.invoiceForm.taxAmount = (subtotal * this.invoiceForm.taxPercent / 100) || 0;
    },
    calculateGrandTotal() {
      const subtotal = this.calculateSubtotal();
      const discount = this.invoiceForm.discountAmount || 0;
      const tax = this.invoiceForm.taxAmount || 0;
      const misc = this.invoiceForm.misc || 0;
      const freight = this.invoiceForm.freight || 0;
      return subtotal - discount + tax + misc + freight;
    },
    calculateInvoiceBalance() {
      return this.calculateGrandTotal() - (this.invoiceForm.paid || 0);
    },
    calculateNewBalance() {
      return (this.customerPreBalance || 0) + this.calculateInvoiceBalance();
    },
    calculateBalance() {
      // Recalculate balance when paid amount changes
    },
    async saveInvoice(action) {
      try {
        const data = {
          ...this.invoiceForm,
          action: action,
        };
        await window.api.post('/sales/invoices', data);
        alert('Invoice saved successfully');
        await this.loadInvoices();
        // Reset form
        this.invoiceForm = {
          invoiceNo: '',
          date: new Date().toISOString().split('T')[0],
          customerId: '',
          contactNo: '',
          categoryId: '',
          warehouseId: '',
          remarks: '',
          lines: [],
          discountPercent: 0,
          discountAmount: 0,
          taxPercent: 0,
          taxAmount: 0,
          misc: 0,
          freight: 0,
          paid: 0,
          printSize: 'A4',
          payMode: 'cash',
          showPreBalance: false,
          applyDiscount: 0,
          discountValue: 0,
          discountType: 'percent',
        };
      } catch (error) {
        console.error('Failed to save invoice:', error);
        alert('Failed to save invoice: ' + (error.message || 'Unknown error'));
      }
    },
    showCustomerForm() {
      alert('Customer form to be implemented');
    },
    showItemForm() {
      alert('Item form to be implemented');
    },
    showInvoiceList() {
      // TODO: Show invoice list
    },
    showOrderList() {
      // TODO: Show order list
    },
    deleteInvoice() {
      if (confirm('Delete this invoice?')) {
        // TODO: Implement delete
      }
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

