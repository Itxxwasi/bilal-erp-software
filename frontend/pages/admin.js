// Admin page logic
function adminData() {
    return {
        menuOpen: false,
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
        roleForm: {
            name: '',
            description: '',
            permissions: [],
        },
        availableModules: ['items', 'contacts', 'sales', 'purchase', 'inventory', 'accounting', 'bank', 'reports', 'closing'],
        async init() {
            await this.loadUsers();
            await this.loadRoles();
            await this.loadSettings();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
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
                // TODO: Implement user list endpoint
                // const response = await window.api.get('/admin/users');
                // this.users = response.data;
            } catch (error) {
                console.error('Failed to load users:', error);
            }
        },
        async loadRoles() {
            try {
                // TODO: Implement role list endpoint
                // const response = await window.api.get('/admin/roles');
                // this.roles = response.data;
            } catch (error) {
                console.error('Failed to load roles:', error);
            }
        },
        async loadSettings() {
            try {
                // TODO: Implement settings endpoint
                // const response = await window.api.get('/admin/settings');
                // this.settings = response.data;
            } catch (error) {
                console.error('Failed to load settings:', error);
            }
        },
        showForm() {
            if (this.activeTab === 'users') {
                this.showUserForm = true;
            } else if (this.activeTab === 'roles') {
                this.showRoleForm = true;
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
        closeRoleForm() {
            this.showRoleForm = false;
            this.editingRole = null;
            this.roleForm = {
                name: '',
                description: '',
                permissions: [],
            };
        },
        editUser(user) {
            this.editingUser = user;
            this.userForm = {
                username: user.username,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                password: '',
                roleId: user.roleId?._id || user.roleId,
                phone: user.phone || '',
                isActive: user.isActive,
            };
            this.showUserForm = true;
        },
        editRole(role) {
            this.editingRole = role;
            this.roleForm = {
                name: role.name,
                description: role.description || '',
                permissions: role.permissions?.flatMap(p => p.actions.map(a => `${p.module}:${a}`)) || [],
            };
            this.showRoleForm = true;
        },
        async saveUser() {
            try {
                const userData = { ...this.userForm };
                if (!userData.password && this.editingUser) {
                    delete userData.password;
                }

                if (this.editingUser) {
                    // TODO: Implement user update endpoint
                    // await window.api.put(`/admin/users/${this.editingUser._id}`, userData);
                } else {
                    // TODO: Implement user create endpoint
                    // await window.api.post('/admin/users', userData);
                }
                this.closeUserForm();
                await this.loadUsers();
                alert('User saved successfully');
            } catch (error) {
                console.error('Failed to save user:', error);
                alert('Failed to save user: ' + error.message);
            }
        },
        async saveRole() {
            try {
                // Convert permissions array to structured format
                const permissions = {};
                this.roleForm.permissions.forEach(perm => {
                    const [module, action] = perm.split(':');
                    if (!permissions[module]) {
                        permissions[module] = [];
                    }
                    permissions[module].push(action);
                });

                const roleData = {
                    name: this.roleForm.name,
                    description: this.roleForm.description,
                    permissions: Object.keys(permissions).map(module => ({
                        module,
                        actions: permissions[module],
                    })),
                };

                if (this.editingRole) {
                    // TODO: Implement role update endpoint
                    // await window.api.put(`/admin/roles/${this.editingRole._id}`, roleData);
                } else {
                    // TODO: Implement role create endpoint
                    // await window.api.post('/admin/roles', roleData);
                }
                this.closeRoleForm();
                await this.loadRoles();
                alert('Role saved successfully');
            } catch (error) {
                console.error('Failed to save role:', error);
                alert('Failed to save role: ' + error.message);
            }
        },
        async deleteUser(user) {
            if (!confirm(`Delete user "${user.username}"?`)) return;
            try {
                // TODO: Implement user delete endpoint
                // await window.api.delete(`/admin/users/${user._id}`);
                await this.loadUsers();
                alert('User deleted successfully');
            } catch (error) {
                console.error('Failed to delete user:', error);
                alert('Failed to delete user');
            }
        },
        async deleteRole(role) {
            if (!confirm(`Delete role "${role.name}"?`)) return;
            try {
                // TODO: Implement role delete endpoint
                // await window.api.delete(`/admin/roles/${role._id}`);
                await this.loadRoles();
                alert('Role deleted successfully');
            } catch (error) {
                console.error('Failed to delete role:', error);
                alert('Failed to delete role');
            }
        },
        async saveSettings() {
            try {
                // TODO: Implement settings save endpoint
                // await window.api.put('/admin/settings', this.settings);
                alert('Settings saved successfully');
            } catch (error) {
                console.error('Failed to save settings:', error);
                alert('Failed to save settings: ' + error.message);
            }
        },
        logout() {
            localStorage.removeItem('authToken');
            window.location.href = '../index.html';
        },
    };
}

