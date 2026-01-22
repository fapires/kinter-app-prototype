// Organization Settings Module
const OrganizationSettings = (function() {
    // State
    let state = {
        activeTab: 'organization',
        parentCompany: {
            name: 'Supernova Inc.',
            color: 'purple'
        },
        subsidiaries: [
            { id: 1, name: 'Interstellar Industries Inc.', color: 'purple', selected: true }
        ],
        profile: {
            firstName: 'Jonathan',
            lastName: 'Lee',
            email: 'jonathan.lee@supernova.io',
            avatar: 'profile-pic.png'
        },
        editingSubsidiary: null,
        colorPickerOpen: null,
        deleteTarget: null
    };

    // Available colors for subsidiaries
    const colors = ['blue', 'purple', 'orange', 'green'];

    // DOM Elements cache
    let elements = {};

    // Initialize
    function init() {
        cacheElements();
        bindEvents();
        renderCompanyDropdown();
    }

    // Cache DOM elements
    function cacheElements() {
        elements = {
            overlay: document.getElementById('org-settings-overlay'),
            modal: document.querySelector('.org-settings-modal'),
            content: document.querySelector('.org-settings-content'),
            sidebar: document.querySelector('.org-settings-sidebar'),
            companySelector: document.querySelector('.company-selector'),
            companyDropdown: document.getElementById('company-dropdown'),
            deletePopup: document.getElementById('delete-confirm-popup'),
            // Handle different IDs for delete confirm elements (to avoid conflicts with other modals)
            deleteInput: document.getElementById('delete-confirm-input') || document.getElementById('delete-confirm-input-org'),
            deleteConfirmBtn: document.getElementById('delete-confirm-btn') || document.getElementById('delete-confirm-btn-org'),
            toast: document.getElementById('org-settings-toast'),
            userAvatarBtn: document.getElementById('user-avatar-btn'),
            userDropdown: document.getElementById('user-dropdown')
        };
    }

    // Bind events
    function bindEvents() {
        // Company selector dropdown toggle
        if (elements.companySelector) {
            elements.companySelector.addEventListener('click', toggleCompanyDropdown);
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (elements.companyDropdown && !elements.companySelector.contains(e.target)) {
                elements.companyDropdown.classList.remove('active');
            }
            // Close user dropdown when clicking outside
            if (elements.userDropdown && elements.userAvatarBtn &&
                !elements.userAvatarBtn.contains(e.target) && !elements.userDropdown.contains(e.target)) {
                elements.userDropdown.classList.remove('active');
            }
        });

        // User avatar dropdown toggle
        if (elements.userAvatarBtn) {
            elements.userAvatarBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                elements.userDropdown.classList.toggle('active');
            });
        }

        // User dropdown menu item clicks
        if (elements.userDropdown) {
            elements.userDropdown.addEventListener('click', function(e) {
                const item = e.target.closest('.user-dropdown-item');
                if (item) {
                    const action = item.dataset.action;
                    elements.userDropdown.classList.remove('active');
                    handleUserMenuAction(action);
                }
            });
        }

        // Modal close button
        const closeBtn = document.querySelector('.org-settings-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }

        // Cancel button
        const cancelBtn = document.querySelector('.org-settings-btn.cancel');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', closeModal);
        }

        // Save button
        const saveBtn = document.querySelector('.org-settings-btn.save');
        if (saveBtn) {
            saveBtn.addEventListener('click', saveSettings);
        }

        // Overlay click to close
        if (elements.overlay) {
            elements.overlay.addEventListener('click', function(e) {
                if (e.target === elements.overlay) {
                    closeModal();
                }
            });
        }

        // Delete confirmation input
        if (elements.deleteInput) {
            elements.deleteInput.addEventListener('input', function(e) {
                const value = e.target.value.toUpperCase();
                if (value === 'DELETE') {
                    elements.deleteConfirmBtn.classList.add('enabled');
                } else {
                    elements.deleteConfirmBtn.classList.remove('enabled');
                }
            });
        }

        // Delete cancel button
        const deleteCancelBtn = document.querySelector('.delete-confirm-btn.cancel');
        if (deleteCancelBtn) {
            deleteCancelBtn.addEventListener('click', closeDeletePopup);
        }

        // Delete confirm button
        if (elements.deleteConfirmBtn) {
            elements.deleteConfirmBtn.addEventListener('click', confirmDelete);
        }

        // Tab navigation
        document.querySelectorAll('.org-settings-nav-item').forEach(item => {
            item.addEventListener('click', function() {
                const tab = this.dataset.tab;
                switchTab(tab);
            });
        });
    }

    // Toggle company dropdown
    function toggleCompanyDropdown(e) {
        e.stopPropagation();
        if (elements.companyDropdown) {
            elements.companyDropdown.classList.toggle('active');
        }
    }

    // Handle user menu actions
    function handleUserMenuAction(action) {
        switch(action) {
            case 'organization':
                openModal();
                break;
            case 'my-profile':
                if (elements.overlay) {
                    elements.overlay.classList.add('active');
                    switchTab('profile');
                }
                break;
            case 'logout':
                // For demo purposes, just log
                console.log('Logout clicked');
                break;
        }
    }

    // Render company dropdown
    function renderCompanyDropdown() {
        if (!elements.companyDropdown) return;

        const subsidiariesHtml = state.subsidiaries.map(sub => `
            <div class="company-dropdown-item ${sub.selected ? 'selected' : ''}" data-id="${sub.id}">
                <div class="company-icon-small">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"/>
                    </svg>
                </div>
                <span class="company-name">${sub.name}</span>
                ${sub.selected ? `
                    <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                ` : ''}
            </div>
        `).join('');

        elements.companyDropdown.innerHTML = `
            <div class="company-dropdown-section">
                <div class="company-dropdown-label">Subsidiary Companies</div>
                ${subsidiariesHtml}
            </div>
            <div class="company-dropdown-section">
                <div class="org-settings-link" id="open-org-settings">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="3"/>
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                    </svg>
                    Organization Settings
                </div>
            </div>
        `;

        // Bind subsidiary selection
        elements.companyDropdown.querySelectorAll('.company-dropdown-item').forEach(item => {
            item.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                selectSubsidiary(id);
            });
        });

        // Bind org settings link
        const orgSettingsLink = document.getElementById('open-org-settings');
        if (orgSettingsLink) {
            orgSettingsLink.addEventListener('click', function(e) {
                e.stopPropagation();
                elements.companyDropdown.classList.remove('active');
                openModal();
            });
        }
    }

    // Select subsidiary
    function selectSubsidiary(id) {
        state.subsidiaries.forEach(sub => {
            sub.selected = sub.id === id;
        });
        renderCompanyDropdown();
        elements.companyDropdown.classList.remove('active');

        // Update header company name
        const selectedSub = state.subsidiaries.find(s => s.selected);
        if (selectedSub) {
            const companyName = elements.companySelector.querySelector('span');
            if (companyName) {
                companyName.textContent = selectedSub.name;
            }
        }
    }

    // Open modal
    function openModal() {
        if (elements.overlay) {
            elements.overlay.classList.add('active');
            switchTab('organization');
        }
    }

    // Close modal
    function closeModal() {
        if (elements.overlay) {
            elements.overlay.classList.remove('active');
        }
        closeAllColorPickers();
    }

    // Switch tab
    function switchTab(tab) {
        state.activeTab = tab;

        // Update nav items
        document.querySelectorAll('.org-settings-nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.tab === tab);
        });

        // Render content
        if (tab === 'organization') {
            renderOrganizationTab();
        } else if (tab === 'profile') {
            renderProfileTab();
        }
    }

    // Render Organization tab
    function renderOrganizationTab() {
        if (!elements.content) return;

        const subsidiariesHtml = state.subsidiaries.map(sub => `
            <div class="company-item" data-id="${sub.id}">
                <div class="company-icon-wrapper subsidiary color-${sub.color}" onclick="OrganizationSettings.toggleColorPicker(${sub.id})">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"/>
                    </svg>
                </div>
                <div class="company-input-wrapper">
                    <input type="text" class="company-input" value="${sub.name}" data-id="${sub.id}" onchange="OrganizationSettings.updateSubsidiaryName(${sub.id}, this.value)">
                    <div class="profile-picker" id="color-picker-${sub.id}">
                        <div class="profile-picker-label">Profile Picture</div>
                        <div class="color-options">
                            ${colors.map(color => `
                                <div class="color-option ${color} ${sub.color === color ? 'selected' : ''}"
                                     onclick="OrganizationSettings.setSubsidiaryColor(${sub.id}, '${color}')"></div>
                            `).join('')}
                        </div>
                        <button class="upload-image-btn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="17 8 12 3 7 8"/>
                                <line x1="12" y1="3" x2="12" y2="15"/>
                            </svg>
                            Upload Image
                        </button>
                    </div>
                </div>
                <div class="company-actions">
                    <button class="company-action-btn settings" onclick="OrganizationSettings.goToSettings(${sub.id})">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3"/>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                        </svg>
                        <span class="action-tooltip">Go to Settings</span>
                    </button>
                    <button class="company-action-btn delete" onclick="OrganizationSettings.showDeleteConfirm(${sub.id})">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        <span class="action-tooltip">Delete</span>
                    </button>
                </div>
            </div>
        `).join('');

        elements.content.innerHTML = `
            <h3 class="org-settings-section-title">Organization</h3>

            <div class="company-section">
                <div class="company-section-label">Parent Company</div>
                <div class="company-item">
                    <div class="company-icon-wrapper parent">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="12" r="4"/>
                            <path d="M12 0L13 8L12 6L11 8L12 0Z"/>
                            <path d="M12 24L13 16L12 18L11 16L12 24Z"/>
                            <path d="M0 12L8 11L6 12L8 13L0 12Z"/>
                            <path d="M24 12L16 11L18 12L16 13L24 12Z"/>
                        </svg>
                    </div>
                    <div class="company-input-wrapper">
                        <input type="text" class="company-input readonly" value="${state.parentCompany.name}" readonly>
                    </div>
                </div>
            </div>

            <div class="company-section">
                <div class="company-section-label">Subsidiary Companies</div>
                ${subsidiariesHtml}
                <button class="add-subsidiary-btn" onclick="OrganizationSettings.addSubsidiary()">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Create New Subsidiary
                </button>
            </div>
        `;
    }

    // Render Profile tab
    function renderProfileTab() {
        if (!elements.content) return;

        elements.content.innerHTML = `
            <h3 class="org-settings-section-title">My Profile</h3>

            <div class="profile-avatar-section">
                <div class="profile-avatar-large">
                    ${state.profile.avatar
                        ? `<img src="${state.profile.avatar}" alt="Profile">`
                        : `<span class="initials">${state.profile.firstName[0]}${state.profile.lastName[0]}</span>`
                    }
                </div>
                <div class="profile-avatar-actions">
                    <button class="profile-upload-btn">Upload new picture</button>
                    <button class="profile-remove-btn">Remove picture</button>
                </div>
            </div>

            <div class="profile-form-row">
                <div class="profile-form-group">
                    <label class="profile-form-label">First Name</label>
                    <input type="text" class="profile-form-input" value="${state.profile.firstName}"
                           onchange="OrganizationSettings.updateProfile('firstName', this.value)">
                </div>
                <div class="profile-form-group">
                    <label class="profile-form-label">Last Name</label>
                    <input type="text" class="profile-form-input" value="${state.profile.lastName}"
                           onchange="OrganizationSettings.updateProfile('lastName', this.value)">
                </div>
            </div>

            <div class="profile-form-group">
                <label class="profile-form-label">Email</label>
                <input type="email" class="profile-form-input" value="${state.profile.email}"
                       onchange="OrganizationSettings.updateProfile('email', this.value)">
            </div>
        `;
    }

    // Add subsidiary
    function addSubsidiary() {
        const newId = Math.max(...state.subsidiaries.map(s => s.id), 0) + 1;
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        state.subsidiaries.push({
            id: newId,
            name: '',
            color: randomColor,
            selected: false
        });

        renderOrganizationTab();

        // Focus the new input
        setTimeout(() => {
            const newInput = document.querySelector(`.company-input[data-id="${newId}"]`);
            if (newInput) {
                newInput.focus();
                newInput.placeholder = 'Subsidiary name';
            }
        }, 0);
    }

    // Update subsidiary name
    function updateSubsidiaryName(id, name) {
        const sub = state.subsidiaries.find(s => s.id === id);
        if (sub) {
            sub.name = name;
        }
    }

    // Toggle color picker
    function toggleColorPicker(id) {
        closeAllColorPickers();
        const picker = document.getElementById(`color-picker-${id}`);
        if (picker) {
            picker.classList.add('active');
            state.colorPickerOpen = id;
        }
    }

    // Close all color pickers
    function closeAllColorPickers() {
        document.querySelectorAll('.profile-picker').forEach(picker => {
            picker.classList.remove('active');
        });
        state.colorPickerOpen = null;
    }

    // Set subsidiary color
    function setSubsidiaryColor(id, color) {
        const sub = state.subsidiaries.find(s => s.id === id);
        if (sub) {
            sub.color = color;
            renderOrganizationTab();
        }
    }

    // Go to settings for subsidiary
    function goToSettings(id) {
        const sub = state.subsidiaries.find(s => s.id === id);
        if (sub) {
            // Select this subsidiary
            selectSubsidiary(id);
            closeModal();
            // Navigate to settings page
            window.location.href = 'integrations.html';
        }
    }

    // Show delete confirmation
    function showDeleteConfirm(id) {
        const sub = state.subsidiaries.find(s => s.id === id);
        if (!sub) return;

        state.deleteTarget = id;

        const popup = elements.deletePopup;
        const message = popup.querySelector('.delete-confirm-message');
        if (message) {
            message.textContent = `Are you sure you want to delete the subsidiary "${sub.name}"? This action is going to delete all reconciliation data for this subsidiary.`;
        }

        elements.deleteInput.value = '';
        elements.deleteConfirmBtn.classList.remove('enabled');
        popup.classList.add('active');
    }

    // Close delete popup
    function closeDeletePopup() {
        elements.deletePopup.classList.remove('active');
        state.deleteTarget = null;
    }

    // Confirm delete
    function confirmDelete() {
        if (!elements.deleteConfirmBtn.classList.contains('enabled')) return;
        if (state.deleteTarget === null) return;

        state.subsidiaries = state.subsidiaries.filter(s => s.id !== state.deleteTarget);

        // If deleted subsidiary was selected, select the first one
        if (!state.subsidiaries.some(s => s.selected) && state.subsidiaries.length > 0) {
            state.subsidiaries[0].selected = true;
        }

        closeDeletePopup();
        renderOrganizationTab();
        renderCompanyDropdown();
    }

    // Update profile
    function updateProfile(field, value) {
        state.profile[field] = value;
    }

    // Save settings
    function saveSettings() {
        closeModal();
        renderCompanyDropdown();
        showToast('Organization Settings saved');
    }

    // Show toast
    function showToast(message) {
        const toast = elements.toast;
        if (!toast) return;

        toast.querySelector('span').textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Close color picker when clicking outside
    document.addEventListener('click', function(e) {
        if (state.colorPickerOpen !== null) {
            const picker = document.getElementById(`color-picker-${state.colorPickerOpen}`);
            const iconWrapper = e.target.closest('.company-icon-wrapper');
            if (picker && !picker.contains(e.target) && !iconWrapper) {
                closeAllColorPickers();
            }
        }
    });

    // Public API
    return {
        init,
        openModal,
        closeModal,
        addSubsidiary,
        updateSubsidiaryName,
        toggleColorPicker,
        setSubsidiaryColor,
        goToSettings,
        showDeleteConfirm,
        updateProfile
    };
})();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    OrganizationSettings.init();
});
