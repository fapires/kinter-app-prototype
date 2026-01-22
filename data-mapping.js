// Data Mapping Page JavaScript - Table Component

document.addEventListener('DOMContentLoaded', function() {
    initDataMappingTable();
});

// GL Account options
const glAccountOptions = [
    { value: '1010', label: '1010 Operating' },
    { value: '1015', label: '1015 Payroll' },
    { value: '1020', label: '1020 Clearing' },
    { value: '1025', label: '1025 Holding' },
    { value: '1030', label: '1030 Revenue Clearing' },
    { value: '1036', label: '1036 FX Account' },
    { value: '1040', label: '1040 Savings' },
    { value: 'none', label: 'None' }
];

// Bank account mapping data
const mappingData = [
    { id: 0, bankAccount: 'Operating Account', accountNumber: '****4521', glAccount: '1010', glAccountLabel: '1010 Operating' },
    { id: 1, bankAccount: 'Payroll Account', accountNumber: '****8392', glAccount: '1015', glAccountLabel: '1015 Payroll' },
    { id: 2, bankAccount: 'America Tax Reserve', accountNumber: '****1047', glAccount: '1020', glAccountLabel: '1020 Clearing' },
    { id: 3, bankAccount: 'General Savings', accountNumber: '****9981', glAccount: '1040', glAccountLabel: '1040 Savings' },
    { id: 4, bankAccount: 'Money Market', accountNumber: '****6620', glAccount: '1030', glAccountLabel: '1030 Revenue Clearing' },
    { id: 5, bankAccount: 'Cash Management', accountNumber: '****7714', glAccount: '1036', glAccountLabel: '1036 FX Account' },
    { id: 6, bankAccount: 'Prepaid Expense Account', accountNumber: '****3109', glAccount: '1025', glAccountLabel: '1025 Holding' }
];

// Table Component Class
class DataTable {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.columns = options.columns || [];
        this.data = options.data || [];
        this.onEdit = options.onEdit || null;
        this.onSave = options.onSave || null;
        this.editingRowId = null;
        this.pendingValue = null;

        this.render();
        this.attachEventListeners();
    }

    render() {
        const tableHTML = `
            <table class="mapping-table">
                <thead>
                    <tr>
                        ${this.columns.map(col => `<th>${col.header}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${this.data.map((row, index) => this.renderRow(row, index)).join('')}
                </tbody>
            </table>
        `;
        this.container.innerHTML = tableHTML;
    }

    renderRow(row, index) {
        return `
            <tr data-row="${row.id}">
                <td class="bank-account-cell">
                    <svg class="bank-icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>
                    </svg>
                    <span>${row.bankAccount}</span>
                    <span class="account-number">${row.accountNumber}</span>
                </td>
                <td class="gl-account-cell">
                    <span class="gl-display">${row.glAccountLabel}</span>
                    <div class="gl-edit-wrapper" style="display: none;">
                        <select class="gl-select" data-row-id="${row.id}">
                            ${glAccountOptions.map(opt => `
                                <option value="${opt.value}" ${opt.value === row.glAccount ? 'selected' : ''}>
                                    ${opt.label}
                                </option>
                            `).join('')}
                        </select>
                        <button class="edit-cancel-btn" data-tooltip="Cancel" data-row-id="${row.id}">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"/>
                                <line x1="6" y1="6" x2="18" y2="18"/>
                            </svg>
                        </button>
                        <button class="edit-save-btn" data-tooltip="Save" data-row-id="${row.id}">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="20 6 9 17 4 12"/>
                            </svg>
                        </button>
                    </div>
                </td>
                <td class="action-cell">
                    <button class="edit-mapping-btn" data-tooltip="Edit" data-row-id="${row.id}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                    </button>
                </td>
            </tr>
        `;
    }

    attachEventListeners() {
        this.container.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.edit-mapping-btn');
            const cancelBtn = e.target.closest('.edit-cancel-btn');
            const saveBtn = e.target.closest('.edit-save-btn');

            if (editBtn) {
                const rowId = parseInt(editBtn.dataset.rowId);
                this.enterEditMode(rowId);
            } else if (cancelBtn) {
                const rowId = parseInt(cancelBtn.dataset.rowId);
                this.exitEditMode(rowId, false);
            } else if (saveBtn) {
                const rowId = parseInt(saveBtn.dataset.rowId);
                this.handleSave(rowId);
            }
        });
    }

    enterEditMode(rowId) {
        // Exit any existing edit mode first
        if (this.editingRowId !== null && this.editingRowId !== rowId) {
            this.exitEditMode(this.editingRowId, false);
        }

        const row = this.container.querySelector(`tr[data-row="${rowId}"]`);
        if (!row) return;

        const glDisplay = row.querySelector('.gl-display');
        const glEditWrapper = row.querySelector('.gl-edit-wrapper');
        const editBtn = row.querySelector('.edit-mapping-btn');

        glDisplay.style.display = 'none';
        glEditWrapper.style.display = 'flex';
        editBtn.style.display = 'none';

        this.editingRowId = rowId;
    }

    exitEditMode(rowId, save) {
        const row = this.container.querySelector(`tr[data-row="${rowId}"]`);
        if (!row) return;

        const glDisplay = row.querySelector('.gl-display');
        const glEditWrapper = row.querySelector('.gl-edit-wrapper');
        const editBtn = row.querySelector('.edit-mapping-btn');
        const select = row.querySelector('.gl-select');

        if (save && this.pendingValue) {
            // Update the display and data
            glDisplay.textContent = this.pendingValue.label;
            const dataRow = this.data.find(d => d.id === rowId);
            if (dataRow) {
                dataRow.glAccount = this.pendingValue.value;
                dataRow.glAccountLabel = this.pendingValue.label;
            }
        } else {
            // Reset select to current value
            const dataRow = this.data.find(d => d.id === rowId);
            if (dataRow && select) {
                select.value = dataRow.glAccount;
            }
        }

        glDisplay.style.display = 'inline';
        glEditWrapper.style.display = 'none';
        editBtn.style.display = 'inline-flex';

        this.editingRowId = null;
        this.pendingValue = null;
    }

    handleSave(rowId) {
        const row = this.container.querySelector(`tr[data-row="${rowId}"]`);
        if (!row) return;

        const select = row.querySelector('.gl-select');
        const selectedOption = select.options[select.selectedIndex];

        this.pendingValue = {
            value: selectedOption.value,
            label: selectedOption.textContent.trim()
        };

        if (this.onSave) {
            this.onSave(rowId, this.pendingValue, () => {
                this.exitEditMode(rowId, true);
            }, () => {
                this.exitEditMode(rowId, false);
            });
        } else {
            this.exitEditMode(rowId, true);
        }
    }

    updateData(newData) {
        this.data = newData;
        this.render();
        this.attachEventListeners();
    }

    getRowData(rowId) {
        return this.data.find(d => d.id === rowId);
    }
}

// Initialize the Data Mapping Table
function initDataMappingTable() {
    const tableContainer = document.getElementById('mapping-table-component');
    if (!tableContainer) return;

    const saveMappingModal = document.getElementById('save-mapping-modal');
    const saveMappingCancel = document.getElementById('save-mapping-cancel');
    const saveMappingConfirm = document.getElementById('save-mapping-confirm');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    let confirmCallback = null;
    let cancelCallback = null;

    // Create the table component
    const table = new DataTable('mapping-table-component', {
        columns: [
            { header: 'Bank Account', key: 'bankAccount' },
            { header: 'GL Account', key: 'glAccount' },
            { header: '', key: 'actions' }
        ],
        data: mappingData,
        onSave: (rowId, value, onConfirm, onCancel) => {
            confirmCallback = onConfirm;
            cancelCallback = onCancel;
            saveMappingModal.classList.add('show');
        }
    });

    // Modal event handlers
    saveMappingCancel.addEventListener('click', function() {
        saveMappingModal.classList.remove('show');
        if (cancelCallback) cancelCallback();
        confirmCallback = null;
        cancelCallback = null;
    });

    saveMappingConfirm.addEventListener('click', function() {
        saveMappingModal.classList.remove('show');
        if (confirmCallback) confirmCallback();
        confirmCallback = null;
        cancelCallback = null;

        // Show success toast
        toastMessage.textContent = 'Data Mapping saved';
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    });

    // Close modal when clicking overlay
    saveMappingModal.addEventListener('click', function(e) {
        if (e.target === saveMappingModal) {
            saveMappingModal.classList.remove('show');
            if (cancelCallback) cancelCallback();
            confirmCallback = null;
            cancelCallback = null;
        }
    });
}
