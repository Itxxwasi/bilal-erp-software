// Banks Screen - EXACT Reference Design Match

export function renderBanks() {
    return `
        <div class="banks-page" x-data="pageData">
            <div class="two-panel-layout">
                <div class="left-panel">
                    <div class="form-section">
                        <h3>Bank</h3>
                        <form @submit.prevent="saveBank()">
                            <div class="form-group">
                                <label>Bank Type</label>
                                <select x-model="bankForm.bankType">
                                    <option value="branch">Branch Bank</option>
                                    <option value="main">Main Bank</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Bank Name</label>
                                <input type="text" x-model="bankForm.bankName" required>
                            </div>
                            <div class="form-group">
                                <label>Account Title</label>
                                <input type="text" x-model="bankForm.accountTitle" required>
                            </div>
                            <div class="form-group">
                                <label>Account No</label>
                                <input type="text" x-model="bankForm.accountNo" required>
                            </div>
                            <div class="form-group">
                                <label>Phone No</label>
                                <input type="text" x-model="bankForm.phoneNo">
                            </div>
                            <div class="form-group">
                                <label>Mobile No</label>
                                <input type="text" x-model="bankForm.mobileNo">
                            </div>
                            <div class="form-group">
                                <label>Branch</label>
                                <select x-model="bankForm.branchId">
                                    <option value="">Shop</option>
                                    <template x-for="branch in branches" :key="branch._id">
                                        <option :value="branch._id" x-text="branch.name"></option>
                                    </template>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>
                                    <input type="checkbox" x-model="bankForm.active" checked>
                                    Active
                                </label>
                            </div>
                            <div class="form-actions">
                                <button type="submit" class="btn btn-save">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
                
                <div class="right-panel">
                    <div class="table-container">
                        <div class="table-header-actions">
                            <input type="text" 
                                   class="search-input" 
                                   placeholder="Search"
                                   x-model="searchQuery"
                                   @input="searchBanks()">
                            <select x-model="selectedBankId" @change="loadBankDetails()">
                                <option value="">Select Banl</option>
                                <template x-for="bank in banks" :key="bank._id">
                                    <option :value="bank._id" x-text="bank.bankName"></option>
                                </template>
                            </select>
                        </div>
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Branch Name</th>
                                    <th>Bank Name</th>
                                    <th>Account Title</th>
                                    <th>Account No</th>
                                    <th>Phone No</th>
                                    <th>Mobile No</th>
                                    <th>Active</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template x-for="bank in filteredBanks" :key="bank._id">
                                    <tr>
                                        <td x-text="bank.branch?.name || 'Shop'"></td>
                                        <td x-text="bank.bankName"></td>
                                        <td x-text="bank.accountTitle"></td>
                                        <td x-text="bank.accountNo"></td>
                                        <td x-text="bank.phoneNo || ''"></td>
                                        <td x-text="bank.mobileNo || ''"></td>
                                        <td>
                                            <span x-text="bank.active ? 'true' : 'false'"></span>
                                        </td>
                                        <td>
                                            <button class="btn btn-edit" @click="editBank(bank)">✏️</button>
                                        </td>
                                    </tr>
                                </template>
                                <tr x-show="filteredBanks.length === 0">
                                    <td colspan="8" class="text-center">No banks found</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function banksPageData() {
    return {
        banks: [],
        filteredBanks: [],
        branches: [],
        searchQuery: '',
        selectedBankId: '',
        editingBank: null,
        bankForm: {
            bankType: 'branch',
            bankName: '',
            accountTitle: '',
            accountNo: '',
            phoneNo: '',
            mobileNo: '',
            branchId: '',
            active: true,
        },
        
        async init() {
            await Promise.all([
                this.loadBanks(),
                this.loadBranches(),
            ]);
        },
        
        async loadBanks() {
            try {
                const response = await window.api.get('/admin/banks');
                this.banks = response.data || [];
                this.filteredBanks = this.banks;
            } catch (error) {
                console.error('Failed to load banks:', error);
                this.banks = [];
                this.filteredBanks = [];
            }
        },
        
        async loadBranches() {
            try {
                const response = await window.api.get('/admin/branches');
                this.branches = response.data || [];
            } catch (error) {
                console.error('Failed to load branches:', error);
                this.branches = [];
            }
        },
        
        searchBanks() {
            if (!this.searchQuery) {
                this.filteredBanks = this.banks;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredBanks = this.banks.filter(bank => 
                bank.bankName?.toLowerCase().includes(query) ||
                bank.accountTitle?.toLowerCase().includes(query) ||
                bank.accountNo?.toLowerCase().includes(query)
            );
        },
        
        async loadBankDetails() {
            if (!this.selectedBankId) {
                this.bankForm = {
                    bankType: 'branch',
                    bankName: '',
                    accountTitle: '',
                    accountNo: '',
                    phoneNo: '',
                    mobileNo: '',
                    branchId: '',
                    active: true,
                };
                return;
            }
            const bank = this.banks.find(b => b._id === this.selectedBankId);
            if (bank) {
                this.editBank(bank);
            }
        },
        
        async saveBank() {
            try {
                const data = { ...this.bankForm };
                
                if (this.editingBank) {
                    await window.api.put(`/admin/banks/${this.editingBank._id}`, data);
                } else {
                    await window.api.post('/admin/banks', data);
                }
                
                this.bankForm = {
                    bankType: 'branch',
                    bankName: '',
                    accountTitle: '',
                    accountNo: '',
                    phoneNo: '',
                    mobileNo: '',
                    branchId: '',
                    active: true,
                };
                this.editingBank = null;
                this.selectedBankId = '';
                await this.loadBanks();
                alert('Bank saved successfully');
            } catch (error) {
                alert('Failed to save bank: ' + (error.message || 'Unknown error'));
            }
        },
        
        editBank(bank) {
            this.editingBank = bank;
            this.selectedBankId = bank._id;
            this.bankForm = {
                bankType: bank.bankType || 'branch',
                bankName: bank.bankName || '',
                accountTitle: bank.accountTitle || '',
                accountNo: bank.accountNo || '',
                phoneNo: bank.phoneNo || '',
                mobileNo: bank.mobileNo || '',
                branchId: bank.branchId || '',
                active: bank.active !== false,
            };
        },
    };
}
