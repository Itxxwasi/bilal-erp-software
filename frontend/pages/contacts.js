// Contacts page logic - separate file
function contactsPageData() {
    return {
        menuOpen: false,
        contacts: [],
        contactType: '',
        searchQuery: '',
        showForm: false,
        editingContact: null,
        contactForm: {
            type: 'customer',
            code: '',
            name: '',
            email: '',
            phone: '',
            creditLimit: 0,
            creditDays: 0,
        },
        async init() {
            await this.loadContacts();
        },
        toggleMenu() {
            this.menuOpen = !this.menuOpen;
        },
        async loadContacts() {
            try {
                const params = {};
                if (this.contactType) params.type = this.contactType;
                if (this.searchQuery) params.search = this.searchQuery;
                
                const response = await window.api.get('/contacts', params);
                this.contacts = response.data;
            } catch (error) {
                console.error('Failed to load contacts:', error);
            }
        },
        showContactForm(contact = null) {
            this.editingContact = contact;
            if (contact) {
                this.contactForm = { ...contact };
            } else {
                this.contactForm = {
                    type: 'customer',
                    code: '',
                    name: '',
                    email: '',
                    phone: '',
                    creditLimit: 0,
                    creditDays: 0,
                };
            }
            this.showForm = true;
        },
        closeContactForm() {
            this.showForm = false;
            this.editingContact = null;
        },
        async saveContact() {
            try {
                if (this.editingContact) {
                    await window.api.put(`/contacts/${this.editingContact._id}`, this.contactForm);
                } else {
                    await window.api.post('/contacts', this.contactForm);
                }
                this.closeContactForm();
                await this.loadContacts();
                alert('Contact saved successfully');
            } catch (error) {
                console.error('Failed to save contact:', error);
                alert('Failed to save contact: ' + error.message);
            }
        },
        editContact(contact) {
            this.showContactForm(contact);
        },
        async deleteContact(contact) {
            if (!confirm(`Delete contact "${contact.name}"?`)) return;
            try {
                await window.api.delete(`/contacts/${contact._id}`);
                await this.loadContacts();
                alert('Contact deleted successfully');
            } catch (error) {
                console.error('Failed to delete contact:', error);
                alert('Failed to delete contact');
            }
        },
        formatCurrency(amount) {
            return '$' + (amount / 100).toFixed(2);
        },
        logout() {
            localStorage.removeItem('authToken');
            window.location.href = '../index.html';
        },
    };
}

