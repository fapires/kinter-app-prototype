// Reconciliation Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initProgressRings();
    initAccountsTable();
    initNavigation();
    initPeriodSelector();
    initDetailView();
    initModals();
    initDrawer();
});

// Sample data for accounts
const accountsData = [
    {
        id: '1010',
        name: '1010 Operating',
        trialBalance: 125000.00,
        recBalance: 124850.00,
        varianceAmount: 150.00,
        variancePercent: 0.12,
        lines: 214,
        autoMatched: 90,
        reviewer: { name: 'Gregg Mojica', avatar: 'https://i.pravatar.cc/150?img=12' },
        status: 'in-progress'
    },
    {
        id: '1015',
        name: '1015 Payroll',
        trialBalance: 88500.00,
        recBalance: 89500.00,
        varianceAmount: 0.00,
        variancePercent: 0,
        lines: 98,
        autoMatched: 90,
        reviewer: { name: 'Jonathan Lee', avatar: 'https://i.pravatar.cc/150?img=33' },
        status: 'in-progress'
    },
    {
        id: '1020',
        name: '1020 Clearing',
        trialBalance: 42300.00,
        recBalance: 42100.00,
        varianceAmount: -200.00,
        variancePercent: -0.47,
        lines: 156,
        autoMatched: 81,
        reviewer: { name: 'Eduardo Souza', avatar: 'https://i.pravatar.cc/150?img=53' },
        status: 'in-progress'
    },
    {
        id: '1025',
        name: '1025 Holding',
        trialBalance: 67200.00,
        recBalance: 67500.00,
        varianceAmount: -300.00,
        variancePercent: -0.45,
        lines: 132,
        autoMatched: 76,
        reviewer: { name: 'Jonathan Lee', avatar: 'https://i.pravatar.cc/150?img=33' },
        status: 'in-progress'
    },
    {
        id: '1030',
        name: '1030 Revenue Clearing',
        trialBalance: 154800.00,
        recBalance: 154800.00,
        varianceAmount: 0.00,
        variancePercent: 0,
        lines: 421,
        autoMatched: 90,
        reviewer: { name: 'Jonathan Lee', avatar: 'https://i.pravatar.cc/150?img=33' },
        status: 'in-progress'
    },
    {
        id: '1036',
        name: '1036 FX Account',
        trialBalance: 38900.00,
        recBalance: 39250.00,
        varianceAmount: -350.00,
        variancePercent: -0.89,
        lines: 187,
        autoMatched: 63,
        reviewer: { name: 'Eduardo Souza', avatar: 'https://i.pravatar.cc/150?img=53' },
        status: 'in-progress'
    },
    {
        id: '1040',
        name: '1040 Savings',
        trialBalance: 210000.00,
        recBalance: 210000.00,
        varianceAmount: 0.00,
        variancePercent: 0,
        lines: 0,
        autoMatched: 0,
        reviewer: { name: 'Charles Kim', avatar: 'https://i.pravatar.cc/150?img=68' },
        status: 'not-connected',
        bankStatement: null
    },
    {
        id: '1045',
        name: '1045 Petty Cash',
        trialBalance: 2500.00,
        recBalance: 2500.00,
        varianceAmount: 0.00,
        variancePercent: 0,
        lines: 12,
        autoMatched: 90,
        reviewer: { name: 'Jonathan Lee', avatar: 'https://i.pravatar.cc/150?img=33' },
        status: 'in-progress'
    }
];

// Needs Review data - AI suggested matches pending approval
const needsReviewData = {
    bankLines: [
        { id: 'BF-001', date: '2026-01-12', description: 'ACH Payment', subtext: 'Non-standard memo', amount: 425.30, confidence: 91, suggestedMatch: 'GL-001' },
        { id: 'BF-002', date: '2026-01-07', description: 'Treasury Rounding Adj.', subtext: 'Rounding variance', amount: 310.75, confidence: 82, suggestedMatch: 'GL-022' },
        { id: 'BF-003', date: '2026-01-11', description: 'Internal Transfer Fee Adj.', subtext: 'Fee netted in transfer', amount: 185.20, confidence: 90, suggestedMatch: null },
        { id: 'BF-004', date: '2026-01-15', description: 'Sweep Interest Delta', subtext: 'Partial reference match', amount: 520.10, confidence: 89, suggestedMatch: null },
        { id: 'BF-005', date: '2026-01-19', description: 'Prior Period Interest', subtext: 'Cross-period posting', amount: 412.65, confidence: 86, suggestedMatch: null },
        { id: 'BF-006', date: '2026-01-26', description: 'Manual Interest Credit', subtext: 'Manual bank entry', amount: 460.80, confidence: 87, suggestedMatch: null }
    ],
    glEntries: [
        { id: 'GL-001', date: '2025-08-02', description: 'Acme Corp', amount: 400.00 }
    ],
    matchSuggestions: {
        'BF-001': {
            glEntry: 'GL-001',
            confidence: 91,
            reasons: [
                'Similar amount ($425.30 vs $400.00 - $25.30 difference)',
                'Same date (2025-08-02)',
                'Invoice number matches memo'
            ],
            alert: {
                type: 'short-pay',
                title: 'Short-pay detected',
                message: 'Bank deposit is $25.30 less than invoice. Within auto-coding policy for discounts. A Credit Memo will be created to correct this when it\'s matched.'
            },
            creditMemo: {
                entries: [
                    { type: 'debit', account: '1040 Savings', amount: 425.30 },
                    { type: 'debit', account: '6220 Discounts Taken', amount: 25.50, highlight: true },
                    { type: 'credit', account: '1200 Accounts Receivable', amount: 400.00 }
                ],
                memo: 'Payment for Invoice #5023 - Acme Corp - $50 discount taken'
            }
        },
        'BF-002': {
            glEntry: 'GL-022',
            confidence: 82,
            reasons: [
                'Rounding variance'
            ],
            alert: null,
            creditMemo: null
        }
    }
};

// Unmatched data - items that need manual matching
const unmatchedData = {
    bankLines: [
        { id: 'BF-011', date: '2026-01-06', description: 'SVGS ADJ / REF N/A', amount: 110.40 },
        { id: 'BF-032', date: '2026-01-10', description: 'SVGS ADJ / REF N/A', amount: 72.15 },
        { id: 'BF-074', date: '2026-01-13', description: 'INT CR POSTING', amount: 55.00 },
        { id: 'BF-011', date: '2026-01-17', description: 'TRANSFER DELTA', amount: 44.85 },
        { id: 'BF-005', date: '2026-01-21', description: 'TREASURY CORR', amount: 33.60 },
        { id: 'BF-023', date: '2026-01-28', description: 'STATEMENT SVC', amount: 19.20 }
    ],
    glEntries: [
        { id: 'GL-033', date: '2026-01-06', description: 'Savings adjustment — Jan', amount: 110.40 },
        { id: 'GL-042', date: '2026-01-10', description: 'Monthly service fees (Sav...', amount: 91.35 },
        { id: 'GL-011', date: '2026-01-13', description: 'Interest income — Savings', amount: 55.00 },
        { id: 'GL-078', date: '2026-01-17', description: 'Transfer fee true-up', amount: 78.45 }
    ]
};

// Matched data - already reconciled items
const matchedData = {
    bankLines: [
        { id: 'BF-001', date: '2026-01-02', description: 'Monthly Interest Credit', amount: 1120.35, confidence: 100, matchType: 'Auto-Matched', matchedGl: 'GL-001' },
        { id: 'BF-002', date: '2026-01-03', description: 'Transfer from Operating', amount: 25000.00, confidence: 100, matchType: 'Auto-Matched', matchedGl: 'GL-002' },
        { id: 'BF-003', date: '2026-01-05', description: 'Interest Credit', amount: 985.40, confidence: 100, matchType: 'Auto-Matched', matchedGl: 'GL-003' },
        { id: 'BF-003', date: '2026-01-05', description: 'Interest Credit', amount: 985.40, confidence: 100, matchType: 'Auto-Matched', matchedGl: 'GL-004' },
        { id: 'BF-004', date: '2026-01-06', description: 'Internal Transfer', amount: 10000.00, confidence: 100, matchType: 'Auto-Matched', matchedGl: 'GL-005' },
        { id: 'BF-005', date: '2026-01-08', description: 'Treasury Adjustment', amount: 2450.00, confidence: 82, matchType: 'Matched with review', matchedGl: 'GL-006' },
        { id: 'BF-006', date: '2026-01-10', description: 'Interest Credit', amount: 1034.90, confidence: 81, matchType: 'Matched with review', matchedGl: 'GL-007' },
        { id: 'BF-004', date: '2026-01-06', description: 'Internal Transfer', amount: 10000.00, confidence: null, matchType: 'Manually matched', matchedGl: 'GL-008' }
    ],
    glEntries: [
        { id: 'GL-001', date: '2026-01-02', description: 'Interest Income — Savings', amount: 1120.35 }
    ],
    matchReasoning: {
        'BF-001': {
            confidence: 100,
            reasons: ['Exact amount + historical monthly interest pattern']
        }
    }
};

// Current tab state
let currentTab = 'needs-review';

// Initialize progress rings
function initProgressRings() {
    document.querySelectorAll('.progress-ring').forEach(ring => {
        const progress = ring.dataset.progress || 0;
        ring.style.setProperty('--progress', progress);
    });
}

// Initialize accounts table
function initAccountsTable() {
    const tableBody = document.getElementById('accounts-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = accountsData.map(account => `
        <tr data-account-id="${account.id}">
            <td>
                <div class="account-name">
                    <input type="checkbox" class="account-checkbox">
                    <span>${account.name}</span>
                </div>
            </td>
            <td>${formatCurrency(account.trialBalance)}</td>
            <td>${formatCurrency(account.recBalance)}</td>
            <td class="${account.varianceAmount < 0 ? 'variance-negative' : account.varianceAmount > 0 ? 'variance-positive' : ''}">
                ${account.varianceAmount !== 0 ? formatCurrency(account.varianceAmount) : '0.00'}
            </td>
            <td class="${account.variancePercent < 0 ? 'variance-negative' : account.variancePercent > 0 ? 'variance-positive' : ''}">
                ${account.variancePercent !== 0 ? account.variancePercent.toFixed(2) + '%' : '0%'}
            </td>
            <td>${account.lines}</td>
            <td>
                <div class="auto-matched-cell">
                    <div class="progress-ring small" data-progress="${account.autoMatched}"></div>
                    <span>${account.autoMatched}%</span>
                </div>
            </td>
            <td>
                <div class="reviewer-cell">
                    <img class="avatar" src="${account.reviewer.avatar}" alt="${account.reviewer.name}">
                    ${account.reviewer.name}
                </div>
            </td>
            <td>
                <span class="status-badge ${account.status}">${formatStatus(account.status)}</span>
            </td>
        </tr>
    `).join('');

    // Initialize progress rings in the table
    initProgressRings();

    // Add click handlers for rows
    tableBody.querySelectorAll('tr').forEach(row => {
        row.addEventListener('click', (e) => {
            if (e.target.type === 'checkbox') return;
            const accountId = row.dataset.accountId;
            showDetailView(accountId);
        });
    });
}

// Initialize navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.recon-nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Update dashboard title based on selected type
            const type = item.dataset.type;
            const titles = {
                'bank': 'Bank Reconciliation',
                'receivable': 'Accounts Receivable',
                'payable': 'Accounts Payable',
                'inventory': 'Inventory',
                'payroll': 'Payroll',
                'credit-card': 'Credit Card & Expense',
                'fixed-asset': 'Fixed Asset'
            };

            const titleEl = document.querySelector('.dashboard-header h1');
            if (titleEl) {
                titleEl.textContent = titles[type] || 'Reconciliation';
            }

            // Show dashboard, hide detail
            document.getElementById('recon-dashboard').style.display = 'block';
            document.getElementById('recon-detail').style.display = 'none';
        });
    });
}

// Initialize period selector
function initPeriodSelector() {
    const selector = document.getElementById('period-selector');
    const dropdown = document.getElementById('period-dropdown');

    if (!selector || !dropdown) return;

    selector.addEventListener('click', () => {
        const rect = selector.getBoundingClientRect();
        dropdown.style.top = rect.bottom + 8 + 'px';
        dropdown.style.left = rect.left + 'px';
        dropdown.classList.toggle('show');
    });

    dropdown.querySelectorAll('.period-option').forEach(option => {
        option.addEventListener('click', () => {
            const month = option.textContent.trim().split(' ')[0];
            document.getElementById('current-period').textContent = month + ' 2025';

            dropdown.querySelectorAll('.period-option').forEach(opt => {
                opt.classList.remove('selected');
                const checkmark = opt.querySelector('svg');
                if (checkmark) checkmark.remove();
            });

            option.classList.add('selected');
            dropdown.classList.remove('show');
        });
    });

    document.addEventListener('click', (e) => {
        if (!selector.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove('show');
        }
    });
}

// Initialize detail view
function initDetailView() {
    const backBtn = document.getElementById('back-to-dashboard');

    if (backBtn) {
        backBtn.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('recon-dashboard').style.display = 'block';
            document.getElementById('recon-detail').style.display = 'none';
        });
    }

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tab = btn.dataset.tab;
            updateTransactionView(tab);
        });
    });
}

// Show detail view for an account
function showDetailView(accountId) {
    const account = accountsData.find(a => a.id === accountId);
    if (!account) return;

    document.getElementById('recon-dashboard').style.display = 'none';
    document.getElementById('recon-detail').style.display = 'block';

    // Update detail view with account data
    document.getElementById('detail-account-name').textContent = account.name;
    document.getElementById('detail-trial-balance').textContent = formatCurrency(account.trialBalance);
    document.getElementById('detail-rec-balance').textContent = formatCurrency(account.recBalance);
    document.getElementById('detail-variance').textContent = formatCurrency(Math.abs(account.varianceAmount));
    document.getElementById('detail-variance-pct').textContent = Math.abs(account.variancePercent).toFixed(2) + '%';
    document.getElementById('detail-lines').textContent = account.lines;
    document.getElementById('detail-auto-matched').textContent = account.autoMatched + '%';
    document.getElementById('detail-percentage').textContent = account.autoMatched + '%';
    document.getElementById('detail-reviewer').textContent = account.reviewer.name;

    // Update status badge
    const statusBadge = document.getElementById('detail-status-badge');
    statusBadge.className = 'status-badge ' + account.status;
    statusBadge.textContent = formatStatus(account.status);

    // Update variance styling
    const varianceCard = document.getElementById('detail-variance-card');
    const variancePctCard = document.getElementById('detail-variance-pct-card');

    varianceCard.classList.remove('negative', 'positive');
    variancePctCard.classList.remove('negative', 'positive');

    if (account.varianceAmount < 0) {
        varianceCard.classList.add('negative');
        variancePctCard.classList.add('negative');
    } else if (account.varianceAmount > 0) {
        varianceCard.classList.add('positive');
    }

    // Check if account has bank lines
    if (account.status === 'not-connected') {
        document.querySelector('.transactions-panel').style.display = 'none';
        document.querySelector('.detail-tabs').style.display = 'none';
        document.getElementById('empty-state').style.display = 'flex';
    } else {
        document.querySelector('.transactions-panel').style.display = 'grid';
        document.querySelector('.detail-tabs').style.display = 'flex';
        document.getElementById('empty-state').style.display = 'none';

        // Show default tab (needs-review)
        currentTab = 'needs-review';
        updateTransactionView('needs-review');
    }
}

// Update transaction view based on selected tab
function updateTransactionView(tab) {
    currentTab = tab;
    const transactionsPanel = document.querySelector('.transactions-panel');
    const noPendingState = document.getElementById('no-pending-state');
    const matchSuggestion = document.getElementById('match-suggestion');
    const matchFooter = document.getElementById('match-footer');
    const panelLeftTitle = document.querySelector('.panel-left .panel-title');
    const panelRightTitle = document.querySelector('.panel-right .panel-title');

    // Reset states
    transactionsPanel.style.display = 'grid';
    noPendingState.style.display = 'none';
    matchSuggestion.style.display = 'none';
    matchFooter.style.display = 'none';

    // Update panel titles
    if (panelLeftTitle) panelLeftTitle.textContent = 'Bank Lines';
    if (panelRightTitle) panelRightTitle.textContent = tab === 'matched' ? 'Matched GL Entries' : 'GL Entries';

    if (tab === 'needs-review') {
        renderNeedsReviewTab();
    } else if (tab === 'unmatched') {
        renderUnmatchedTab();
    } else if (tab === 'matched') {
        renderMatchedTab();
    }
}

// Render Needs Review tab
function renderNeedsReviewTab() {
    const bankTbody = document.getElementById('bank-lines-body');
    const glTbody = document.getElementById('gl-entries-body');
    const bankThead = document.getElementById('bank-lines-thead');
    const glThead = document.getElementById('gl-entries-thead');
    const bankTotal = document.getElementById('bank-lines-total');
    const glTotal = document.getElementById('gl-entries-total');
    const bankCount = document.getElementById('bank-lines-count');
    const glCount = document.getElementById('gl-entries-count');

    if (!bankTbody || !glTbody) return;

    const data = needsReviewData;
    const total = data.bankLines.reduce((sum, line) => sum + line.amount, 0);
    if (bankTotal) bankTotal.textContent = formatCurrency(total);
    if (glTotal) glTotal.textContent = '';
    if (bankCount) bankCount.textContent = '';
    if (glCount) glCount.textContent = '';

    // Reset table headers without checkboxes
    if (bankThead) {
        bankThead.innerHTML = `
            <tr>
                <th>Bank ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
            </tr>
        `;
    }
    if (glThead) {
        glThead.innerHTML = `
            <tr>
                <th>Bank ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
            </tr>
        `;
    }

    // Render bank lines with confidence tags
    bankTbody.innerHTML = data.bankLines.map((line, index) => `
        <tr data-line-id="${line.id}" class="${index === 0 ? 'selected-row' : ''}">
            <td>${line.id}</td>
            <td>${line.date}</td>
            <td>
                <div class="line-description">${line.description}</div>
                <div class="line-subtext">${line.subtext || ''}</div>
            </td>
            <td>
                <div class="amount-with-confidence">
                    ${formatCurrency(line.amount)}
                    <span class="confidence-tag">${line.confidence}% confidence</span>
                </div>
            </td>
        </tr>
    `).join('');

    // Render GL entries
    glTbody.innerHTML = data.glEntries.map(entry => `
        <tr data-entry-id="${entry.id}">
            <td>${entry.id}</td>
            <td>${entry.date}</td>
            <td>${entry.description}</td>
            <td>${formatCurrency(entry.amount)}</td>
        </tr>
    `).join('');

    // Show match suggestion for first item by default
    showMatchSuggestion('BF-001');

    // Add click handlers for bank lines
    bankTbody.querySelectorAll('tr').forEach(row => {
        row.addEventListener('click', () => {
            bankTbody.querySelectorAll('tr').forEach(r => r.classList.remove('selected-row'));
            row.classList.add('selected-row');
            const lineId = row.dataset.lineId;
            showMatchSuggestion(lineId);
        });
    });
}

// Show match suggestion panel for a bank line
function showMatchSuggestion(lineId) {
    const suggestion = needsReviewData.matchSuggestions[lineId];
    const suggestionPanel = document.getElementById('match-suggestion');

    if (!suggestion) {
        suggestionPanel.style.display = 'none';
        return;
    }

    suggestionPanel.style.display = 'block';

    // Update title
    document.getElementById('suggestion-title').textContent = 'Why this matches';

    // Update confidence badge
    document.getElementById('confidence-badge').textContent = suggestion.confidence + '% confidence';

    // Update reasons
    const reasonsList = document.getElementById('suggestion-reasons');
    reasonsList.innerHTML = suggestion.reasons.map(r => `<li>${r}</li>`).join('');

    // Update alert
    const alertEl = document.getElementById('suggestion-alert');
    if (suggestion.alert) {
        alertEl.style.display = 'flex';
        alertEl.querySelector('strong').textContent = suggestion.alert.title;
        alertEl.querySelector('p').textContent = suggestion.alert.message;
    } else {
        alertEl.style.display = 'none';
    }

    // Update credit memo with journal entries
    const memoEl = document.getElementById('credit-memo-preview');
    if (suggestion.creditMemo) {
        memoEl.style.display = 'block';

        // Render journal entries
        const entriesEl = document.getElementById('journal-entries');
        entriesEl.innerHTML = suggestion.creditMemo.entries.map(entry => `
            <div class="journal-entry">
                <span class="entry-type ${entry.type}">${entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}</span>
                <select class="entry-account${entry.highlight ? ' highlight' : ''}">
                    <option selected>${entry.account}</option>
                </select>
                <span class="entry-amount">${entry.amount.toFixed(2)}</span>
            </div>
        `).join('');

        // Update memo input
        document.getElementById('memo-input').value = suggestion.creditMemo.memo;
    } else {
        memoEl.style.display = 'none';
    }

    // Show both Match and Unmatch buttons
    document.getElementById('match-btn').style.display = 'inline-flex';
    document.getElementById('unmatch-btn').style.display = 'inline-flex';
}

// Render Unmatched tab
function renderUnmatchedTab() {
    const bankTbody = document.getElementById('bank-lines-body');
    const glTbody = document.getElementById('gl-entries-body');
    const bankThead = document.getElementById('bank-lines-thead');
    const glThead = document.getElementById('gl-entries-thead');
    const bankTotal = document.getElementById('bank-lines-total');
    const glTotal = document.getElementById('gl-entries-total');
    const bankCount = document.getElementById('bank-lines-count');
    const glCount = document.getElementById('gl-entries-count');

    if (!bankTbody || !glTbody) return;

    const data = unmatchedData;
    const bankSum = data.bankLines.reduce((sum, line) => sum + line.amount, 0);
    const glSum = data.glEntries.reduce((sum, entry) => sum + entry.amount, 0);

    if (bankTotal) bankTotal.textContent = formatCurrency(bankSum);
    if (glTotal) glTotal.textContent = formatCurrency(glSum);
    if (bankCount) bankCount.textContent = data.bankLines.length + ' items';
    if (glCount) glCount.textContent = data.glEntries.length + ' entries';

    // Update table headers with checkboxes
    if (bankThead) {
        bankThead.innerHTML = `
            <tr>
                <th><input type="checkbox" id="select-all-bank"></th>
                <th>Bank ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
            </tr>
        `;
    }
    if (glThead) {
        glThead.innerHTML = `
            <tr>
                <th><input type="checkbox" id="select-all-gl"></th>
                <th>Bank ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
            </tr>
        `;
    }

    // Render bank lines with checkboxes
    bankTbody.innerHTML = data.bankLines.map(line => `
        <tr data-line-id="${line.id}">
            <td><input type="checkbox" class="bank-line-checkbox"></td>
            <td>${line.id}</td>
            <td>${line.date}</td>
            <td>${line.description}</td>
            <td>${formatCurrency(line.amount)}</td>
        </tr>
    `).join('');

    // Render GL entries with checkboxes
    glTbody.innerHTML = data.glEntries.map(entry => `
        <tr data-entry-id="${entry.id}">
            <td><input type="checkbox" class="gl-entry-checkbox"></td>
            <td>${entry.id}</td>
            <td>${entry.date}</td>
            <td>${entry.description}</td>
            <td>${formatCurrency(entry.amount)}</td>
        </tr>
    `).join('');

    // Add checkbox handlers
    addUnmatchedCheckboxHandlers();

    // Add select all handlers
    const selectAllBank = document.getElementById('select-all-bank');
    const selectAllGl = document.getElementById('select-all-gl');

    if (selectAllBank) {
        selectAllBank.addEventListener('change', () => {
            bankTbody.querySelectorAll('.bank-line-checkbox').forEach(cb => {
                cb.checked = selectAllBank.checked;
                cb.closest('tr').classList.toggle('bank-selected', selectAllBank.checked);
            });
            updateMatchFooter();
        });
    }

    if (selectAllGl) {
        selectAllGl.addEventListener('change', () => {
            glTbody.querySelectorAll('.gl-entry-checkbox').forEach(cb => {
                cb.checked = selectAllGl.checked;
                cb.closest('tr').classList.toggle('gl-selected', selectAllGl.checked);
            });
            updateMatchFooter();
        });
    }
}

// Add checkbox handlers for unmatched tab
function addUnmatchedCheckboxHandlers() {
    const bankTbody = document.getElementById('bank-lines-body');
    const glTbody = document.getElementById('gl-entries-body');

    bankTbody.querySelectorAll('tr').forEach(row => {
        const checkbox = row.querySelector('.bank-line-checkbox');
        row.addEventListener('click', (e) => {
            if (e.target.type !== 'checkbox') {
                checkbox.checked = !checkbox.checked;
            }
            row.classList.toggle('bank-selected', checkbox.checked);
            updateMatchFooter();
        });
    });

    glTbody.querySelectorAll('tr').forEach(row => {
        const checkbox = row.querySelector('.gl-entry-checkbox');
        row.addEventListener('click', (e) => {
            if (e.target.type !== 'checkbox') {
                checkbox.checked = !checkbox.checked;
            }
            row.classList.toggle('gl-selected', checkbox.checked);
            updateMatchFooter();
        });
    });
}

// Render Matched tab
function renderMatchedTab() {
    const bankTbody = document.getElementById('bank-lines-body');
    const glTbody = document.getElementById('gl-entries-body');
    const bankThead = document.getElementById('bank-lines-thead');
    const glThead = document.getElementById('gl-entries-thead');
    const bankTotal = document.getElementById('bank-lines-total');
    const glTotal = document.getElementById('gl-entries-total');
    const bankCount = document.getElementById('bank-lines-count');
    const glCount = document.getElementById('gl-entries-count');
    const suggestionPanel = document.getElementById('match-suggestion');

    if (!bankTbody || !glTbody) return;

    const data = matchedData;
    const total = data.bankLines.reduce((sum, line) => sum + line.amount, 0);
    if (bankTotal) bankTotal.textContent = formatCurrency(total);
    if (glTotal) glTotal.textContent = '';
    if (bankCount) bankCount.textContent = '';
    if (glCount) glCount.textContent = '';

    // Reset table headers without checkboxes
    if (bankThead) {
        bankThead.innerHTML = `
            <tr>
                <th>Bank ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
            </tr>
        `;
    }
    if (glThead) {
        glThead.innerHTML = `
            <tr>
                <th>Bank ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
            </tr>
        `;
    }

    // Render matched bank lines with match type labels
    bankTbody.innerHTML = data.bankLines.map((line, index) => `
        <tr data-line-id="${line.id}" class="${index === 0 ? 'selected-row' : ''}">
            <td>
                <div class="line-id-with-label">
                    ${line.id}
                    <span class="match-type-label">${line.matchType}</span>
                </div>
            </td>
            <td>${line.date}</td>
            <td>${line.description}</td>
            <td>
                <div class="amount-with-confidence">
                    ${formatCurrency(line.amount)}
                    ${line.confidence ? `<span class="confidence-tag">${line.confidence}% confidence</span>` : ''}
                </div>
            </td>
        </tr>
    `).join('');

    // Render matched GL entry for first item
    glTbody.innerHTML = data.glEntries.map(entry => `
        <tr data-entry-id="${entry.id}">
            <td>${entry.id}</td>
            <td>${entry.date}</td>
            <td>${entry.description}</td>
            <td>${formatCurrency(entry.amount)}</td>
        </tr>
    `).join('');

    // Show match reasoning for first item
    showMatchReasoning('BF-001');

    // Add click handlers
    bankTbody.querySelectorAll('tr').forEach(row => {
        row.addEventListener('click', () => {
            bankTbody.querySelectorAll('tr').forEach(r => r.classList.remove('selected-row'));
            row.classList.add('selected-row');
            const lineId = row.dataset.lineId;
            showMatchReasoning(lineId);
        });
    });
}

// Show match reasoning panel for matched items
function showMatchReasoning(lineId) {
    const reasoning = matchedData.matchReasoning[lineId];
    const suggestionPanel = document.getElementById('match-suggestion');

    // Always show panel for matched items with Unmatch option
    suggestionPanel.style.display = 'block';

    // Update header to "Match reasoning"
    document.getElementById('suggestion-title').textContent = 'Match reasoning';

    // Update confidence
    const line = matchedData.bankLines.find(l => l.id === lineId);
    document.getElementById('confidence-badge').textContent = (line?.confidence || 100) + '% confidence';

    // Update reasons
    const reasonsList = document.getElementById('suggestion-reasons');
    if (reasoning) {
        reasonsList.innerHTML = reasoning.reasons.map(r => `<li>${r}</li>`).join('');
    } else {
        reasonsList.innerHTML = '<li>Exact amount + historical monthly interest pattern</li>';
    }

    // Hide alert and credit memo for matched items
    document.getElementById('suggestion-alert').style.display = 'none';
    document.getElementById('credit-memo-preview').style.display = 'none';

    // Only show Unmatch button for matched items
    document.getElementById('match-btn').style.display = 'none';
    document.getElementById('unmatch-btn').style.display = 'inline-flex';
}

// Update match footer
function updateMatchFooter() {
    const footer = document.getElementById('match-footer');
    const selectedBank = document.querySelectorAll('.bank-selected');
    const selectedGL = document.querySelectorAll('.gl-selected');

    if (selectedBank.length > 0 || selectedGL.length > 0) {
        footer.style.display = 'flex';

        let bankTotal = 0;
        let glTotal = 0;

        selectedBank.forEach(row => {
            const amountCell = row.querySelector('td:last-child');
            bankTotal += parseFloat(amountCell.textContent.replace(/[,$]/g, ''));
        });

        selectedGL.forEach(row => {
            const amountCell = row.querySelector('td:last-child');
            glTotal += parseFloat(amountCell.textContent.replace(/[,$]/g, ''));
        });

        document.getElementById('selected-bank-total').textContent = formatCurrency(bankTotal);
        document.getElementById('selected-gl-total').textContent = formatCurrency(glTotal);

        const diff = bankTotal - glTotal;
        const diffEl = document.getElementById('match-difference');
        diffEl.textContent = formatCurrency(Math.abs(diff));
        diffEl.classList.remove('positive', 'negative');
        if (diff > 0) diffEl.classList.add('positive');
        if (diff < 0) diffEl.classList.add('negative');
    } else {
        footer.style.display = 'none';
    }
}

// Initialize modals
function initModals() {
    const markCompleteBtn = document.getElementById('mark-complete-btn');
    const markCompleteModal = document.getElementById('mark-complete-modal');
    const markCompleteCancel = document.getElementById('mark-complete-cancel');
    const markCompleteConfirm = document.getElementById('mark-complete-confirm');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    if (markCompleteBtn && markCompleteModal) {
        markCompleteBtn.addEventListener('click', () => {
            markCompleteModal.classList.add('show');
        });

        markCompleteCancel.addEventListener('click', () => {
            markCompleteModal.classList.remove('show');
        });

        markCompleteConfirm.addEventListener('click', () => {
            markCompleteModal.classList.remove('show');

            // Update status
            const statusBadge = document.getElementById('detail-status-badge');
            statusBadge.className = 'status-badge complete';
            statusBadge.textContent = 'Complete';

            // Show toast
            toastMessage.textContent = 'Reconciliation marked as complete. The lines are now read-only.';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);
        });

        markCompleteModal.addEventListener('click', (e) => {
            if (e.target === markCompleteModal) {
                markCompleteModal.classList.remove('show');
            }
        });
    }

    // Match button
    const matchBtn = document.getElementById('match-btn');
    if (matchBtn) {
        matchBtn.addEventListener('click', () => {
            toastMessage.textContent = 'Review approved';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);

            document.getElementById('match-suggestion').style.display = 'none';
            document.querySelectorAll('.bank-selected, .gl-selected').forEach(row => {
                row.classList.remove('bank-selected', 'gl-selected');
            });
        });
    }

    // Unmatch button
    const unmatchBtn = document.getElementById('unmatch-btn');
    if (unmatchBtn) {
        unmatchBtn.addEventListener('click', () => {
            document.getElementById('match-suggestion').style.display = 'none';
            document.querySelectorAll('.bank-selected, .gl-selected').forEach(row => {
                row.classList.remove('bank-selected', 'gl-selected');
            });
        });
    }

    // Match selection button
    const matchSelectionBtn = document.getElementById('match-selection-btn');
    if (matchSelectionBtn) {
        matchSelectionBtn.addEventListener('click', () => {
            toastMessage.textContent = 'Transactions matched';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);

            document.querySelectorAll('.bank-selected, .gl-selected').forEach(row => {
                row.classList.remove('bank-selected', 'gl-selected');
            });
            document.getElementById('match-footer').style.display = 'none';
        });
    }
}

// Initialize drawer
function initDrawer() {
    const settingsBtn = document.getElementById('settings-btn');
    const drawer = document.getElementById('settings-drawer');
    const drawerClose = document.getElementById('drawer-close');

    if (settingsBtn && drawer) {
        settingsBtn.addEventListener('click', () => {
            drawer.classList.add('show');
        });

        drawerClose.addEventListener('click', () => {
            drawer.classList.remove('show');
        });

        drawer.addEventListener('click', (e) => {
            if (e.target === drawer) {
                drawer.classList.remove('show');
            }
        });
    }
}

// Utility functions
function formatCurrency(value) {
    return value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatStatus(status) {
    const statusMap = {
        'in-progress': 'In Progress',
        'complete': 'Complete',
        'not-connected': 'Not connected'
    };
    return statusMap[status] || status;
}
