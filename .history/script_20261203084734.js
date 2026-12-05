
// Application State
let balance = 482.50;
let balanceHidden = false;
let screenReaderEnabled = false;
let currentTheme = 'light';

// Customizable Shortcuts Data
let shortcuts = [
    { id: 'bills', name: 'Bills', icon: 'file-text', enabled: true },
    { id: 'toll', name: 'Toll & RFID', icon: 'car', enabled: true },
    { id: 'transport', name: 'Transport', icon: 'train-front', enabled: true },
    { id: 'fuel', name: 'Budi95 Fuel', icon: 'fuel', enabled: true },
    { id: 'card', name: 'TnG Card', icon: 'credit-card', enabled: true },
    { id: 'nearme', name: 'Near Me', icon: 'map-pin', enabled: true },
    { id: 'gofinance', name: 'GOfinance', icon: 'trending-up', enabled: false },
    { id: 'parking', name: 'Parking', icon: 'circle-parking', enabled: false }
];

// Initialize UI on Window Load
window.onload = function () {
    renderHomeShortcuts();
    renderCustomizeList();
    updateThemeButtons();
    updateFontButtons(1);
    lucide.createIcons();
    bindStaticInteractions();
};

// Navigation Logic
function navigateTo(viewId) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    document.getElementById('view-' + viewId).classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('nav-active');
        btn.classList.add('nav-inactive');
    });
    const activeBtn = document.getElementById('nav-' + viewId);
    if (activeBtn) {
        activeBtn.classList.remove('nav-inactive');
        activeBtn.classList.add('nav-active');
    }
    document.getElementById('appContent').scrollTop = 0;
}

// Modal Helpers
function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    lucide.createIcons();
}
function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
}

// Balance Visibility Toggle
function toggleBalance() {
    balanceHidden = !balanceHidden;
    const display = document.getElementById('balanceDisplay');
    const eyeIcon = document.getElementById('eyeIcon');
    if (balanceHidden) {
        display.textContent = 'RM ****';
        eyeIcon.setAttribute('data-lucide', 'eye-off');
        announce('Balance hidden');
    } else {
        display.textContent = 'RM ' + balance.toFixed(2);
        eyeIcon.setAttribute('data-lucide', 'eye');
        announce('Available balance RM ' + balance.toFixed(2));
    }
    lucide.createIcons();
}

// Transfer & Reload Simulations
function executeTransfer() {
    const amt = parseFloat(document.getElementById('transferAmountInput').value) || 0;
    if (amt > 0 && amt <= balance) {
        balance -= amt;
        if (!balanceHidden) {
            document.getElementById('balanceDisplay').textContent = 'RM ' + balance.toFixed(2);
        }
        closeModal('modal-transfer');
        showToast(`Transferred RM ${amt.toFixed(2)} to Sarah Tan`);
        announce(`Transferred RM ${amt.toFixed(2)} successfully`);
    } else {
        showToast('Please enter a valid amount');
    }
}

function executeReload(amount) {
    balance += amount;
    if (!balanceHidden) {
        document.getElementById('balanceDisplay').textContent = 'RM ' + balance.toFixed(2);
    }
    closeModal('modal-reload');
    showToast(`Added RM ${amount.toFixed(2)} to eWallet`);
    announce(`Added RM ${amount.toFixed(2)} to your balance`);
}

// Render Home Screen Shortcuts
function renderHomeShortcuts() {
    const grid = document.getElementById('homeShortcutsGrid');
    const activeItems = shortcuts.filter(s => s.enabled);

    if (activeItems.length === 0) {
        grid.innerHTML = `<p class="col-span-3 text-center text-xs py-4 text-muted">No shortcuts pinned. Tap Customize to add.</p>`;
        return;
    }

    grid.innerHTML = activeItems.map(item => `
        <button data-shortcut-name="${item.name}"
                aria-label="${item.name}"
                class="surface-alt rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition">
            <div class="w-8 h-8 rounded-xl accent-badge flex items-center justify-center">
                <i data-lucide="${item.icon}" class="w-4 h-4"></i>
            </div>
            <span class="text-xs font-semibold truncate w-full text-center">${item.name}</span>
        </button>
    `).join('');
    lucide.createIcons();
}

// Render Customize Shortcuts Modal List
function renderCustomizeList() {
    const list = document.getElementById('customizeList');
    list.innerHTML = shortcuts.map((item, idx) => `
        <div class="surface-alt rounded-2xl p-3 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-xl accent-badge flex items-center justify-center">
                    <i data-lucide="${item.icon}" class="w-4 h-4"></i>
                </div>
                <span class="text-xs font-bold">${item.name}</span>
            </div>
            <div class="flex items-center gap-1.5">
                <button data-move-shortcut="${idx}" data-direction="-1" ${idx === 0 ? 'disabled' : ''} class="p-1.5 rounded-lg surface-card disabled:opacity-30" aria-label="Move ${item.name} up">
                    <i data-lucide="chevron-up" class="w-3.5 h-3.5"></i>
                </button>
                <button data-move-shortcut="${idx}" data-direction="1" ${idx === shortcuts.length - 1 ? 'disabled' : ''} class="p-1.5 rounded-lg surface-card disabled:opacity-30" aria-label="Move ${item.name} down">
                    <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
                </button>
                <input type="checkbox" ${item.enabled ? 'checked' : ''} data-toggle-shortcut="${idx}" class="w-4 h-4 ml-1 accent-blue-600 cursor-pointer">
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

function toggleShortcut(index) {
    shortcuts[index].enabled = !shortcuts[index].enabled;
    renderHomeShortcuts();
    renderCustomizeList();
}

function moveShortcut(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= shortcuts.length) return;
    const temp = shortcuts[index];
    shortcuts[index] = shortcuts[target];
    shortcuts[target] = temp;
    renderHomeShortcuts();
    renderCustomizeList();
}

// Transaction Category Filter
function filterTransactions(category, btnEl) {
    document.querySelectorAll('.tx-filter-btn').forEach(btn => {
        btn.classList.remove('btn-primary');
        btn.classList.add('surface-card');
    });
    btnEl.classList.remove('surface-card');
    btnEl.classList.add('btn-primary');

    document.querySelectorAll('.tx-item').forEach(item => {
        if (category === 'all' || item.dataset.cat === category) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
}

// Claim Voucher Feedback
function claimVoucher(btn, title) {
    btn.textContent = 'Claimed ✓';
    btn.disabled = true;
    btn.classList.add('voucher-claimed');
    showToast(`Voucher saved: ${title}`);
    announce(`Claimed ${title}`);
}

// Accessibility Controls: Theme Switcher (Light, Dark, Monochrome Black & White)
function setTheme(theme) {
    currentTheme = theme;
    document.getElementById('phoneFrame').setAttribute('data-theme', theme);
    updateThemeButtons();
    const themeNames = {
        light: 'Clean Blue Light Theme',
        dark: 'Dark Mode Theme',
        monochrome: 'High Contrast Black and White Theme'
    };
    announce(`Switched to ${themeNames[theme]}`);
}

function updateThemeButtons() {
    ['light', 'dark', 'monochrome'].forEach(t => {
        const btn = document.getElementById('theme-btn-' + t);
        if (!btn) return;
        if (t === currentTheme) {
            btn.classList.remove('theme-selector-unselected');
            btn.classList.add('theme-selector-selected');
        } else {
            btn.classList.remove('theme-selector-selected');
            btn.classList.add('theme-selector-unselected');
        }
    });
}

// Accessibility Controls: Font Scaling
function setFontScale(scale, label) {
    document.documentElement.style.setProperty('--font-scale', scale);
    document.getElementById('fontScaleLabel').textContent = label;
    updateFontButtons(scale);
    announce(`Text size set to ${label}`);
}

function updateFontButtons(activeScale) {
    [1, 1.12, 1.24].forEach(s => {
        const btn = document.getElementById('font-btn-' + s);
        if (!btn) return;
        if (s === activeScale) {
            btn.classList.add('btn-primary');
        } else {
            btn.classList.remove('btn-primary');
        }
    });
}

// Accessibility Controls: Senior Simplified Layout
function toggleSeniorMode(enabled) {
    const frame = document.getElementById('phoneFrame');
    const badge = document.getElementById('seniorBadge');
    if (enabled) {
        frame.classList.add('senior-mode');
        badge.classList.remove('hidden');
        setFontScale(1.12, '112% (Senior)');
        showToast('Senior Simplified Layout Enabled');
        announce('Senior simplified layout enabled with larger buttons');
    } else {
        frame.classList.remove('senior-mode');
        badge.classList.add('hidden');
        setFontScale(1, '100% (Standard)');
        showToast('Standard Layout Restored');
        announce('Standard layout restored');
    }
}

// Accessibility Controls: Screen Reader Voice Simulation
function toggleScreenReader(enabled) {
    screenReaderEnabled = enabled;
    document.getElementById('screenReaderToggle').checked = enabled;
    const banner = document.getElementById('srBanner');
    if (enabled) {
        banner.classList.remove('hidden');
        announce('Screen Reader Voice Assist enabled. Tap any button to hear its function.');
    } else {
        banner.classList.add('hidden');
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
}

function announce(text) {
    if (!screenReaderEnabled) return;
    document.getElementById('srText').textContent = 'Reading: "' + text + '"';
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);
    }
}

// Non-blocking Toast Message
let toastTimeout;
function showToast(msg) {
    const toast = document.getElementById('toastNotification');
    document.getElementById('toastMessage').textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 2400);
}

function bindStaticInteractions() {
    document.addEventListener('click', event => {
        const target = event.target.closest('button, [data-announcement]');
        if (!target) return;

        if (target.dataset.themeAction) setTheme(target.dataset.themeAction);
        if (target.dataset.action === 'open-profile') {
            navigateTo('profile');
            announce('Opened Accessibility and Display Settings');
        }
        if (target.dataset.action === 'open-modal') {
            openModal(target.dataset.modal);
            if (target.dataset.announcement) announce(target.dataset.announcement);
        }
        if (target.dataset.action === 'open-view') {
            navigateTo(target.dataset.view);
            if (target.dataset.announcement) announce(target.dataset.announcement);
        }
        if (target.dataset.closeModal) {
            closeModal(target.dataset.closeModal);
            if (target.dataset.toast) showToast(target.dataset.toast);
        }
        if (target.dataset.openModal) openModal(target.dataset.openModal);
        if (target.dataset.filterCategory) filterTransactions(target.dataset.filterCategory, target);
        if (target.dataset.voucher) claimVoucher(target, target.dataset.voucher);
        if (target.dataset.fontScale) setFontScale(parseFloat(target.dataset.fontScale), target.dataset.fontLabel);
        if (target.dataset.reloadAmount) executeReload(parseInt(target.dataset.reloadAmount, 10));
        if (target.dataset.moveShortcut) moveShortcut(parseInt(target.dataset.moveShortcut, 10), parseInt(target.dataset.direction, 10));
        if (target.dataset.shortcutName) {
            showToast(`Opened ${target.dataset.shortcutName}`);
            announce(`${target.dataset.shortcutName} shortcut`);
        }
        if (target.dataset.announcement && target.dataset.action !== 'open-view' && target.dataset.action !== 'open-modal' && target.dataset.action !== 'open-profile') {
            announce(target.dataset.announcement);
        }if (target.dataset.toggleClick) toggleShortcut(parseInt(target.dataset.toggleClick, 10));

    });

    document.addEventListener('change', event => {
        const target = event.target;
        if (target.id === 'seniorModeToggle') toggleSeniorMode(target.checked);
        if (target.id === 'screenReaderToggle') toggleScreenReader(target.checked);
        if (target.dataset.toggleShortcut) toggleShortcut(parseInt(target.dataset.toggleShortcut, 10));
    });

    document.getElementById('toggleBalanceButton').addEventListener('click', toggleBalance);
    document.getElementById('executeTransferButton').addEventListener('click', executeTransfer);
    document.getElementById('screenReaderOff').addEventListener('click', () => toggleScreenReader(false));
}


// Enable click-and-drag scrolling on desktop
const slider = document.getElementById('appContent');
let isDown = false;
let startY;
let scrollTop;

slider.addEventListener('mousedown', (e) => {
    isDown = true;
    startY = e.pageY - slider.offsetTop;
    scrollTop = slider.scrollTop;
});
slider.addEventListener('mouseleave', () => isDown = false);
slider.addEventListener('mouseup', () => isDown = false);
slider.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const y = e.pageY - slider.offsetTop;
    const walk = (y - startY) * 1.5; // Scroll speed
    slider.scrollTop = scrollTop - walk;
});


function setReceiveAmount() {
    const val = prompt("Enter amount to request (RM):", "15.00");
    const num = parseFloat(val);
    const badge = document.getElementById('receiveAmountBadge');
    const text = document.getElementById('receiveAmountText');
    
    if (!isNaN(num) && num > 0) {
        text.textContent = 'RM ' + num.toFixed(2);
        badge.classList.remove('hidden');
        showToast(`QR updated for RM ${num.toFixed(2)}`);
        announce(`QR code set to receive RM ${num.toFixed(2)}`);
    } else if (val !== null) {
        badge.classList.add('hidden');
    }
}

function renderCustomizeList() {
    const list = document.getElementById('customizeList');
    const badge = document.getElementById('shortcutCountBadge');
    if (!list) return;

    const pinned = shortcuts.map((item, idx) => ({ ...item, idx })).filter(s => s.enabled);
    const available = shortcuts.map((item, idx) => ({ ...item, idx })).filter(s => !s.enabled);

    if (badge) badge.textContent = `${pinned.length} active`;

    let html = `
        <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-muted mb-2 px-1">Pinned on Home</p>
            <div class="space-y-2">
    `;

    if (pinned.length === 0) {
        html += `<div class="surface-alt rounded-2xl p-4 text-center text-xs text-muted">No shortcuts pinned. Tap + below to add.</div>`;
    } else {
        html += pinned.map((item, pos) => `
            <div class="surface-alt rounded-2xl p-2.5 flex items-center justify-between transition">
                <div class="flex items-center gap-3 min-w-0">
                    <!-- Quick Remove (-) -->
                    <button data-toggle-click="${item.idx}" aria-label="Remove ${item.name}"
                            class="w-6 h-6 rounded-full bg-rose-500/15 text-rose-600 flex items-center justify-center shrink-0 hover:bg-rose-500/25 active:scale-90 transition">
                        <i data-lucide="minus" class="w-3.5 h-3.5"></i>
                    </button>
                    <div class="w-9 h-9 rounded-xl accent-badge flex items-center justify-center shrink-0">
                        <i data-lucide="${item.icon}" class="w-4 h-4"></i>
                    </div>
                    <span class="text-xs font-bold truncate">${item.name}</span>
                </div>

                <!-- Clean Reorder Pills -->
                <div class="flex items-center gap-1 shrink-0">
                    <button data-move-shortcut="${item.idx}" data-direction="-1" ${pos === 0 ? 'disabled' : ''}
                            aria-label="Move ${item.name} up"
                            class="w-7 h-7 rounded-xl surface-card flex items-center justify-center disabled:opacity-25 active:scale-90 transition">
                        <i data-lucide="chevron-up" class="w-3.5 h-3.5"></i>
                    </button>
                    <button data-move-shortcut="${item.idx}" data-direction="1" ${pos === pinned.length - 1 ? 'disabled' : ''}
                            aria-label="Move ${item.name} down"
                            class="w-7 h-7 rounded-xl surface-card flex items-center justify-center disabled:opacity-25 active:scale-90 transition">
                        <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    html += `</div></div>`;

    // Section 2: Unpinned / Available Shortcuts
    if (available.length > 0) {
        html += `
            <div>
                <p class="text-[11px] font-bold uppercase tracking-wider text-muted mb-2 px-1">More Services</p>
                <div class="grid grid-cols-2 gap-2">
                    ${available.map(item => `
                        <button data-toggle-click="${item.idx}" aria-label="Add ${item.name}"
                                class="surface-alt rounded-2xl p-2.5 flex items-center gap-2.5 text-left hover:opacity-90 active:scale-95 transition">
                            <div class="w-7 h-7 rounded-xl btn-primary flex items-center justify-center shrink-0">
                                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                            </div>
                            <span class="text-xs font-bold truncate">${item.name}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    list.innerHTML = html;
    lucide.createIcons();
}


