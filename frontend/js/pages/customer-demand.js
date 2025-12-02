// Customer Demand - Reference Design
export function renderCustomerDemand() {
    return `
        <div class="customer-demand-page" x-data="pageData">
            <div class="card">
                <h2>Customer Demand</h2>
                <p>This screen allows you to view and manage customer demand/orders.</p>
                <div class="form-section">
                    <div class="form-row">
                        <div class="form-col">
                            <div class="form-group">
                                <label>Customer</label>
                                <select x-model="filterForm.customerId">
                                    <option value="">All Customers</option>
                                    <template x-for="customer in customers" :key="customer._id">
                                        <option :value="customer._id" x-text="customer.name"></option>
                                    </template>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Date From</label>
                                <input type="date" x-model="filterForm.dateFrom">
                            </div>
                        </div>
                        <div class="form-col">
                            <div class="form-group">
                                <label>Status</label>
                                <select x-model="filterForm.status">
                                    <option value="">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="fulfilled">Fulfilled</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Date To</label>
                                <input type="date" x-model="filterForm.dateTo">
                            </div>
                        </div>
                    </div>
                    <div class="form-actions">
                        <button class="btn btn-action" @click="loadDemands()">🔍 Search</button>
                        <button class="btn btn-cancel" @click="clearFilter()">Clear</button>
                    </div>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Status</th>
                                <th>Remarks</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <template x-for="demand in demands" :key="demand._id">
                                <tr>
                                    <td x-text="formatDate(demand.date)"></td>
                                    <td x-text="demand.customer?.name || ''"></td>
                                    <td x-text="demand.item?.name || ''"></td>
                                    <td x-text="demand.quantity"></td>
                                    <td>
                                        <span class="badge" :class="getStatusClass(demand.status)">
                                            <span x-text="demand.status"></span>
                                        </span>
                                    </td>
                                    <td x-text="demand.remarks || ''"></td>
                                    <td>
                                        <button class="btn btn-edit btn-sm" @click="editDemand(demand)">Edit</button>
                                    </td>
                                </tr>
                            </template>
                            <tr x-show="demands.length === 0">
                                <td colspan="7" class="text-center">No customer demands found</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

export function customerDemandPageData() {
    return {
        customers: [],
        demands: [],
        filterForm: {
            customerId: '',
            dateFrom: '',
            dateTo: '',
            status: '',
        },
        
        async init() {
            await Promise.all([
                this.loadCustomers(),
                this.loadDemands(),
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
        
        async loadDemands() {
            try {
                const params = {};
                if (this.filterForm.customerId) params.customerId = this.filterForm.customerId;
                if (this.filterForm.dateFrom) params.dateFrom = this.filterForm.dateFrom;
                if (this.filterForm.dateTo) params.dateTo = this.filterForm.dateTo;
                if (this.filterForm.status) params.status = this.filterForm.status;
                
                const response = await window.api.get('/sales/customer-demands', params);
                this.demands = response.data || [];
            } catch (error) {
                console.error('Failed to load customer demands:', error);
                this.demands = [];
            }
        },
        
        clearFilter() {
            this.filterForm = {
                customerId: '',
                dateFrom: '',
                dateTo: '',
                status: '',
            };
            this.loadDemands();
        },
        
        editDemand(demand) {
            // TODO: Implement edit demand
            console.log('Edit demand:', demand);
        },
        
        getStatusClass(status) {
            const classes = {
                pending: 'badge-warning',
                fulfilled: 'badge-success',
                cancelled: 'badge-danger',
            };
            return classes[status] || 'badge-info';
        },
        
        formatDate(dateString) {
            if (!dateString) return '';
            return new Date(dateString).toLocaleDateString();
        },
    };
}

