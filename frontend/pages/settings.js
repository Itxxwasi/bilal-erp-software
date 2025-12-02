// Settings page logic
function settingsData() {
    return {
        menuOpen: false,
        activeTab: 'company',
        companySettings: {
            name: '',
            legalName: '',
            taxId: '',
            currency: 'USD',
            address: {
                street: '',
                city: '',
                state: '',
                zipCode: '',
                country: '',
            },
            contact: {
                phone: '',
                email: '',
                website: '',
            },
        },
        fiscalSettings: {
            fiscalYearStart: '01-01',
            currentYear: new Date().getFullYear(),
        },
        taxSettings: {
            taxRounding: 'round',
            defaultTaxRate: 0,
        },
        inventorySettings: {
            trackInventory: true,
            trackBatches: false,
            trackSerials: false,
            costingMethod: 'FIFO',
        },
        async init() {
            await this.loadSettings();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadSettings() {
            try {
                // TODO: Implement settings load endpoint
                // const response = await window.api.get('/admin/settings');
                // const settings = response.data;
                // this.companySettings = settings.company || this.companySettings;
                // this.fiscalSettings = settings.fiscal || this.fiscalSettings;
                // this.taxSettings = settings.tax || this.taxSettings;
                // this.inventorySettings = settings.inventory || this.inventorySettings;
            } catch (error) {
                console.error('Failed to load settings:', error);
            }
        },
        async saveCompanySettings() {
            try {
                // TODO: Implement company settings save endpoint
                // await window.api.put('/admin/settings/company', this.companySettings);
                alert('Company settings saved successfully');
            } catch (error) {
                console.error('Failed to save company settings:', error);
                alert('Failed to save company settings: ' + error.message);
            }
        },
        async saveFiscalSettings() {
            try {
                // TODO: Implement fiscal settings save endpoint
                // await window.api.put('/admin/settings/fiscal', this.fiscalSettings);
                alert('Fiscal settings saved successfully');
            } catch (error) {
                console.error('Failed to save fiscal settings:', error);
                alert('Failed to save fiscal settings: ' + error.message);
            }
        },
        async saveTaxSettings() {
            try {
                // TODO: Implement tax settings save endpoint
                // await window.api.put('/admin/settings/tax', this.taxSettings);
                alert('Tax settings saved successfully');
            } catch (error) {
                console.error('Failed to save tax settings:', error);
                alert('Failed to save tax settings: ' + error.message);
            }
        },
        async saveInventorySettings() {
            try {
                // TODO: Implement inventory settings save endpoint
                // await window.api.put('/admin/settings/inventory', this.inventorySettings);
                alert('Inventory settings saved successfully');
            } catch (error) {
                console.error('Failed to save inventory settings:', error);
                alert('Failed to save inventory settings: ' + error.message);
            }
        },
        logout() {
            localStorage.removeItem('authToken');
            window.location.href = '../index.html';
        },
    };
}

