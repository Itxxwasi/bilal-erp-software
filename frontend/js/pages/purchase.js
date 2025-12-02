// Purchase page
export function renderPurchase() {
  return `
    <div class="purchase-page" x-data="pageData">
      <div class="page-header">
        <h1>Purchase</h1>
        <div class="page-actions">
          <select x-model="activeTab" @change="loadData()" class="form-select">
            <option value="pos">Purchase Orders</option>
            <option value="grns">GRN</option>
            <option value="invoices">Purchase Invoices</option>
          </select>
          <button class="btn btn-primary" @click="showForm()">+ New</button>
        </div>
      </div>

      <!-- Purchase Orders Tab -->
      <div x-show="activeTab === 'pos'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>PO No</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="po in pos" :key="po._id">
                <tr>
                  <td x-text="po.poNo"></td>
                  <td x-text="formatDate(po.date)"></td>
                  <td x-text="po.supplierId?.name || 'N/A'"></td>
                  <td x-text="formatCurrency(po.grandTotal)"></td>
                  <td>
                    <span class="badge" :class="getStatusBadgeClass(po.status)" x-text="po.status"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="viewPO(po)">View</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="pos.length === 0">
                <td colspan="6" class="text-center">No purchase orders found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- GRN Tab -->
      <div x-show="activeTab === 'grns'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>GRN No</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>PO No</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="grn in grns" :key="grn._id">
                <tr>
                  <td x-text="grn.grnNo"></td>
                  <td x-text="formatDate(grn.date)"></td>
                  <td x-text="grn.supplierId?.name || 'N/A'"></td>
                  <td x-text="grn.poId?.poNo || '-'"></td>
                  <td x-text="formatCurrency(grn.grandTotal)"></td>
                  <td>
                    <span class="badge" :class="grn.status === 'posted' ? 'badge-success' : 'badge-warning'" x-text="grn.status"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="viewGRN(grn)">View</button>
                      <button class="btn btn-sm btn-primary" x-show="grn.status === 'draft'" @click="postGRN(grn)">Post</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="grns.length === 0">
                <td colspan="7" class="text-center">No GRNs found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Purchase Invoices Tab -->
      <div x-show="activeTab === 'invoices'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="invoice in invoices" :key="invoice._id">
                <tr>
                  <td x-text="invoice.invoiceNo"></td>
                  <td x-text="formatDate(invoice.date)"></td>
                  <td x-text="invoice.supplierId?.name || 'N/A'"></td>
                  <td x-text="formatCurrency(invoice.grandTotal)"></td>
                  <td>
                    <span class="badge" :class="invoice.status === 'posted' ? 'badge-success' : 'badge-warning'" x-text="invoice.status"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="viewInvoice(invoice)">View</button>
                      <button class="btn btn-sm btn-primary" x-show="invoice.status === 'draft'" @click="postInvoice(invoice)">Post</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="invoices.length === 0">
                <td colspan="6" class="text-center">No purchase invoices found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Form Modal -->
      <div class="modal" x-show="showForm" @click.away="closeForm()">
        <div class="modal-content modal-large" @click.stop>
          <div class="modal-header">
            <h2 x-text="getFormTitle()"></h2>
            <button class="modal-close" @click="closeForm()">×</button>
          </div>
          <form @submit.prevent="saveForm()">
            <div class="form-row">
              <div class="form-group">
                <label>Date *</label>
                <input type="date" x-model="formData.date" required>
              </div>
              <div class="form-group">
                <label>Supplier *</label>
                <input type="text" x-model="supplierSearch" @input="searchSuppliers()" placeholder="Search supplier..." required>
                <div class="dropdown" x-show="supplierResults.length > 0">
                  <template x-for="supplier in supplierResults" :key="supplier._id">
                    <div class="dropdown-item" @click="selectSupplier(supplier)" x-text="supplier.name"></div>
                  </template>
                </div>
              </div>
              <div class="form-group" x-show="activeTab === 'pos' || activeTab === 'grns'">
                <label>Warehouse *</label>
                <select x-model="formData.warehouseId" required>
                  <option value="">Select Warehouse</option>
                  <template x-for="wh in warehouses" :key="wh._id">
                    <option :value="wh._id" x-text="wh.name"></option>
                  </template>
                </select>
              </div>
            </div>

            <div class="invoice-lines">
              <h3>Items</h3>
              <div class="table-container">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Unit</th>
                      <th>Rate</th>
                      <th>Total</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <template x-for="(line, index) in formData.lines" :key="index">
                      <tr>
                        <td>
                          <input type="text" x-model="line.itemSearch" @input="searchItemsForLine(index)" placeholder="Search item...">
                          <div class="dropdown" x-show="line.itemResults && line.itemResults.length > 0">
                            <template x-for="item in line.itemResults" :key="item._id">
                              <div class="dropdown-item" @click="selectItemForLine(index, item)" x-text="item.name"></div>
                            </template>
                          </div>
                        </td>
                        <td><input type="number" x-model="line.qty" @input="calculateLineTotal(index)" min="0" step="0.01"></td>
                        <td x-text="line.unit || 'pcs'"></td>
                        <td><input type="number" x-model="line.unitPrice" @input="calculateLineTotal(index)" min="0"></td>
                        <td x-text="formatCurrency(line.lineTotal)"></td>
                        <td><button type="button" class="btn btn-sm btn-danger" @click="removeLine(index)">Remove</button></td>
                      </tr>
                    </template>
                  </tbody>
                </table>
              </div>
              <button type="button" class="btn btn-secondary" @click="addLine()">+ Add Item</button>
            </div>

            <div class="invoice-totals">
              <div class="total-row total-row-grand">
                <span>Grand Total:</span>
                <span x-text="formatCurrency(calculateGrandTotal())"></span>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeForm()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

export function purchasePageData() {
  return {
    activeTab: 'pos',
    pos: [],
    grns: [],
    invoices: [],
    warehouses: [],
    showForm: false,
    supplierSearch: '',
    supplierResults: [],
    formData: {
      date: new Date().toISOString().split('T')[0],
      supplierId: '',
      warehouseId: '',
      poId: '',
      lines: [],
    },
    async init() {
      await this.loadWarehouses();
      await this.loadData();
    },
    async loadData() {
      if (this.activeTab === 'pos') {
        await this.loadPOs();
      } else if (this.activeTab === 'grns') {
        await this.loadGRNs();
      } else if (this.activeTab === 'invoices') {
        await this.loadInvoices();
      }
    },
    async loadPOs() {
      try {
        const response = await window.api.get('/purchase/pos');
        this.pos = response.data || [];
      } catch (error) {
        console.error('Failed to load POs:', error);
        this.pos = [];
      }
    },
    async loadGRNs() {
      try {
        const response = await window.api.get('/purchase/grns');
        this.grns = response.data || [];
      } catch (error) {
        console.error('Failed to load GRNs:', error);
        this.grns = [];
      }
    },
    async loadInvoices() {
      try {
        const response = await window.api.get('/purchase/invoices');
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
    async searchSuppliers() {
      if (this.supplierSearch.length < 2) {
        this.supplierResults = [];
        return;
      }
      try {
        const response = await window.api.get('/contacts/search', { q: this.supplierSearch, type: 'supplier' });
        this.supplierResults = response.data || [];
      } catch (error) {
        console.error('Failed to search suppliers:', error);
      }
    },
    selectSupplier(supplier) {
      this.formData.supplierId = supplier._id;
      this.supplierSearch = supplier.name;
      this.supplierResults = [];
    },
    async searchItemsForLine(index) {
      const line = this.formData.lines[index];
      if (!line.itemSearch || line.itemSearch.length < 2) {
        line.itemResults = [];
        return;
      }
      try {
        const response = await window.api.get('/items/search', { q: line.itemSearch });
        line.itemResults = response.data || [];
      } catch (error) {
        console.error('Failed to search items:', error);
      }
    },
    selectItemForLine(index, item) {
      const line = this.formData.lines[index];
      line.itemId = item._id;
      line.itemSearch = item.name;
      line.unit = item.unit;
      line.unitPrice = item.purchasePrice || item.salePrice;
      line.itemResults = [];
      this.calculateLineTotal(index);
    },
    addLine() {
      this.formData.lines.push({
        itemId: '',
        itemSearch: '',
        qty: 1,
        unit: 'pcs',
        unitPrice: 0,
        lineTotal: 0,
        itemResults: [],
      });
    },
    removeLine(index) {
      this.formData.lines.splice(index, 1);
    },
    calculateLineTotal(index) {
      const line = this.formData.lines[index];
      line.lineTotal = (line.qty * line.unitPrice);
    },
    calculateGrandTotal() {
      return this.formData.lines.reduce((sum, line) => sum + (line.lineTotal || 0), 0);
    },
    showForm() {
      this.formData = {
        date: new Date().toISOString().split('T')[0],
        supplierId: '',
        warehouseId: '',
        poId: '',
        lines: [],
      };
      this.showForm = true;
    },
    closeForm() {
      this.showForm = false;
    },
    getFormTitle() {
      if (this.activeTab === 'pos') return 'New Purchase Order';
      if (this.activeTab === 'grns') return 'New GRN';
      return 'New Purchase Invoice';
    },
    async saveForm() {
      try {
        let endpoint = '';
        if (this.activeTab === 'pos') {
          endpoint = '/purchase/pos';
        } else if (this.activeTab === 'grns') {
          endpoint = '/purchase/grns';
        } else {
          endpoint = '/purchase/invoices';
        }

        const lines = this.formData.lines.map(line => ({
          itemId: line.itemId,
          qty: line.qty,
          unit: line.unit,
          unitPrice: line.unitPrice,
          lineTotal: line.lineTotal,
        }));

        await window.api.post(endpoint, { ...this.formData, lines });
        this.closeForm();
        await this.loadData();
        alert('Saved successfully');
      } catch (error) {
        console.error('Failed to save:', error);
        alert('Failed to save: ' + (error.message || 'Unknown error'));
      }
    },
    async postGRN(grn) {
      if (!confirm('Post this GRN? This will update stock.')) return;
      try {
        await window.api.post(`/purchase/grns/${grn._id}/post`);
        await this.loadData();
        alert('GRN posted successfully');
      } catch (error) {
        console.error('Failed to post GRN:', error);
        alert('Failed to post GRN: ' + (error.message || 'Unknown error'));
      }
    },
    async postInvoice(invoice) {
      if (!confirm('Post this invoice? This will update stock and create GL entries.')) return;
      try {
        await window.api.post(`/purchase/invoices/${invoice._id}/post`);
        await this.loadData();
        alert('Invoice posted successfully');
      } catch (error) {
        console.error('Failed to post invoice:', error);
        alert('Failed to post invoice: ' + (error.message || 'Unknown error'));
      }
    },
    viewPO(po) {
      alert('View PO: ' + po.poNo);
    },
    viewGRN(grn) {
      alert('View GRN: ' + grn.grnNo);
    },
    viewInvoice(invoice) {
      alert('View Invoice: ' + invoice.invoiceNo);
    },
    getStatusBadgeClass(status) {
      const classes = {
        'draft': 'badge-warning',
        'approved': 'badge-info',
        'received': 'badge-success',
        'cancelled': 'badge-danger',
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

