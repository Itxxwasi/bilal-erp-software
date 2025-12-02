// Inventory page
export function renderInventory() {
  return `
    <div class="inventory-page" x-data="pageData">
      <div class="page-header">
        <h1>Inventory</h1>
        <div class="page-actions">
          <select x-model="activeTab" @change="loadData()" class="form-select">
            <option value="transfers">Stock Transfers</option>
            <option value="adjustments">Stock Adjustments</option>
            <option value="stock-levels">Stock Levels</option>
          </select>
          <button class="btn btn-primary" @click="showForm()">+ New</button>
        </div>
      </div>

      <!-- Stock Transfers Tab -->
      <div x-show="activeTab === 'transfers'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Transfer No</th>
                <th>Date</th>
                <th>From</th>
                <th>To</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="transfer in transfers" :key="transfer._id">
                <tr>
                  <td x-text="transfer.transferNo"></td>
                  <td x-text="formatDate(transfer.date)"></td>
                  <td x-text="transfer.fromWarehouseId?.name || 'N/A'"></td>
                  <td x-text="transfer.toWarehouseId?.name || 'N/A'"></td>
                  <td>
                    <span class="badge" :class="getStatusBadgeClass(transfer.status)" x-text="transfer.status"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-primary" x-show="transfer.status === 'draft'" @click="completeTransfer(transfer)">Complete</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="transfers.length === 0">
                <td colspan="6" class="text-center">No stock transfers found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Stock Adjustments Tab -->
      <div x-show="activeTab === 'adjustments'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Adjustment No</th>
                <th>Date</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="adjustment in adjustments" :key="adjustment._id">
                <tr>
                  <td x-text="adjustment.adjustmentNo"></td>
                  <td x-text="formatDate(adjustment.date)"></td>
                  <td x-text="adjustment.adjustmentType"></td>
                  <td>
                    <span class="badge" :class="adjustment.status === 'posted' ? 'badge-success' : 'badge-warning'" x-text="adjustment.status"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-primary" x-show="adjustment.status === 'draft'" @click="postAdjustment(adjustment)">Post</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="adjustments.length === 0">
                <td colspan="5" class="text-center">No stock adjustments found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Stock Levels Tab -->
      <div x-show="activeTab === 'stock-levels'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Warehouse</th>
                <th>Quantity</th>
                <th>Reserved</th>
                <th>Available</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="level in stockLevels" :key="level._id">
                <tr>
                  <td x-text="level.itemId?.name || 'N/A'"></td>
                  <td x-text="level.warehouseId?.name || 'N/A'"></td>
                  <td x-text="level.qty"></td>
                  <td x-text="level.reserved || 0"></td>
                  <td x-text="(level.qty || 0) - (level.reserved || 0)"></td>
                </tr>
              </template>
              <tr x-show="stockLevels.length === 0">
                <td colspan="5" class="text-center">No stock levels found</td>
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
              <div class="form-group" x-show="activeTab === 'transfers'">
                <label>From Warehouse *</label>
                <select x-model="formData.fromWarehouseId" required>
                  <option value="">Select Warehouse</option>
                  <template x-for="wh in warehouses" :key="wh._id">
                    <option :value="wh._id" x-text="wh.name"></option>
                  </template>
                </select>
              </div>
              <div class="form-group" x-show="activeTab === 'transfers'">
                <label>To Warehouse *</label>
                <select x-model="formData.toWarehouseId" required>
                  <option value="">Select Warehouse</option>
                  <template x-for="wh in warehouses" :key="wh._id">
                    <option :value="wh._id" x-text="wh.name"></option>
                  </template>
                </select>
              </div>
              <div class="form-group" x-show="activeTab === 'adjustments'">
                <label>Adjustment Type *</label>
                <select x-model="formData.adjustmentType" required>
                  <option value="count">Count</option>
                  <option value="damage">Damage</option>
                  <option value="loss">Loss</option>
                  <option value="found">Found</option>
                  <option value="other">Other</option>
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
                      <th x-show="activeTab === 'transfers'">Qty</th>
                      <th x-show="activeTab === 'adjustments'">Warehouse</th>
                      <th x-show="activeTab === 'adjustments'">Qty Before</th>
                      <th x-show="activeTab === 'adjustments'">Qty After</th>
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
                        <td x-show="activeTab === 'transfers'">
                          <input type="number" x-model="line.qty" min="0" step="0.01">
                        </td>
                        <td x-show="activeTab === 'adjustments'">
                          <select x-model="line.warehouseId">
                            <option value="">Select Warehouse</option>
                            <template x-for="wh in warehouses" :key="wh._id">
                              <option :value="wh._id" x-text="wh.name"></option>
                            </template>
                          </select>
                        </td>
                        <td x-show="activeTab === 'adjustments'">
                          <input type="number" x-model="line.qtyBefore" min="0">
                        </td>
                        <td x-show="activeTab === 'adjustments'">
                          <input type="number" x-model="line.qtyAfter" @input="calculateDifference(index)" min="0">
                        </td>
                        <td><button type="button" class="btn btn-sm btn-danger" @click="removeLine(index)">Remove</button></td>
                      </tr>
                    </template>
                  </tbody>
                </table>
              </div>
              <button type="button" class="btn btn-secondary" @click="addLine()">+ Add Item</button>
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

export function inventoryPageData() {
  return {
    activeTab: 'transfers',
    transfers: [],
    adjustments: [],
    stockLevels: [],
    warehouses: [],
    showForm: false,
    formData: {
      date: new Date().toISOString().split('T')[0],
      fromWarehouseId: '',
      toWarehouseId: '',
      adjustmentType: 'count',
      lines: [],
    },
    async init() {
      await this.loadWarehouses();
      await this.loadData();
    },
    async loadData() {
      if (this.activeTab === 'transfers') {
        await this.loadTransfers();
      } else if (this.activeTab === 'adjustments') {
        await this.loadAdjustments();
      } else if (this.activeTab === 'stock-levels') {
        await this.loadStockLevels();
      }
    },
    async loadTransfers() {
      try {
        const response = await window.api.get('/inventory/transfers');
        this.transfers = response.data || [];
      } catch (error) {
        console.error('Failed to load transfers:', error);
        this.transfers = [];
      }
    },
    async loadAdjustments() {
      try {
        const response = await window.api.get('/inventory/adjustments');
        this.adjustments = response.data || [];
      } catch (error) {
        console.error('Failed to load adjustments:', error);
        this.adjustments = [];
      }
    },
    async loadStockLevels() {
      try {
        const response = await window.api.get('/inventory/stock-levels');
        this.stockLevels = response.data || [];
      } catch (error) {
        console.error('Failed to load stock levels:', error);
        this.stockLevels = [];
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
      line.itemResults = [];
    },
    addLine() {
      if (this.activeTab === 'transfers') {
        this.formData.lines.push({
          itemId: '',
          itemSearch: '',
          qty: 1,
          unit: 'pcs',
          itemResults: [],
        });
      } else {
        this.formData.lines.push({
          itemId: '',
          itemSearch: '',
          warehouseId: '',
          qtyBefore: 0,
          qtyAfter: 0,
          qtyDifference: 0,
          itemResults: [],
        });
      }
    },
    removeLine(index) {
      this.formData.lines.splice(index, 1);
    },
    calculateDifference(index) {
      const line = this.formData.lines[index];
      line.qtyDifference = (line.qtyAfter || 0) - (line.qtyBefore || 0);
    },
    showForm() {
      this.formData = {
        date: new Date().toISOString().split('T')[0],
        fromWarehouseId: '',
        toWarehouseId: '',
        adjustmentType: 'count',
        lines: [],
      };
      this.showForm = true;
    },
    closeForm() {
      this.showForm = false;
    },
    getFormTitle() {
      if (this.activeTab === 'transfers') return 'New Stock Transfer';
      return 'New Stock Adjustment';
    },
    async saveForm() {
      try {
        let endpoint = '';
        if (this.activeTab === 'transfers') {
          endpoint = '/inventory/transfers';
        } else {
          endpoint = '/inventory/adjustments';
        }

        await window.api.post(endpoint, this.formData);
        this.closeForm();
        await this.loadData();
        alert('Saved successfully');
      } catch (error) {
        console.error('Failed to save:', error);
        alert('Failed to save: ' + (error.message || 'Unknown error'));
      }
    },
    async completeTransfer(transfer) {
      if (!confirm('Complete this transfer? This will move stock between warehouses.')) return;
      try {
        await window.api.post(`/inventory/transfers/${transfer._id}/complete`);
        await this.loadData();
        alert('Transfer completed successfully');
      } catch (error) {
        console.error('Failed to complete transfer:', error);
        alert('Failed to complete transfer: ' + (error.message || 'Unknown error'));
      }
    },
    async postAdjustment(adjustment) {
      if (!confirm('Post this adjustment? This will update stock levels.')) return;
      try {
        await window.api.post(`/inventory/adjustments/${adjustment._id}/post`);
        await this.loadData();
        alert('Adjustment posted successfully');
      } catch (error) {
        console.error('Failed to post adjustment:', error);
        alert('Failed to post adjustment: ' + (error.message || 'Unknown error'));
      }
    },
    getStatusBadgeClass(status) {
      const classes = {
        'draft': 'badge-warning',
        'in_transit': 'badge-info',
        'completed': 'badge-success',
      };
      return classes[status] || 'badge-info';
    },
    formatDate(dateString) {
      if (!dateString) return '';
      return new Date(dateString).toLocaleDateString();
    },
  };
}

