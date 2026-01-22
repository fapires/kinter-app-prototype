document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initSyncTimeline('gl-timeline-bars');
    initSyncTimeline('bank-timeline-bars');
    initTransactionCharts();
    initExpandableSections();
    initTabs();
    initSearchShortcut();
    initNewIntegrationDropdown();
    initModals();
    initDisconnectFlow();
});

// Generate sync timeline bars with tooltips
function initSyncTimeline(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const tooltip = document.getElementById('tooltip');
    const bars = [];

    for (let i = 0; i < 100; i++) {
        const bar = document.createElement('div');
        bar.className = 'timeline-bar';

        // Randomly assign status (mostly success, some errors)
        const rand = Math.random();
        let status = 'success';
        if (rand > 0.95) {
            status = 'error';
        } else if (rand > 0.90) {
            status = 'pending';
        }
        bar.classList.add(status);

        // Generate random sync data
        const duration = Math.floor(Math.random() * 10) + 4;
        const hour = Math.floor(i / 4) + 14;
        const minute = (i % 4) * 15;
        const adjustedHour = hour % 24;
        const period = adjustedHour >= 12 ? 'pm' : 'am';
        const displayHour = adjustedHour > 12 ? adjustedHour - 12 : (adjustedHour === 0 ? 12 : adjustedHour);

        bar.dataset.duration = duration;
        bar.dataset.startTime = `${displayHour}:${minute.toString().padStart(2, '0')}:00 ${period}`;
        bar.dataset.endTime = `${displayHour}:${(minute + duration).toString().padStart(2, '0')}:00 ${period}`;
        bar.dataset.status = status === 'success' ? 'completed' : (status === 'error' ? 'failed' : 'pending');

        // Add hover events for tooltip
        bar.addEventListener('mouseenter', function(e) {
            const rect = bar.getBoundingClientRect();
            tooltip.innerHTML = `
                <div class="tooltip-row"><span class="tooltip-label">Sync Duration:</span> <span class="tooltip-value">${this.dataset.duration} minutes</span></div>
                <div class="tooltip-row"><span class="tooltip-label">Sync Start:</span> <span class="tooltip-value">${this.dataset.startTime}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">Sync End:</span> <span class="tooltip-value">${this.dataset.endTime}</span></div>
                <div class="tooltip-row"><span class="tooltip-label">Status:</span> <span class="tooltip-value">${this.dataset.status}</span></div>
            `;
            tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
            tooltip.style.top = rect.bottom + 10 + 'px';
            tooltip.classList.add('show');
        });

        bar.addEventListener('mouseleave', function() {
            tooltip.classList.remove('show');
        });

        bars.push(bar);
    }

    container.append(...bars);
}

// Initialize transaction charts using Chart.js
function initTransactionCharts() {
    const labels = ['2025-02', '2025-03', '2025-04', '2025-05', '2025-06', '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12', '2026-01'];

    // GL Transactions data
    const glData = [33500, 35200, 33800, 34500, 37200, 35800, 39500, 38200, 41500, 43200, 40500, 42800];

    // Bank Transactions data
    const bankData = [22500, 27300, 25800, 26200, 28500, 30100, 28200, 31500, 29100, 30000, 31232, 32500];

    const chartConfig = {
        type: 'line',
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#000',
                    titleColor: '#999',
                    bodyColor: '#fff',
                    titleFont: {
                        size: 11,
                        weight: 'normal'
                    },
                    bodyFont: {
                        size: 13,
                        weight: '500'
                    },
                    padding: 12,
                    cornerRadius: 6,
                    displayColors: false,
                    callbacks: {
                        title: function(context) {
                            return context[0].label;
                        },
                        label: function(context) {
                            return 'Transactions: ' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#666',
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: '#e0e0e0'
                    },
                    ticks: {
                        color: '#666',
                        font: {
                            size: 11
                        },
                        callback: function(value) {
                            return (value / 1000) + 'k';
                        }
                    },
                    min: 0,
                    max: 60000
                }
            }
        }
    };

    // Create GL Transactions chart
    const glCtx = document.getElementById('gl-transactions-chart');
    if (glCtx) {
        new Chart(glCtx, {
            ...chartConfig,
            data: {
                labels: labels,
                datasets: [{
                    data: glData,
                    borderColor: '#000',
                    backgroundColor: '#000',
                    borderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#000',
                    pointHoverBackgroundColor: '#22c55e',
                    tension: 0.1
                }]
            }
        });
    }

    // Create Bank Transactions chart
    const bankCtx = document.getElementById('bank-transactions-chart');
    if (bankCtx) {
        new Chart(bankCtx, {
            ...chartConfig,
            data: {
                labels: labels,
                datasets: [{
                    data: bankData,
                    borderColor: '#000',
                    backgroundColor: '#000',
                    borderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#000',
                    pointHoverBackgroundColor: '#22c55e',
                    tension: 0.1
                }]
            }
        });
    }
}

// Initialize expandable sections
function initExpandableSections() {
    const sectionHeaders = document.querySelectorAll('.section-header');

    sectionHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const sectionId = this.dataset.section;
            const content = document.getElementById(sectionId);

            if (content) {
                const isExpanded = content.classList.contains('expanded');

                if (isExpanded) {
                    content.classList.remove('expanded');
                    this.classList.remove('open');
                } else {
                    content.classList.add('expanded');
                    this.classList.add('open');
                }
            }
        });
    });
}

// Initialize tabs
function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.dataset.tab;

            // Remove active class from all tabs and contents
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab and corresponding content
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Initialize keyboard shortcut for search
function initSearchShortcut() {
    document.addEventListener('keydown', function(e) {
        // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.querySelector('.search-bar input');
            if (searchInput) {
                searchInput.focus();
            }
        }
    });
}

// Initialize New Integration dropdown
function initNewIntegrationDropdown() {
    const btn = document.getElementById('new-integration-btn');
    const dropdown = document.getElementById('new-integration-dropdown');

    btn.addEventListener('click', function(e) {
        e.stopPropagation();
        dropdown.classList.toggle('show');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!dropdown.contains(e.target) && e.target !== btn) {
            dropdown.classList.remove('show');
        }
    });

    // Handle dropdown item clicks
    const dropdownItems = dropdown.querySelectorAll('.dropdown-item');
    dropdownItems.forEach(item => {
        item.addEventListener('click', function() {
            const integration = this.dataset.integration;
            dropdown.classList.remove('show');

            if (integration === 'netsuite') {
                document.getElementById('netsuite-modal').classList.add('show');
            } else if (integration === 'plaid') {
                // Switch to bank connections tab and show bank card
                document.querySelector('[data-tab="bank-connections"]').click();
                document.getElementById('bank-card').style.display = 'block';
                document.getElementById('bank-empty-state').style.display = 'none';
            } else if (integration === 'quickbooks') {
                alert('QuickBooks integration would open here');
            }
        });
    });
}

// Initialize modals
function initModals() {
    // NetSuite modal
    const netsuiteModal = document.getElementById('netsuite-modal');
    const netsuiteClose = document.getElementById('netsuite-modal-close');

    netsuiteClose.addEventListener('click', function() {
        netsuiteModal.classList.remove('show');
    });

    netsuiteModal.addEventListener('click', function(e) {
        if (e.target === netsuiteModal) {
            netsuiteModal.classList.remove('show');
        }
    });

    // Disconnect modal
    const disconnectModal = document.getElementById('disconnect-modal');
    const disconnectClose = document.getElementById('disconnect-modal-close');
    const disconnectCancel = document.getElementById('disconnect-cancel');
    const deleteInput = document.getElementById('delete-confirm-input');
    const disconnectConfirm = document.getElementById('disconnect-confirm');

    disconnectClose.addEventListener('click', function() {
        disconnectModal.classList.remove('show');
        deleteInput.value = '';
        disconnectConfirm.disabled = true;
    });

    disconnectCancel.addEventListener('click', function() {
        disconnectModal.classList.remove('show');
        deleteInput.value = '';
        disconnectConfirm.disabled = true;
    });

    disconnectModal.addEventListener('click', function(e) {
        if (e.target === disconnectModal) {
            disconnectModal.classList.remove('show');
            deleteInput.value = '';
            disconnectConfirm.disabled = true;
        }
    });

    // Enable/disable disconnect button based on input
    deleteInput.addEventListener('input', function() {
        disconnectConfirm.disabled = this.value !== 'DELETE';
    });

    // Connect Plaid button in empty state
    const connectPlaidBtn = document.getElementById('connect-plaid-btn');
    if (connectPlaidBtn) {
        connectPlaidBtn.addEventListener('click', function() {
            document.getElementById('bank-card').style.display = 'block';
            document.getElementById('bank-empty-state').style.display = 'none';
        });
    }
}

// Initialize disconnect flow
function initDisconnectFlow() {
    const disconnectBtns = document.querySelectorAll('.disconnect-btn');
    const disconnectModal = document.getElementById('disconnect-modal');
    const disconnectConfirm = document.getElementById('disconnect-confirm');
    const deleteInput = document.getElementById('delete-confirm-input');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    let currentIntegration = null;

    disconnectBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            currentIntegration = this.dataset.integration;

            let name = 'Bank of America';
            if (currentIntegration === 'netsuite') {
                name = 'NetSuite';
            }

            document.getElementById('disconnect-name').textContent = name;
            document.getElementById('disconnect-name-2').textContent = name;
            disconnectModal.classList.add('show');
        });
    });

    disconnectConfirm.addEventListener('click', function() {
        if (currentIntegration === 'bank') {
            // Hide bank card and show empty state
            document.getElementById('bank-card').style.display = 'none';
            document.getElementById('bank-empty-state').style.display = 'flex';
            toastMessage.textContent = 'Bank account removed';
        } else if (currentIntegration === 'netsuite') {
            // Hide the NetSuite card (in a real app, you'd handle this differently)
            toastMessage.textContent = 'NetSuite disconnected';
        }

        // Close modal and reset
        disconnectModal.classList.remove('show');
        deleteInput.value = '';
        disconnectConfirm.disabled = true;

        // Show toast
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    });
}

// Ask Kinter button handler
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('ask-kinter-btn') || e.target.closest('.ask-kinter-btn')) {
        alert('Ask Kinter AI assistant would open here');
    }
});

