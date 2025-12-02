// Page loader and router integration - Updated for Reference Design
import { renderDashboard, dashboardPageData } from './dashboard.js';
import { renderItems, itemsPageData } from './items.js';
import { renderSales, salesPageData } from './sales.js';
import { renderContacts, contactsPageData } from './contacts.js';
import { renderPurchase, purchasePageData } from './purchase.js';
import { renderPurchaseEntry, purchaseEntryPageData } from './purchase-entry.js';
import { renderInventory, inventoryPageData } from './inventory.js';
import { renderAccounting, accountingPageData } from './accounting.js';
import { renderBank, bankPageData } from './bank.js';
import { renderReports, reportsPageData } from './reports.js';
import { renderAdmin, adminPageData } from './admin.js';
import { 
    renderExpenseEntry, 
    expenseEntryPageData, 
    renderExpenseCategories, 
    expenseCategoriesPageData,
    renderExpenseReport,
    expenseReportPageData,
    renderBranchWiseExpense,
    branchWiseExpensePageData,
} from './expenses.js';
import { renderStockAvailable, stockAvailablePageData, renderStockOrder, stockOrderPageData, renderStockTransfer, stockTransferPageData, renderStockAdjustment, stockAdjustmentPageData, renderStockAudit, stockAuditPageData, renderDamageStock, damageStockPageData } from './stock.js';
import { 
    renderAdministrationHome,
    renderUserGroups,
    userGroupsPageData,
    renderUsers,
    usersPageData
} from './administration.js';
import { renderBanks, banksPageData } from './banks.js';
import { renderCustomers, customersPageData } from './customers.js';
import { renderSaleReturn, saleReturnPageData } from './sale-return.js';
import { renderQuotation, quotationPageData } from './quotation.js';
import { renderCustomerDemand, customerDemandPageData } from './customer-demand.js';
import { renderPurchaseReturn, purchaseReturnPageData } from './purchase-return.js';
import { renderPurchaseOrder, purchaseOrderPageData } from './purchase-order.js';
import {
    renderAccountLedger,
    accountLedgerPageData,
    renderVouchers,
    vouchersPageData,
    renderJournalEntry,
    journalEntryPageData,
    renderPaymentEntry,
    paymentEntryPageData,
    renderReceiptEntry,
    receiptEntryPageData,
    renderContraEntry,
    contraEntryPageData,
    renderAccountGroup,
    accountGroupPageData,
    renderAccountCategories,
    accountCategoriesPageData,
    renderAccountRegistration,
    accountRegistrationPageData,
    renderSupplierPayments,
    supplierPaymentsPageData,
    renderCustomerPayments,
    customerPaymentsPageData,
} from './accounts.js';

// Route to renderer mapping
const pageRenderers = {
    // Administration
    'administration-home': renderAdministrationHome,
    'administration-user-groups': renderUserGroups,
    'administration-users': renderUsers,
    'administration-banks': renderBanks,
    'administration-item': renderItems,
    'administration-customers': renderCustomers,
    
    // Purchase
    'purchase-entry': renderPurchaseEntry,
    'purchase-return': renderPurchaseReturn,
    'purchase-order': renderPurchaseOrder,
    
    // Sale
    'sale-entry': renderSales,
    'sale-return': renderSaleReturn,
    'sale-quotation': renderQuotation,
    'sale-customer-demand': renderCustomerDemand,
    
    // Accounts
    'accounts-ledger': renderAccountLedger,
    'accounts-chart': renderAccounting,
    'accounts-vouchers': renderVouchers,
    'accounts-journal': renderJournalEntry,
    'accounts-payment': renderPaymentEntry,
    'accounts-receipt': renderReceiptEntry,
    'accounts-contra': renderContraEntry,
    'accounts-group': renderAccountGroup,
    'accounts-categories': renderAccountCategories,
    'accounts-registration': renderAccountRegistration,
    'accounts-supplier-payments': renderSupplierPayments,
    'accounts-customer-payments': renderCustomerPayments,
    
    // Expenses
    'expenses-entry': renderExpenseEntry,
    'expenses-categories': renderExpenseCategories,
    'expenses-report': renderExpenseReport,
    'expenses-branch-wise': renderBranchWiseExpense,
    
    // Reports - All use the same renderReports function with different filters
    'reports-sales': renderReports,
    'reports-purchase': renderReports,
    'reports-inventory': renderReports,
    'reports-financial': renderReports,
    'reports-trial-balance': renderReports,
    'reports-profit-loss': renderReports,
    'reports-balance-sheet': renderReports,
    
    // Stock
    'stock-available': renderStockAvailable,
    'stock-order': renderStockOrder,
    'stock-transfer': renderStockTransfer,
    'stock-adjustment': renderStockAdjustment,
    'stock-audit': renderStockAudit,
    'stock-damage': renderDamageStock,
    
    // Legacy routes (for backward compatibility)
    dashboard: renderDashboard,
    items: renderItems,
    sales: renderSales,
    contacts: renderContacts,
    purchase: renderPurchase,
    inventory: renderInventory,
    accounting: renderAccounting,
    bank: renderBank,
    reports: renderReports,
    admin: renderAdmin,
};

// Route to data function mapping
const pageDataFunctions = {
    // Administration
    'administration-home': () => ({}),
    'administration-user-groups': userGroupsPageData,
    'administration-users': usersPageData,
    'administration-banks': banksPageData,
    'administration-item': itemsPageData,
    'administration-customers': customersPageData,
    
    // Purchase
    'purchase-entry': purchaseEntryPageData,
    'purchase-return': purchaseReturnPageData,
    'purchase-order': purchaseOrderPageData,
    
    // Sale
    'sale-entry': salesPageData,
    'sale-return': saleReturnPageData,
    'sale-quotation': quotationPageData,
    'sale-customer-demand': customerDemandPageData,
    
    // Accounts
    'accounts-ledger': accountLedgerPageData,
    'accounts-chart': accountingPageData,
    'accounts-vouchers': vouchersPageData,
    'accounts-journal': journalEntryPageData,
    'accounts-payment': paymentEntryPageData,
    'accounts-receipt': receiptEntryPageData,
    'accounts-contra': contraEntryPageData,
    'accounts-group': accountGroupPageData,
    'accounts-categories': accountCategoriesPageData,
    'accounts-registration': accountRegistrationPageData,
    'accounts-supplier-payments': supplierPaymentsPageData,
    'accounts-customer-payments': customerPaymentsPageData,
    
    // Expenses
    'expenses-entry': expenseEntryPageData,
    'expenses-categories': expenseCategoriesPageData,
    'expenses-report': expenseReportPageData,
    'expenses-branch-wise': branchWiseExpensePageData,
    
    // Reports
    'reports-sales': () => ({}),
    'reports-purchase': () => ({}),
    'reports-inventory': () => ({}),
    'reports-financial': reportsPageData,
    'reports-trial-balance': () => ({}),
    'reports-profit-loss': () => ({}),
    'reports-balance-sheet': () => ({}),
    
    // Stock
    'stock-available': stockAvailablePageData,
    'stock-order': stockOrderPageData,
    'stock-transfer': stockTransferPageData,
    'stock-adjustment': stockAdjustmentPageData,
    'stock-audit': stockAuditPageData,
    'stock-damage': damageStockPageData,
    
    // Legacy routes
    dashboard: dashboardPageData,
    items: itemsPageData,
    sales: salesPageData,
    contacts: contactsPageData,
    purchase: purchasePageData,
    inventory: inventoryPageData,
    accounting: accountingPageData,
    bank: bankPageData,
    reports: reportsPageData,
    admin: adminPageData,
};

export function renderPage(pageName) {
    // Convert route format (e.g., "administration/home") to key format (e.g., "administration-home")
    const key = pageName.replace(/\//g, '-');
    const renderer = pageRenderers[key];
    if (renderer) {
        return renderer();
    }
    return `<div class="card"><h2>Page "${pageName}" not found</h2></div>`;
}

export function getPageData(pageName) {
    // Convert route format (e.g., "administration/home") to key format (e.g., "administration-home")
    const key = pageName.replace(/\//g, '-');
    const dataFn = pageDataFunctions[key];
    if (dataFn) {
        return dataFn();
    }
    return {};
}

// Helper functions available globally
window.formatCurrency = (amount) => '$' + (amount / 100).toFixed(2);
window.formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
};
