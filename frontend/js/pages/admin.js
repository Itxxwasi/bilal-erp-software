// Admin page
export function renderAdmin() {
  return `
    <div class="admin-page" x-data="pageData">
      <div class="page-header">
        <h1>Admin</h1>
        <div class="page-actions">
          <select x-model="activeTab" @change="loadData()" class="form-select">
            <option value="users">Users</option>
            <option value="roles">Roles & Permissions</option>
            <option value="settings">Settings</option>
          </select>
          <button class="btn btn-primary" @click="showForm()">+ New</button>
        </div>
      </div>

      <!-- Users Tab -->
      <div x-show="activeTab === 'users'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="user in users" :key="user._id">
                <tr>
                  <td x-text="user.username"></td>
                  <td x-text="(user.firstName || '') + ' ' + (user.lastName || '')"></td>
                  <td x-text="user.email"></td>
                  <td x-text="user.roleId?.name || 'N/A'"></td>
                  <td>
                    <span class="badge" :class="user.isActive ? 'badge-success' : 'badge-danger'" x-text="user.isActive ? 'Active' : 'Inactive'"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="editUser(user)">Edit</button>
                      <button class="btn btn-sm btn-danger" @click="deleteUser(user)">Delete</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="users.length === 0">
                <td colspan="6" class="text-center">No users found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Roles Tab -->
      <div x-show="activeTab === 'roles'" class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Role Name</th>
                <th>Description</th>
                <th>Permissions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="role in roles" :key="role._id">
                <tr>
                  <td x-text="role.name"></td>
                  <td x-text="role.description || '-'"></td>
                  <td>
                    <span class="badge badge-info" x-text="(role.permissions?.length || 0) + ' modules'"></span>
                  </td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="editRole(role)">Edit</button>
                      <button class="btn btn-sm btn-danger" x-show="!role.isSystem" @click="deleteRole(role)">Delete</button>
                    </div>
                  </td>
                </tr>
              </template>
              <tr x-show="roles.length === 0">
                <td colspan="4" class="text-center">No roles found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Settings Tab -->
      <div x-show="activeTab === 'settings'" class="card">
        <div class="form-grid">
          <div class="form-group">
            <label>Company Name</label>
            <input type="text" x-model="settings.companyName">
          </div>
          <div class="form-group">
            <label>Tax ID</label>
            <input type="text" x-model="settings.taxId">
          </div>
          <div class="form-group">
            <label>Currency</label>
            <select x-model="settings.currency">
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
          <div class="form-group">
            <label>Fiscal Year Start</label>
            <input type="text" x-model="settings.fiscalYearStart" placeholder="MM-DD">
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" x-model="settings.trackInventory">
              Track Inventory
            </label>
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" x-model="settings.trackBatches">
              Track Batches
            </label>
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" x-model="settings.trackSerials">
              Track Serials
            </label>
          </div>
          <div class="form-group">
            <label>Costing Method</label>
            <select x-model="settings.costingMethod">
              <option value="FIFO">FIFO</option>
              <option value="LIFO">LIFO</option>
              <option value="Average">Average</option>
            </select>
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" @click="saveSettings()">Save Settings</button>
        </div>
      </div>

      <!-- User Form Modal -->
      <div class="modal" x-show="showUserForm" @click.away="closeUserForm()">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2 x-text="editingUser ? 'Edit User' : 'New User'"></h2>
            <button class="modal-close" @click="closeUserForm()">×</button>
          </div>
          <form @submit.prevent="saveUser()">
            <div class="form-grid">
              <div class="form-group">
                <label>Username *</label>
                <input type="text" x-model="userForm.username" required>
              </div>
              <div class="form-group">
                <label>Email *</label>
                <input type="email" x-model="userForm.email" required>
              </div>
              <div class="form-group">
                <label>First Name</label>
                <input type="text" x-model="userForm.firstName">
              </div>
              <div class="form-group">
                <label>Last Name</label>
                <input type="text" x-model="userForm.lastName">
              </div>
              <div class="form-group">
                <label>Password <span x-show="editingUser">(leave blank to keep current)</span></label>
                <input type="password" x-model="userForm.password" :required="!editingUser">
              </div>
              <div class="form-group">
                <label>Role *</label>
                <select x-model="userForm.roleId" required>
                  <option value="">Select Role</option>
                  <template x-for="role in roles" :key="role._id">
                    <option :value="role._id" x-text="role.name"></option>
                  </template>
                </select>
              </div>
              <div class="form-group">
                <label>Phone</label>
                <input type="text" x-model="userForm.phone">
              </div>
              <div class="form-group">
                <label>
                  <input type="checkbox" x-model="userForm.isActive">
                  Active
                </label>
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeUserForm()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

export function adminPageData() {
  return {
    activeTab: 'users',
    users: [],
    roles: [],
    settings: {
      companyName: '',
      taxId: '',
      currency: 'USD',
      fiscalYearStart: '01-01',
      trackInventory: true,
      trackBatches: false,
      trackSerials: false,
      costingMethod: 'FIFO',
    },
    showUserForm: false,
    showRoleForm: false,
    editingUser: null,
    editingRole: null,
    userForm: {
      username: '',
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      roleId: '',
      phone: '',
      isActive: true,
    },
    async init() {
      await this.loadUsers();
      await this.loadRoles();
      await this.loadSettings();
    },
    async loadData() {
      if (this.activeTab === 'users') {
        await this.loadUsers();
      } else if (this.activeTab === 'roles') {
        await this.loadRoles();
      }
    },
    async loadUsers() {
      try {
        const response = await window.api.get('/admin/users');
        this.users = response.data || [];
      } catch (error) {
        console.error('Failed to load users:', error);
        this.users = [];
      }
    },
    async loadRoles() {
      try {
        const response = await window.api.get('/admin/roles');
        this.roles = response.data || [];
      } catch (error) {
        console.error('Failed to load roles:', error);
        this.roles = [];
      }
    },
    async loadSettings() {
      try {
        const response = await window.api.get('/admin/settings');
        if (response.data) {
          this.settings = { ...this.settings, ...response.data };
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    },
    showForm() {
      if (this.activeTab === 'users') {
        this.showUserForm = true;
      }
    },
    closeUserForm() {
      this.showUserForm = false;
      this.editingUser = null;
      this.userForm = {
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        password: '',
        roleId: '',
        phone: '',
        isActive: true,
      };
    },
    editUser(user) {
      this.editingUser = user;
      this.userForm = {
        username: user.username,
        email: user.email,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        password: '',
        roleId: user.roleId?._id || user.roleId || '',
        phone: user.phone || '',
        isActive: user.isActive,
      };
      this.showUserForm = true;
    },
    async saveUser() {
      try {
        const userData = { ...this.userForm };
        if (!userData.password && this.editingUser) {
          delete userData.password;
        }

        if (this.editingUser) {
          await window.api.put(`/admin/users/${this.editingUser._id}`, userData);
        } else {
          await window.api.post('/admin/users', userData);
        }
        this.closeUserForm();
        await this.loadUsers();
        alert('User saved successfully');
      } catch (error) {
        console.error('Failed to save user:', error);
        alert('Failed to save user: ' + (error.message || 'Unknown error'));
      }
    },
    async deleteUser(user) {
      if (!confirm(`Delete user "${user.username}"?`)) return;
      try {
        await window.api.delete(`/admin/users/${user._id}`);
        await this.loadUsers();
        alert('User deleted successfully');
      } catch (error) {
        console.error('Failed to delete user:', error);
        alert('Failed to delete user');
      }
    },
    editRole(role) {
      this.editingRole = role;
      this.showRoleForm = true;
    },
    async saveSettings() {
      try {
        await window.api.put('/admin/settings', this.settings);
        alert('Settings saved successfully');
      } catch (error) {
        console.error('Failed to save settings:', error);
        alert('Failed to save settings: ' + (error.message || 'Unknown error'));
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

