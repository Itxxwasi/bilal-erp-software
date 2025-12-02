// Registration Screens - Company, Category, Class, SubClass - EXACT Reference Design

// Company Registration
export function renderCompanyRegistration() {
    return `
        <div class="company-registration-page" x-data="pageData">
            <div class="form-section">
                <div class="form-row">
                    <div class="form-group">
                        <label>Code</label>
                        <input type="text" x-model="companyForm.code" readonly class="readonly-field">
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" x-model="companyForm.name" required>
                    </div>
                    <div class="form-group">
                        <label>Retail Discount</label>
                        <input type="number" x-model="companyForm.retailDiscount" min="0" step="0.01">
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="companyForm.active" checked>
                            Active
                        </label>
                    </div>
                    <div class="form-group">
                        <button type="button" class="btn btn-save" @click="saveCompany()">Save</button>
                    </div>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" 
                       class="search-input" 
                       placeholder="Search"
                       x-model="searchQuery"
                       @input="searchCompanies()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Retail Discount</th>
                            <th>Active</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="company in filteredCompanies" :key="company._id">
                            <tr>
                                <td x-text="company.code || ''"></td>
                                <td x-text="company.name"></td>
                                <td x-text="company.retailDiscount || 0"></td>
                                <td>
                                    <span x-text="company.active ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editCompany(company)">Edit</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredCompanies.length === 0">
                            <td colspan="5" class="text-center">No companies found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function companyRegistrationPageData() {
    return {
        companies: [],
        filteredCompanies: [],
        searchQuery: '',
        editingCompany: null,
        companyForm: {
            code: '',
            name: '',
            retailDiscount: 0,
            active: true,
        },
        
        async init() {
            await this.loadCompanies();
        },
        
        async loadCompanies() {
            try {
                const response = await window.api.get('/admin/companies');
                this.companies = response.data || [];
                this.filteredCompanies = this.companies;
            } catch (error) {
                console.error('Failed to load companies:', error);
                this.companies = [];
                this.filteredCompanies = [];
            }
        },
        
        searchCompanies() {
            if (!this.searchQuery) {
                this.filteredCompanies = this.companies;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredCompanies = this.companies.filter(c => 
                c.name?.toLowerCase().includes(query) ||
                c.code?.toString().includes(query)
            );
        },
        
        async saveCompany() {
            try {
                const data = { ...this.companyForm };
                if (this.editingCompany) {
                    await window.api.put(`/admin/companies/${this.editingCompany._id}`, data);
                } else {
                    await window.api.post('/admin/companies', data);
                }
                this.clearForm();
                await this.loadCompanies();
                alert('Company saved successfully');
            } catch (error) {
                alert('Failed to save company: ' + (error.message || 'Unknown error'));
            }
        },
        
        editCompany(company) {
            this.editingCompany = company;
            this.companyForm = {
                code: company.code || '',
                name: company.name || '',
                retailDiscount: company.retailDiscount || 0,
                active: company.active !== false,
            };
        },
        
        clearForm() {
            this.editingCompany = null;
            this.companyForm = {
                code: '',
                name: '',
                retailDiscount: 0,
                active: true,
            };
        },
    };
}

// Category Registration
export function renderCategoryRegistration() {
    return `
        <div class="category-registration-page" x-data="pageData">
            <div class="form-section">
                <div class="form-row">
                    <div class="form-group">
                        <label>Code</label>
                        <input type="text" x-model="categoryForm.code" readonly class="readonly-field">
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" x-model="categoryForm.name" required>
                    </div>
                    <div class="form-group">
                        <label>Discount</label>
                        <input type="number" x-model="categoryForm.discount" min="0" step="0.01">
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="categoryForm.active" checked>
                            Active
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="categoryForm.published" checked>
                            Published
                        </label>
                    </div>
                    <div class="form-group">
                        <button type="button" class="btn btn-save" @click="saveCategory()">Save</button>
                    </div>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" 
                       class="search-input" 
                       placeholder="Search"
                       x-model="searchQuery"
                       @input="searchCategories()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Active</th>
                            <th>Published</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="category in filteredCategories" :key="category._id">
                            <tr>
                                <td x-text="category.code || ''"></td>
                                <td x-text="category.name"></td>
                                <td>
                                    <span x-text="category.active ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <span x-text="category.published ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editCategory(category)">Edit</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredCategories.length === 0">
                            <td colspan="5" class="text-center">No categories found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function categoryRegistrationPageData() {
    return {
        categories: [],
        filteredCategories: [],
        searchQuery: '',
        editingCategory: null,
        categoryForm: {
            code: '',
            name: '',
            discount: 0,
            active: true,
            published: true,
        },
        
        async init() {
            await this.loadCategories();
        },
        
        async loadCategories() {
            try {
                const response = await window.api.get('/categories');
                this.categories = response.data || [];
                this.filteredCategories = this.categories;
            } catch (error) {
                console.error('Failed to load categories:', error);
                this.categories = [];
                this.filteredCategories = [];
            }
        },
        
        searchCategories() {
            if (!this.searchQuery) {
                this.filteredCategories = this.categories;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredCategories = this.categories.filter(c => 
                c.name?.toLowerCase().includes(query) ||
                c.code?.toString().includes(query)
            );
        },
        
        async saveCategory() {
            try {
                const data = { ...this.categoryForm };
                if (this.editingCategory) {
                    await window.api.put(`/categories/${this.editingCategory._id}`, data);
                } else {
                    await window.api.post('/categories', data);
                }
                this.clearForm();
                await this.loadCategories();
                alert('Category saved successfully');
            } catch (error) {
                alert('Failed to save category: ' + (error.message || 'Unknown error'));
            }
        },
        
        editCategory(category) {
            this.editingCategory = category;
            this.categoryForm = {
                code: category.code || '',
                name: category.name || '',
                discount: category.discount || 0,
                active: category.active !== false,
                published: category.published !== false,
            };
        },
        
        clearForm() {
            this.editingCategory = null;
            this.categoryForm = {
                code: '',
                name: '',
                discount: 0,
                active: true,
                published: true,
            };
        },
    };
}

// Class Registration
export function renderClassRegistration() {
    return `
        <div class="class-registration-page" x-data="pageData">
            <div class="form-section">
                <div class="form-row">
                    <div class="form-group">
                        <label>Code</label>
                        <input type="text" x-model="classForm.code" readonly class="readonly-field">
                    </div>
                    <div class="form-group">
                        <label>Class</label>
                        <input type="text" x-model="classForm.name" required>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="classForm.active" checked>
                            Active
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="classForm.published" checked>
                            Published
                        </label>
                    </div>
                    <div class="form-group">
                        <button type="button" class="btn btn-save" @click="saveClass()">Save</button>
                    </div>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" 
                       class="search-input" 
                       placeholder="Search"
                       x-model="searchQuery"
                       @input="searchClasses()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Active</th>
                            <th>Published</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="cls in filteredClasses" :key="cls._id">
                            <tr>
                                <td x-text="cls.code || ''"></td>
                                <td x-text="cls.name"></td>
                                <td>
                                    <span x-text="cls.active ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <span x-text="cls.published ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editClass(cls)">Edit</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredClasses.length === 0">
                            <td colspan="5" class="text-center">No classes found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function classRegistrationPageData() {
    return {
        classes: [],
        filteredClasses: [],
        searchQuery: '',
        editingClass: null,
        classForm: {
            code: '',
            name: '',
            active: true,
            published: true,
        },
        
        async init() {
            await this.loadClasses();
        },
        
        async loadClasses() {
            try {
                const response = await window.api.get('/admin/classes');
                this.classes = response.data || [];
                this.filteredClasses = this.classes;
            } catch (error) {
                console.error('Failed to load classes:', error);
                this.classes = [];
                this.filteredClasses = [];
            }
        },
        
        searchClasses() {
            if (!this.searchQuery) {
                this.filteredClasses = this.classes;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredClasses = this.classes.filter(c => 
                c.name?.toLowerCase().includes(query) ||
                c.code?.toString().includes(query)
            );
        },
        
        async saveClass() {
            try {
                const data = { ...this.classForm };
                if (this.editingClass) {
                    await window.api.put(`/admin/classes/${this.editingClass._id}`, data);
                } else {
                    await window.api.post('/admin/classes', data);
                }
                this.clearForm();
                await this.loadClasses();
                alert('Class saved successfully');
            } catch (error) {
                alert('Failed to save class: ' + (error.message || 'Unknown error'));
            }
        },
        
        editClass(cls) {
            this.editingClass = cls;
            this.classForm = {
                code: cls.code || '',
                name: cls.name || '',
                active: cls.active !== false,
                published: cls.published !== false,
            };
        },
        
        clearForm() {
            this.editingClass = null;
            this.classForm = {
                code: '',
                name: '',
                active: true,
                published: true,
            };
        },
    };
}

// SubClass Registration
export function renderSubClassRegistration() {
    return `
        <div class="subclass-registration-page" x-data="pageData">
            <div class="form-section">
                <div class="form-row">
                    <div class="form-group">
                        <label>Code</label>
                        <input type="text" x-model="subClassForm.code" readonly class="readonly-field">
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" x-model="subClassForm.name" required>
                    </div>
                    <div class="form-group">
                        <label>Discount</label>
                        <input type="number" x-model="subClassForm.discount" min="0" step="0.01">
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" x-model="subClassForm.active" checked>
                            Active
                        </label>
                    </div>
                    <div class="form-group">
                        <button type="button" class="btn btn-save" @click="saveSubClass()">Save</button>
                    </div>
                </div>
            </div>
            
            <div class="search-bar">
                <input type="text" 
                       class="search-input" 
                       placeholder="Search"
                       x-model="searchQuery"
                       @input="searchSubClasses()">
            </div>
            
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Active</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template x-for="subClass in filteredSubClasses" :key="subClass._id">
                            <tr>
                                <td x-text="subClass.code || ''"></td>
                                <td x-text="subClass.name"></td>
                                <td>
                                    <span x-text="subClass.active ? 'true' : 'false'"></span>
                                </td>
                                <td>
                                    <button class="btn btn-edit" @click="editSubClass(subClass)">Edit</button>
                                </td>
                            </tr>
                        </template>
                        <tr x-show="filteredSubClasses.length === 0">
                            <td colspan="4" class="text-center">No sub-classes found</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

export function subClassRegistrationPageData() {
    return {
        subClasses: [],
        filteredSubClasses: [],
        searchQuery: '',
        editingSubClass: null,
        subClassForm: {
            code: '',
            name: '',
            discount: 0,
            active: true,
        },
        
        async init() {
            await this.loadSubClasses();
        },
        
        async loadSubClasses() {
            try {
                const response = await window.api.get('/admin/sub-classes');
                this.subClasses = response.data || [];
                this.filteredSubClasses = this.subClasses;
            } catch (error) {
                console.error('Failed to load sub-classes:', error);
                this.subClasses = [];
                this.filteredSubClasses = [];
            }
        },
        
        searchSubClasses() {
            if (!this.searchQuery) {
                this.filteredSubClasses = this.subClasses;
                return;
            }
            const query = this.searchQuery.toLowerCase();
            this.filteredSubClasses = this.subClasses.filter(sc => 
                sc.name?.toLowerCase().includes(query) ||
                sc.code?.toString().includes(query)
            );
        },
        
        async saveSubClass() {
            try {
                const data = { ...this.subClassForm };
                if (this.editingSubClass) {
                    await window.api.put(`/admin/sub-classes/${this.editingSubClass._id}`, data);
                } else {
                    await window.api.post('/admin/sub-classes', data);
                }
                this.clearForm();
                await this.loadSubClasses();
                alert('Sub-class saved successfully');
            } catch (error) {
                alert('Failed to save sub-class: ' + (error.message || 'Unknown error'));
            }
        },
        
        editSubClass(subClass) {
            this.editingSubClass = subClass;
            this.subClassForm = {
                code: subClass.code || '',
                name: subClass.name || '',
                discount: subClass.discount || 0,
                active: subClass.active !== false,
            };
        },
        
        clearForm() {
            this.editingSubClass = null;
            this.subClassForm = {
                code: '',
                name: '',
                discount: 0,
                active: true,
            };
        },
    };
}

