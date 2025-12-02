// Contacts (Customers/Suppliers) page
export function renderContacts() {
  return `
    <div class="contacts-page" x-data="pageData">
      <div class="page-header">
        <h1>Contacts</h1>
        <div class="page-actions">
          <select x-model="contactType" @change="loadContacts()">
            <option value="">All</option>
            <option value="customer">Customers</option>
            <option value="supplier">Suppliers</option>
          </select>
          <input 
            type="text" 
            placeholder="Search..." 
            class="search-input"
            x-model="searchQuery"
            @input="loadContacts()"
          >
          <button class="btn btn-primary" @click="showContactForm()">+ New Contact</button>
        </div>
      </div>

      <div class="card">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Type</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Credit Limit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <template x-for="contact in contacts" :key="contact._id">
                <tr>
                  <td x-text="contact.code"></td>
                  <td x-text="contact.name"></td>
                  <td>
                    <span class="badge" :class="contact.type === 'customer' ? 'badge-info' : 'badge-warning'" x-text="contact.type">
                    </span>
                  </td>
                  <td x-text="contact.email || '-'"></td>
                  <td x-text="contact.phone || '-'"></td>
                  <td x-text="contact.type === 'customer' ? formatCurrency(contact.creditLimit || 0) : '-'"></td>
                  <td>
                    <div class="btn-group">
                      <button class="btn btn-sm btn-secondary" @click="editContact(contact)">Edit</button>
                      <button class="btn btn-sm btn-danger" @click="deleteContact(contact)">Delete</button>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Contact Form Modal -->
      <div class="modal" x-show="showForm" @click.away="closeContactForm()">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h2 x-text="editingContact ? 'Edit Contact' : 'New Contact'"></h2>
            <button class="modal-close" @click="closeContactForm()">×</button>
          </div>
          <form @submit.prevent="saveContact()">
            <div class="form-grid">
              <div class="form-group">
                <label>Type *</label>
                <select x-model="contactForm.type" required>
                  <option value="customer">Customer</option>
                  <option value="supplier">Supplier</option>
                </select>
              </div>
              <div class="form-group">
                <label>Code *</label>
                <input type="text" x-model="contactForm.code" required>
              </div>
              <div class="form-group">
                <label>Name *</label>
                <input type="text" x-model="contactForm.name" required>
              </div>
              <div class="form-group">
                <label>Email</label>
                <input type="email" x-model="contactForm.email">
              </div>
              <div class="form-group">
                <label>Phone</label>
                <input type="text" x-model="contactForm.phone">
              </div>
              <div class="form-group" x-show="contactForm.type === 'customer'">
                <label>Credit Limit (cents)</label>
                <input type="number" x-model="contactForm.creditLimit" min="0">
              </div>
              <div class="form-group" x-show="contactForm.type === 'customer'">
                <label>Credit Days</label>
                <input type="number" x-model="contactForm.creditDays" min="0">
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeContactForm()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

export function contactsPageData() {
  return {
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
      if (!amount) return '$0.00';
      return '$' + (amount / 100).toFixed(2);
    },
  };
}

