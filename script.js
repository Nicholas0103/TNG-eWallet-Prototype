// Application State
let balance = 482.5;
let balanceHidden = false;
let screenReaderEnabled = false;
let currentTheme = "light";

let currentSlide = 0;
const totalSlides = 8;
let adCarouselTimer = null;

// Customizable Shortcuts Data
let shortcuts = [
  { id: "bills", name: "Bills", icon: "file-text", enabled: true },
  { id: "toll", name: "Toll & RFID", icon: "car", enabled: true },
  { id: "transport", name: "Transport", icon: "train-front", enabled: true },
  { id: "fuel", name: "Budi95 Fuel", icon: "fuel", enabled: true },
  { id: "card", name: "TnG Card", icon: "credit-card", enabled: true },
  { id: "nearme", name: "Near Me", icon: "map-pin", enabled: true },
  { id: "gofinance", name: "GOfinance", icon: "trending-up", enabled: false },
  { id: "parking", name: "Parking", icon: "circle-parking", enabled: false },
];

// Initialize UI on Window Load
window.onload = function () {
  renderCustomizeList();
  renderRoutineGroups();
  updateThemeButtons();
  lucide.createIcons();
  bindStaticInteractions();
  switchAnalyticsChart();
  startAdCarousel();
  enableAdSwipe();
};

// Navigation Logic
function navigateTo(viewId) {
  document
    .querySelectorAll(".view-section")
    .forEach((el) => el.classList.add("hidden"));
  document.getElementById("view-" + viewId).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.remove("nav-active");
    btn.classList.add("nav-inactive");
  });
  const activeBtn = document.getElementById("nav-" + viewId);
  if (activeBtn) {
    activeBtn.classList.remove("nav-inactive");
    activeBtn.classList.add("nav-active");
  }
  document.getElementById("appContent").scrollTop = 0;
}

// Modal Helpers
function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
  lucide.createIcons();
}
function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

// Balance Visibility Toggle
function toggleBalance() {
  balanceHidden = !balanceHidden;
  const display = document.getElementById("balanceDisplay");
  const eyeIcon = document.getElementById("eyeIcon");
  if (balanceHidden) {
    display.textContent = "RM ****";
    eyeIcon.setAttribute("data-lucide", "eye-off");
    announce("Balance hidden");
  } else {
    display.textContent = "RM " + balance.toFixed(2);
    eyeIcon.setAttribute("data-lucide", "eye");
    announce("Available balance RM " + balance.toFixed(2));
  }
  lucide.createIcons();
}

// Transfer & Reload Simulations
function executeTransfer() {
  const amt =
    parseFloat(document.getElementById("transferAmountInput").value) || 0;
  if (amt > 0 && amt <= balance) {
    balance -= amt;
    if (!balanceHidden) {
      document.getElementById("balanceDisplay").textContent =
        "RM " + balance.toFixed(2);
    }
    closeModal("modal-transfer");
    showToast(`Transferred RM ${amt.toFixed(2)} to Sarah Tan`);
    announce(`Transferred RM ${amt.toFixed(2)} successfully`);
  } else {
    showToast("Please enter a valid amount");
  }
}

function executeReload(amount) {
  balance += amount;
  if (!balanceHidden) {
    document.getElementById("balanceDisplay").textContent =
      "RM " + balance.toFixed(2);
  }
  closeModal("modal-reload");
  showToast(`Added RM ${amount.toFixed(2)} to eWallet`);
  announce(`Added RM ${amount.toFixed(2)} to your balance`);
}

// Render Home Screen Shortcuts
function renderHomeShortcuts() {
  const grid = document.getElementById("homeShortcutsGrid");
  const activeItems = shortcuts.filter((s) => s.enabled);

  if (activeItems.length === 0) {
    grid.innerHTML = `<p class="col-span-3 text-center text-xs py-4 text-muted">No shortcuts pinned. Tap Customize to add.</p>`;
    return;
  }

  grid.innerHTML = activeItems
    .map(
      (item) => `
        <button data-shortcut-name="${item.name}"
                aria-label="${item.name}"
                class="surface-alt rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition">
            <div class="w-8 h-8 rounded-xl accent-badge flex items-center justify-center">
                <i data-lucide="${item.icon}" class="w-4 h-4"></i>
            </div>
            <span class="text-xs font-semibold truncate w-full text-center">${item.name}</span>
        </button>
    `,
    )
    .join("");
  lucide.createIcons();
}

// Render Customize Shortcuts Modal List
function renderCustomizeList() {
  const list = document.getElementById("customizeList");
  list.innerHTML = shortcuts
    .map(
      (item, idx) => `
        <div class="surface-alt rounded-2xl p-3 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-xl accent-badge flex items-center justify-center">
                    <i data-lucide="${item.icon}" class="w-4 h-4"></i>
                </div>
                <span class="text-xs font-bold">${item.name}</span>
            </div>
            <div class="flex items-center gap-1.5">
                <button data-move-shortcut="${idx}" data-direction="-1" ${idx === 0 ? "disabled" : ""} class="p-1.5 rounded-lg surface-card disabled:opacity-30" aria-label="Move ${item.name} up">
                    <i data-lucide="chevron-up" class="w-3.5 h-3.5"></i>
                </button>
                <button data-move-shortcut="${idx}" data-direction="1" ${idx === shortcuts.length - 1 ? "disabled" : ""} class="p-1.5 rounded-lg surface-card disabled:opacity-30" aria-label="Move ${item.name} down">
                    <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
                </button>
                <input type="checkbox" ${item.enabled ? "checked" : ""} data-toggle-shortcut="${idx}" class="w-4 h-4 ml-1 accent-blue-600 cursor-pointer">
            </div>
        </div>
    `,
    )
    .join("");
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
  document.querySelectorAll(".tx-filter-btn").forEach((btn) => {
    btn.classList.remove("btn-primary");
    btn.classList.add("surface-card");
  });
  btnEl.classList.remove("surface-card");
  btnEl.classList.add("btn-primary");

  document.querySelectorAll(".tx-item").forEach((item) => {
    if (category === "all" || item.dataset.cat === category) {
      item.classList.remove("hidden");
    } else {
      item.classList.add("hidden");
    }
  });
}

// Claim Voucher Feedback
function claimVoucher(btn, title) {
  btn.textContent = "Claimed ✓";
  btn.disabled = true;
  btn.classList.add("voucher-claimed");
  showToast(`Voucher saved: ${title}`);
  announce(`Claimed ${title}`);
}

// Accessibility Controls: Theme Switcher (Light, Dark, Monochrome Black & White)
function setTheme(theme) {
  currentTheme = theme;
  document.getElementById("phoneFrame").setAttribute("data-theme", theme);
  updateThemeButtons();
  const themeNames = {
    light: "Clean Blue Light Theme",
    dark: "Dark Mode Theme",
    monochrome: "High Contrast Black and White Theme",
  };
  announce(`Switched to ${themeNames[theme]}`);
}

function updateThemeButtons() {
  ["light", "dark", "monochrome"].forEach((t) => {
    const btn = document.getElementById("theme-btn-" + t);
    if (!btn) return;
    if (t === currentTheme) {
      btn.classList.remove("theme-selector-unselected");
      btn.classList.add("theme-selector-selected");
    } else {
      btn.classList.remove("theme-selector-selected");
      btn.classList.add("theme-selector-unselected");
    }
  });
}

// Accessibility Controls: Font Scaling
function setFontScale(scale, label) {
  document
    .getElementById("appContent")
    .style.setProperty("--font-scale", scale);
  document.documentElement.style.fontSize = 16 * scale + "px"; // <-- Add this line!
  const presentationPanel = document.getElementById("presentationPanel");
  if (presentationPanel) presentationPanel.style.zoom = String(1 / scale);
  document.getElementById("fontScaleLabel").textContent = label;
  updateFontButtons(scale);
  showToast(`Text size set to ${label}`);
  announce(`Text size set to ${label}`);
}

function updateFontButtons(activeScale) {
  [1, 1.12, 1.24].forEach((s) => {
    const btn = document.getElementById("font-btn-" + s);
    if (!btn) return;
    if (s === activeScale) {
      btn.classList.add("btn-primary");
    } else {
      btn.classList.remove("btn-primary");
    }
  });
}

// Accessibility Controls: Senior Simplified Layout
function toggleSeniorMode(enabled) {
  const frame = document.getElementById("phoneFrame");
  const badge = document.getElementById("seniorBadge");
  if (enabled) {
    frame.classList.add("senior-mode");
    badge.classList.remove("hidden");
    setFontScale(1.12, "112% (Senior)");
    showToast("Senior Simplified Layout Enabled");
    announce("Senior simplified layout enabled with larger buttons");
  } else {
    frame.classList.remove("senior-mode");
    badge.classList.add("hidden");
    setFontScale(1, "100% (Standard)");
    showToast("Standard Layout Restored");
    announce("Standard layout restored");
  }
}

// Accessibility Controls: Screen Reader Voice Simulation
function toggleScreenReader(enabled) {
  screenReaderEnabled = enabled;
  document.getElementById("screenReaderToggle").checked = enabled;
  const banner = document.getElementById("srBanner");
  if (enabled) {
    banner.classList.remove("hidden");
    announce(
      "Screen Reader Voice Assist enabled. Tap any button to hear its function.",
    );
  } else {
    banner.classList.add("hidden");
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }
}

function announce(text) {
  if (!screenReaderEnabled) return;
  document.getElementById("srText").textContent = 'Reading: "' + text + '"';
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  }
}

// Non-blocking Toast Message
let toastTimeout;
function showToast(msg) {
  const toast = document.getElementById("toastNotification");
  document.getElementById("toastMessage").textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2400);
}

function bindStaticInteractions() {
  document.addEventListener("click", (event) => {
    const target = event.target.closest("button, [data-announcement]");
    if (!target) return;

    if (target.dataset.themeAction) setTheme(target.dataset.themeAction);
    if (target.dataset.action === "open-profile") {
      navigateTo("profile");
      announce("Opened Accessibility and Display Settings");
    }
    if (target.dataset.action === "open-modal") {
      openModal(target.dataset.modal);
      if (target.dataset.announcement) announce(target.dataset.announcement);
    }
    if (target.dataset.action === "open-view") {
      navigateTo(target.dataset.view);
      if (target.dataset.announcement) announce(target.dataset.announcement);
    }
    if (target.dataset.closeModal) {
      closeModal(target.dataset.closeModal);
      if (target.dataset.toast) showToast(target.dataset.toast);
    }
    if (target.dataset.openModal) openModal(target.dataset.openModal);
    if (target.dataset.filterCategory)
      filterTransactions(target.dataset.filterCategory, target);
    if (target.dataset.voucher) claimVoucher(target, target.dataset.voucher);
    if (target.dataset.fontScale)
      setFontScale(
        parseFloat(target.dataset.fontScale),
        target.dataset.fontLabel,
      );
    if (target.dataset.reloadAmount)
      executeReload(parseInt(target.dataset.reloadAmount, 10));
    if (target.dataset.moveShortcut)
      moveShortcut(
        parseInt(target.dataset.moveShortcut, 10),
        parseInt(target.dataset.direction, 10),
      );
    if (target.dataset.shortcutName) {
      showToast(`Opened ${target.dataset.shortcutName}`);
      announce(`${target.dataset.shortcutName} shortcut`);
    }
    if (
      target.dataset.announcement &&
      target.dataset.action !== "open-view" &&
      target.dataset.action !== "open-modal" &&
      target.dataset.action !== "open-profile"
    ) {
      announce(target.dataset.announcement);
    }
    if (target.dataset.toggleClick)
      toggleShortcut(parseInt(target.dataset.toggleClick, 10));
  });

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (target.id === "seniorModeToggle") toggleSeniorMode(target.checked);
    if (target.id === "screenReaderToggle") toggleScreenReader(target.checked);
    if (target.dataset.toggleShortcut)
      toggleShortcut(parseInt(target.dataset.toggleShortcut, 10));
  });

  const toggleBalanceButton = document.getElementById("toggleBalanceButton");
  if (toggleBalanceButton)
    toggleBalanceButton.addEventListener("click", toggleBalance);

  const executeTransferButton = document.getElementById("executeTransferButton");
  if (executeTransferButton)
    executeTransferButton.addEventListener("click", executeTransfer);

  const screenReaderOffButton = document.getElementById("screenReaderOff");
  if (screenReaderOffButton)
    screenReaderOffButton.addEventListener("click", () =>
      toggleScreenReader(false),
    );
}

// Enable click-and-drag scrolling on desktop
const slider = document.getElementById("appContent");
let isDown = false;
let startY;
let scrollTop;

slider.addEventListener("mousedown", (e) => {
  isDown = true;
  startY = e.pageY - slider.offsetTop;
  scrollTop = slider.scrollTop;
});
slider.addEventListener("mouseleave", () => (isDown = false));
slider.addEventListener("mouseup", () => (isDown = false));
slider.addEventListener("mousedown", (e) => {
  if (e.target.closest("input, button, select, textarea")) return;
  isDown = true;
  startY = e.pageY;
  scrollTop = slider.scrollTop;
});

function setReceiveAmount() {
  const val = prompt("Enter amount to request (RM):", "15.00");
  const num = parseFloat(val);
  const badge = document.getElementById("receiveAmountBadge");
  const text = document.getElementById("receiveAmountText");

  if (!isNaN(num) && num > 0) {
    text.textContent = "RM " + num.toFixed(2);
    badge.classList.remove("hidden");
    showToast(`QR updated for RM ${num.toFixed(2)}`);
    announce(`QR code set to receive RM ${num.toFixed(2)}`);
  } else if (val !== null) {
    badge.classList.add("hidden");
  }
}

function renderCustomizeList() {
  const list = document.getElementById("customizeList");
  const badge = document.getElementById("shortcutCountBadge");
  if (!list) return;

  const pinned = shortcuts
    .map((item, idx) => ({ ...item, idx }))
    .filter((s) => s.enabled);
  const available = shortcuts
    .map((item, idx) => ({ ...item, idx }))
    .filter((s) => !s.enabled);

  if (badge) badge.textContent = `${pinned.length} active`;

  let html = `
        <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-muted mb-2 px-1">Pinned on Home</p>
            <div class="space-y-2">
    `;

  if (pinned.length === 0) {
    html += `<div class="surface-alt rounded-2xl p-4 text-center text-xs text-muted">No shortcuts pinned. Tap + below to add.</div>`;
  } else {
    html += pinned
      .map(
        (item, pos) => `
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
                    <button data-move-shortcut="${item.idx}" data-direction="-1" ${pos === 0 ? "disabled" : ""}
                            aria-label="Move ${item.name} up"
                            class="w-7 h-7 rounded-xl surface-card flex items-center justify-center disabled:opacity-25 active:scale-90 transition">
                        <i data-lucide="chevron-up" class="w-3.5 h-3.5"></i>
                    </button>
                    <button data-move-shortcut="${item.idx}" data-direction="1" ${pos === pinned.length - 1 ? "disabled" : ""}
                            aria-label="Move ${item.name} down"
                            class="w-7 h-7 rounded-xl surface-card flex items-center justify-center disabled:opacity-25 active:scale-90 transition">
                        <i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </div>
        `,
      )
      .join("");
  }

  html += `</div></div>`;

  // Section 2: Unpinned / Available Shortcuts
  if (available.length > 0) {
    html += `
            <div>
                <p class="text-[11px] font-bold uppercase tracking-wider text-muted mb-2 px-1">More Services</p>
                <div class="grid grid-cols-2 gap-2">
                    ${available
                      .map(
                        (item) => `
                        <button data-toggle-click="${item.idx}" aria-label="Add ${item.name}"
                                class="surface-alt rounded-2xl p-2.5 flex items-center gap-2.5 text-left hover:opacity-90 active:scale-95 transition">
                            <div class="w-7 h-7 rounded-xl btn-primary flex items-center justify-center shrink-0">
                                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                            </div>
                            <span class="text-xs font-bold truncate">${item.name}</span>
                        </button>
                    `,
                      )
                      .join("")}
                </div>
            </div>
        `;
  }

  list.innerHTML = html;
  lucide.createIcons();
}

// Master list of 16 essential Malaysian eWallet services
const allAvailableServices = [
  // Original 8
  { id: "bills", name: "Bills", icon: "file-text" },
  { id: "toll", name: "Toll", icon: "car" },
  { id: "transport", name: "Transport", icon: "train-front" },
  { id: "fuel", name: "Budi95 Fuel", icon: "fuel" },
  { id: "card", name: "TNG Card", icon: "credit-card" },
  { id: "nearme", name: "Near Me", icon: "map-pin" },
  { id: "gofinance", name: "GOfinance", icon: "trending-up" },
  { id: "parking", name: "Parking", icon: "circle-parking" },

  // 8 Newly Added Essentials
  { id: "rfid", name: "RFID", icon: "wifi" },
  { id: "roadtax", name: "Road Tax", icon: "shield-check" },
  { id: "carinsure", name: "CarInsure", icon: "car-front" },
  { id: "goplus", name: "GO+", icon: "piggy-bank" },
  { id: "asnb", name: "ASNB", icon: "landmark" },
  { id: "prepaid", name: "Prepaid", icon: "smartphone" },
  { id: "rewards", name: "A+ Rewards", icon: "gift" },
  { id: "food", name: "Food Deals", icon: "utensils" },
];

// Saved Routine Folders (Pre-populated with 2 realistic Malaysian routines)
let routineGroups = [
  {
    id: "r1",
    icon: "car",
    name: "Transportation",
    desc: "For vehicle use",
    expanded: false,
    items: ["toll", "rfid", "fuel", "parking", "card", "roadtax", "carinsure"],
  },
  {
    id: "r2",
    icon: "home",
    name: "Home & Savings",
    desc: "Monthly bills & top ups",
    expanded: false,
    items: ["bills", "prepaid", "goplus", "asnb", "food", "rewards"],
  },
];

const routineEmojis = ["🚗", "🏠", "🍔", "✈️", "🛍️", "⚡", "💳", "💼"];
let currentEmojiIdx = 0;
let editingRoutineId = null;
let draftSelectedIds = [];
let openMenuRoutineId = null;
let confirmDeleteId = null;

const routineIcons = [
  "car", // Commute / Driving
  "home", // Home & Bills
  "utensils", // Food & Dining
  "plane", // Travel & Flights
  "shopping-bag", // Shopping & Deals
  "piggy-bank", // Savings & GO+
  "zap", // Utilities & Prepaid
  "briefcase", // Work & Business
  "heart", // Health & Insurance
  "star", // Favorites
];

// Helper to safely render a Lucide icon inside the modal preview box
function setModalPreviewIcon(iconName) {
  const box = document.getElementById("routineIconDisplay");
  if (!box) return;
  box.innerHTML = `<i data-lucide="${iconName}" class="w-6 h-6"></i>`;
  lucide.createIcons();
}

// 1. Render the Collapsible Accordion Folders
function renderRoutineGroups() {
  const container = document.getElementById("routineGroupsContainer");
  if (!container) return;

  if (routineGroups.length === 0) {
    container.innerHTML = `<div class="surface-card rounded-2xl py-6 px-4 text-center text-xs text-muted leading-relaxed" style="color: var(--text-primary);">No custom shortcuts yet.<br>Tap <strong>"New Shortcut +"</strong> to create one!</div>`;
    return;
  }

  container.innerHTML = routineGroups
    .map((group) => {
      const isMenuOpen = openMenuRoutineId === group.id;
      const isConfirming = confirmDeleteId === group.id;

      const itemsHtml = group.items
        .map((id) => {
          const srv = allAvailableServices.find((s) => s.id === id);
          if (!srv) return "";
          return `
                <button onclick="showToast('Opened ${srv.name}'); announce('${srv.name}')"
                        class="flex flex-col items-center gap-1.5 shrink-0 w-16 active:scale-95 transition">
                    <div class="w-11 h-11 rounded-2xl btn-primary flex items-center justify-center shadow-xs">
                        <i data-lucide="${srv.icon}" class="w-5 h-5"></i>
                    </div>
                    <span class="text-[11px] font-semibold truncate w-full text-center">${srv.name}</span>
                </button>
            `;
        })
        .join("");

      return `
            <div id="routine-card-${group.id}" class="surface-card rounded-3xl p-3.5 transition-all relative" style="color: var(--text-primary);">
                <!-- Folder Header Row -->
                <div onclick="toggleRoutineExpand('${group.id}')" class="flex items-center justify-between cursor-pointer select-none">
                    <div class="flex items-center gap-3 min-w-0">
                        <div class="w-12 h-12 rounded-2xl btn-primary flex items-center justify-center shrink-0">
                            <i data-lucide="${group.icon || "folder"}" class="w-5 h-5"></i>
                        </div>
                        <div class="min-w-0">
                            <h4 class="font-extrabold text-sm truncate">${group.name}</h4>
                            <p class="text-xs text-muted truncate">${group.desc || "Tailored to your daily routine"}</p>
                        </div>
                    </div>

                    <!-- Right Controls: Three-Dots Menu + Smoothly Rotating Arrow -->
                    <div class="flex items-center gap-1 shrink-0 ml-2 relative">
                        <button type="button"
                                onclick="toggleRoutineMenu(event, '${group.id}')"
                                aria-label="Options for ${group.name}"
                                class="w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-muted transition">
                            <i data-lucide="more-vertical" class="w-4 h-4"></i>
                        </button>

                        <div id="routine-arrow-${group.id}"
                             class="w-7 h-7 flex items-center justify-center text-brand-primary transition-transform duration-300 ${group.expanded ? "-rotate-90" : "rotate-0"}">
                            <i data-lucide="chevron-left" class="w-5 h-5"></i>
                        </div>

                        <!-- Floating Dropdown Menu -->
                        ${
                          isMenuOpen
                            ? `
                            <div onclick="event.stopPropagation()"
                                 class="surface-card border border-theme rounded-2xl shadow-lg p-1.5 w-40 absolute right-7 top-9 z-30 space-y-1">
                                <button type="button"
                                        onclick="openMenuRoutineId = null; openShortcutModal('${group.id}')"
                                        class="w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center gap-2 hover:opacity-80 surface-alt transition">
                                    <i data-lucide="pencil" class="w-3.5 h-3.5 text-brand-primary"></i>
                                    <span>Edit Shortcut</span>
                                </button>

                                ${
                                  !isConfirming
                                    ? `
                                    <button type="button"
                                            onclick="requestDeleteRoutine(event, '${group.id}')"
                                            class="w-full px-3 py-2 rounded-xl text-left text-xs font-bold text-rose-500 flex items-center gap-2 hover:bg-rose-500/10 transition">
                                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                        <span>Delete</span>
                                    </button>
                                `
                                    : `
                                    <button type="button"
                                            onclick="deleteRoutineGroup('${group.id}')"
                                            class="w-full px-3 py-2 rounded-xl text-left text-xs font-extrabold bg-rose-500 text-white flex items-center gap-2 active:scale-95 transition">
                                        <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i>
                                        <span>Confirm Delete?</span>
                                    </button>
                                `
                                }
                            </div>
                        `
                            : ""
                        }
                    </div>
                </div>

                <!-- Always-Rendered Drawer for Smooth CSS Grid Animation -->
                <div id="routine-drawer-${group.id}" class="accordion-drawer ${group.expanded ? "is-open" : ""}">
                    <div class="accordion-inner">
                        <div class="surface-alt rounded-2xl py-2.5 px-2 overflow-x-auto no-scrollbar">
                            <div class="flex items-center gap-1.5">
                                ${itemsHtml || '<span class="text-xs text-muted py-2">No items added</span>'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    })
    .join("");

  lucide.createIcons();
}

function toggleRoutineMenu(event, id) {
  event.stopPropagation(); // Prevents the folder from opening/closing when tapping ⋮
  confirmDeleteId = null;
  openMenuRoutineId = openMenuRoutineId === id ? null : id;
  renderRoutineGroups();
}

function requestDeleteRoutine(event, id) {
  event.stopPropagation();
  confirmDeleteId = id;
  renderRoutineGroups();
}

function toggleRoutineExpand(id) {
  // Close any open three-dots menu first
  if (openMenuRoutineId) {
    openMenuRoutineId = null;
    confirmDeleteId = null;
    renderRoutineGroups();
  }

  const target = routineGroups.find((g) => g.id === id);
  if (!target) return;

  target.expanded = !target.expanded;

  // Animate height and chevron smoothly without rebuilding HTML
  const drawer = document.getElementById(`routine-drawer-${id}`);
  const arrow = document.getElementById(`routine-arrow-${id}`);
  if (drawer) drawer.classList.toggle("is-open", target.expanded);
  if (arrow) {
    arrow.classList.toggle("-rotate-90", target.expanded);
    arrow.classList.toggle("rotate-0", !target.expanded);
  }
}

function deleteRoutineGroup(id) {
  const target = routineGroups.find((g) => g.id === id);
  const deletedName = target ? target.name : "Shortcut";

  openMenuRoutineId = null;
  confirmDeleteId = null;
  routineGroups = routineGroups.filter((g) => g.id !== id);
  renderRoutineGroups();

  showToast(`"${deletedName}" is deleted`);
  announce(`${deletedName} is deleted`);
}

// 2. Creator / Editor Modal Logic
function openShortcutModal(editId = null) {
  editingRoutineId = editId;
  const titleEl = document.getElementById("routineModalTitle");
  const btnEl = document.getElementById("saveRoutineBtn");
  const nameInput = document.getElementById("routineNameInput");
  const descInput = document.getElementById("routineDescInput");

  if (editId) {
    const existing = routineGroups.find((g) => g.id === editId);
    titleEl.textContent = "Edit Shortcut";
    btnEl.textContent = "Save Changes";
    nameInput.value = existing.name;
    descInput.value = existing.desc;
    currentIconIdx = Math.max(0, routineIcons.indexOf(existing.icon));
    setModalPreviewIcon(routineIcons[currentIconIdx]);
    draftSelectedIds = [...existing.items];
  } else {
    titleEl.textContent = "New Shortcut";
    btnEl.textContent = "Create Shortcut";
    nameInput.value = "";
    descInput.value = "";
    currentIconIdx = 0;
    setModalPreviewIcon(routineIcons[0]);
    draftSelectedIds = [];
  }

  renderRoutineBuilder();
  openModal("modal-routine");
}

function cycleRoutineIcon() {
  currentIconIdx = (currentIconIdx + 1) % routineIcons.length;
  setModalPreviewIcon(routineIcons[currentIconIdx]);
}

function saveRoutineGroup() {
  const name =
    document.getElementById("routineNameInput").value.trim() ||
    `Shortcut ${routineGroups.length + 1}`;
  const desc = document.getElementById("routineDescInput").value.trim() || " ";
  const icon = routineIcons[currentIconIdx];

  if (editingRoutineId) {
    const idx = routineGroups.findIndex((g) => g.id === editingRoutineId);
    if (idx !== -1) {
      routineGroups[idx] = {
        ...routineGroups[idx],
        name,
        desc,
        icon,
        items: [...draftSelectedIds],
      };
    }
    showToast(`Updated "${name}"`);
  } else {
    routineGroups.push({
      id: "r" + Date.now(),
      icon,
      name,
      desc,
      expanded: true,
      items: [...draftSelectedIds],
    });
    showToast(`Created "${name}"`);
  }

  renderRoutineGroups();
  closeModal("modal-routine");
}

function cycleRoutineEmoji() {
  currentEmojiIdx = (currentEmojiIdx + 1) % routineEmojis.length;
  document.getElementById("routineEmojiDisplay").textContent =
    routineEmojis[currentEmojiIdx];
}

function toggleDraftService(serviceId) {
  if (draftSelectedIds.includes(serviceId)) {
    draftSelectedIds = draftSelectedIds.filter((id) => id !== serviceId);
  } else {
    draftSelectedIds.push(serviceId);
  }
  renderRoutineBuilder();
}

function renderRoutineBuilder() {
  const tray = document.getElementById("selectedServicesTray");
  const grid = document.getElementById("availableServicesGrid");

  // Render Selected Tray with Red Minus (-) Badges
  if (draftSelectedIds.length === 0) {
    tray.innerHTML = `<p class="col-span-4 text-center text-xs text-slate-400 py-3">Tap services below to add them here</p>`;
  } else {
    tray.innerHTML = draftSelectedIds
      .map((id) => {
        const srv = allAvailableServices.find((s) => s.id === id);
        return `
                <button type="button" onclick="toggleDraftService('${srv.id}')"
                        class="relative flex flex-col items-center gap-1 pt-1 active:scale-95 transition">
                    <span class="absolute top-0 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center shadow-xs">
                        <i data-lucide="minus" class="w-2.5 h-2.5 stroke-[3]"></i>
                    </span>
                    <div class="w-11 h-11 rounded-2xl btn-primary flex items-center justify-center">
                        <i data-lucide="${srv.icon}" class="w-5 h-5"></i>
                    </div>
                    <span class="text-[10px] font-semibold truncate w-full text-center">${srv.name}</span>
                </button>
            `;
      })
      .join("");
  }

  // Render Bottom Shortcut List Picker
  grid.innerHTML = allAvailableServices
    .map((srv) => {
      const isSelected = draftSelectedIds.includes(srv.id);
      return `
            <button type="button" onclick="toggleDraftService('${srv.id}')"
                    class="flex flex-col items-center gap-1 transition active:scale-95 ${isSelected ? "opacity-40" : ""}">
                <div class="w-11 h-11 rounded-2xl btn-primary flex items-center justify-center">
                    <i data-lucide="${srv.icon}" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold truncate w-full text-center">${srv.name}</span>
            </button>
        `;
    })
    .join("");

  lucide.createIcons();
}

function openQrHub(initialTab = "scan") {
  navigateTo("qrhub");
  switchQrTab(initialTab);
}

function switchQrTab(tab) {
  const tabs = ["scan", "pay", "receive"];
  const titles = {
    scan: "Scan QR",
    pay: "Pay with QR",
    receive: "Receive DuitNow QR",
  };
  const index = tabs.indexOf(tab);
  if (index === -1) return;

  // 1. Glide the white slider pill (0%, 100%, or 200% of its width)
  const pill = document.getElementById("qrSliderPill");
  if (pill) {
    pill.style.transform = `translateX(${index * 100}%)`;
  }

  // 2. Update header title & active tab text color
  const titleEl = document.getElementById("qrHubTitle");
  if (titleEl) titleEl.textContent = titles[tab];

  tabs.forEach((t) => {
    const btn = document.getElementById("qrTab-" + t);
    const panel = document.getElementById("qrPanel-" + t);
    const isActive = t === tab;

    if (btn) {
      btn.classList.toggle("text-slate-900", isActive);
      btn.classList.toggle("text-white/85", !isActive);
    }
    if (panel) {
      panel.classList.toggle("hidden", !isActive);
    }
  });

  announce(titles[tab]);
}

function switchAnalyticsChart(mode) {
  const isTrend = mode === "trend";
  document
    .getElementById("analyticsPanel-trend")
    .classList.toggle("hidden", !isTrend);
  document
    .getElementById("analyticsPanel-donut")
    .classList.toggle("hidden", isTrend);

  const trendBtn = document.getElementById("chartTab-trend");
  const donutBtn = document.getElementById("chartTab-donut");

  trendBtn.className = isTrend
    ? "px-3 py-1 rounded-full btn-primary transition border-0"
    : "px-3 py-1 rounded-full text-muted transition border-0";
  donutBtn.className = !isTrend
    ? "px-3 py-1 rounded-full btn-primary transition border-0"
    : "px-3 py-1 rounded-full text-muted transition border-0";

  if (isTrend) {
    renderTrendChart();
  } else {
    renderSpendingChart();
  }
  announce(
    isTrend ? "Showing monthly spending trend" : "Showing spending by category",
  );
}

// Spending Category Data
const spendingData = [
  { label: "Food & Dining", amount: 272.5, color: "var(--chart-1)" },
  { label: "Toll & Fuel", amount: 181.7, color: "var(--chart-2)" },
  { label: "Bills & Telco", amount: 129.8, color: "var(--chart-3)" },
  { label: "Transport", amount: 64.9, color: "var(--chart-4)" },
];

function renderSpendingChart() {
  const ring = document.getElementById("spendingDonutRing");
  const legend = document.getElementById("spendingLegend");
  const totalEl = document.getElementById("chartTotalAmount");
  if (!ring || !legend) return;

  const total = spendingData.reduce((sum, item) => sum + item.amount, 0);
  if (totalEl) totalEl.textContent = "RM " + total.toFixed(2);

  let cumulativePercent = 0;
  const gradientStops = [];
  legend.innerHTML = "";

  spendingData.forEach((item, idx) => {
    const pct = (item.amount / total) * 100;
    const start = cumulativePercent.toFixed(1);
    cumulativePercent += pct;
    const end = cumulativePercent.toFixed(1);

    // Add slice to CSS conic-gradient
    gradientStops.push(`${item.color} ${start}% ${end}%`);

    // Create Legend Row
    legend.innerHTML += `
            <button type="button" onclick="highlightCategory(spendingData[${idx}], ${pct.toFixed(1)})"
                    class="w-full flex items-center justify-between text-left text-xs hover:opacity-80 transition">
                <div class="flex items-center gap-2 min-w-0">
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${item.color}"></span>
                    <span class="font-semibold truncate">${item.label}</span>
                </div>
                <span class="font-bold ml-2">RM ${item.amount.toFixed(0)}</span>
            </button>
        `;
  });

  // Apply colored donut ring
  ring.style.background = `conic-gradient(${gradientStops.join(", ")})`;

  // Default center readout to top category
  if (spendingData.length > 0) {
    const topPct = Math.round((spendingData[0].amount / total) * 100);
    document.getElementById("donutCenterLabel").textContent =
      spendingData[0].label.split(" ")[0];
    document.getElementById("donutCenterValue").textContent = topPct + "%";
  }
}

function highlightCategory(item, pct) {
  document.getElementById("donutCenterLabel").textContent =
    item.label.split(" ")[0];
  document.getElementById("donutCenterValue").textContent =
    Math.round(pct) + "%";
  announce(
    `${item.label}: RM ${item.amount.toFixed(2)}, ${Math.round(pct)} percent`,
  );
}

// Close any modal when tapping the dark gray backdrop outside the sheet
document.querySelectorAll('[id^="modal-"]').forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal(modal.id);
    }
  });
});
function selectTransferContact(name, phone) {
  document.getElementById("transferRecipientInput").value = phone;
  document.getElementById("selectedContactBadge").textContent = name;
  announce(`Selected recipient ${name}`);
}

function submitTransferPage() {
  const recipient =
    document.getElementById("selectedContactBadge").textContent ||
    document.getElementById("transferRecipientInput").value;
  const amount = parseFloat(
    document.getElementById("transferPageAmountInput").value,
  );

  if (isNaN(amount) || amount <= 0) {
    showToast("Please enter a valid amount");
    return;
  }

  // Deduct from main balance if balance variable exists
  if (typeof currentBalance !== "undefined") {
    if (amount > currentBalance) {
      showToast("Insufficient eWallet balance");
      return;
    }
    currentBalance -= amount;
    const balEl = document.getElementById("balanceDisplay");
    if (balEl) balEl.textContent = "RM " + currentBalance.toFixed(2);
  }

  showToast(`Transferred RM ${amount.toFixed(2)} to ${recipient}`);
  announce(`Transferred RM ${amount.toFixed(2)} to ${recipient}`);
  navigateTo("home");
}
function selectPaySource(cardEl, sourceName) {
  document.querySelectorAll(".pay-source-card").forEach((card) => {
    card.classList.remove("ring-2", "ring-offset-2", "ring-blue-500");
    const badge = card.querySelector(".source-check");
    if (badge) badge.classList.add("hidden");
  });

  cardEl.classList.add("ring-2", "ring-offset-2", "ring-blue-500");
  const activeBadge = cardEl.querySelector(".source-check");
  if (activeBadge) activeBadge.classList.remove("hidden");

  const label = document.getElementById("selectedSourceLabel");
  if (label) label.textContent = sourceName;
  announce(`Paying from ${sourceName}`);
}

function selectTransferContact(name, phone) {
  // Get 2-letter initials (e.g., "Aisyah Rahman" -> "AR")
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  document.getElementById("recipientAvatarBadge").textContent = initials;
  document.getElementById("selectedContactBadge").textContent = name;
  document.getElementById("selectedContactPhoneText").textContent =
    `${phone} • DuitNow ID`;
  document.getElementById("transferRecipientInput").value = phone;

  // Ensure Verified Card is shown
  document.getElementById("verifiedRecipientCard").classList.remove("hidden");
  document.getElementById("manualRecipientBox").classList.add("hidden");
  document.getElementById("toggleManualRecipientBtn").textContent =
    "Enter manually";

  announce(`Selected recipient ${name}, ${phone}`);
}

function toggleManualRecipient() {
  const card = document.getElementById("verifiedRecipientCard");
  const manualBox = document.getElementById("manualRecipientBox");
  const btn = document.getElementById("toggleManualRecipientBtn");
  const isManualHidden = manualBox.classList.contains("hidden");

  card.classList.toggle("hidden", isManualHidden);
  manualBox.classList.toggle("hidden", !isManualHidden);
  btn.textContent = isManualHidden ? "Use selected contact" : "Enter manually";

  if (isManualHidden) {
    const input = document.getElementById("transferRecipientInput");
    input.value = "";
    input.focus();
    document.getElementById("selectedContactBadge").textContent =
      input.value || "Custom Recipient";
  }
}

function onManualPhoneType() {
  const val = document.getElementById("transferRecipientInput").value.trim();
  document.getElementById("selectedContactBadge").textContent =
    val || "Custom Recipient";
}

// 6-Month Spending Data (Jun - Nov)
const monthlyTrendData = [
  { month: "Jun", amount: 215.0, change: "+4% vs May" },
  { month: "Jul", amount: 635.4, change: "+196% vs Jun" },
  { month: "Aug", amount: 338.2, change: "-47% vs Jul" },
  { month: "Sep", amount: 412.8, change: "+22% vs Aug" },
  { month: "Oct", amount: 337.4, change: "-18% vs Sep" },
  { month: "Nov", amount: 648.9, change: "+92% vs Oct" },
];

let activeTrendIndex = 5; // Default to Nov (last item)

function renderTrendChart(selectedIndex = activeTrendIndex) {
  activeTrendIndex = selectedIndex;
  const svg = document.getElementById("trendSplineSvg");
  const labelsEl = document.getElementById("trendMonthLabels");
  const tooltip = document.getElementById("trendFloatingTooltip");
  const totalEl = document.getElementById("chartTotalAmount");
  const badgeEl = document.getElementById("trendChangeBadge");
  const monthLabelEl = document.getElementById("trendSelectedMonthLabel");
  if (!svg || !labelsEl) return;

  const maxVal = Math.max(...monthlyTrendData.map((d) => d.amount)) * 1.15;
  const minVal = Math.min(...monthlyTrendData.map((d) => d.amount)) * 0.75;

  // Calculate (x, y) coordinates across 300x95 viewBox
  const points = monthlyTrendData.map((d, i) => {
    const x = 20 + i * (260 / (monthlyTrendData.length - 1));
    const norm = (d.amount - minVal) / (maxVal - minVal);
    const y = 76 - norm * 58; // Keeps curve nicely between y=18 and y=76
    return { x, y, ...d, index: i };
  });

  // Build smooth cubic bezier curve path
  let linePath = `M ${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    linePath += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x},${p2.y}`;
  }
  const areaPath = `${linePath} L ${points[points.length - 1].x},82 L ${points[0].x},82 Z`;

  // Render SVG Grid, Area, Line & Clickable Dots
  svg.innerHTML = `
        <defs>
            <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--brand-primary)" stop-opacity="0.28" />
                <stop offset="100%" stop-color="var(--brand-primary)" stop-opacity="0.0" />
            </linearGradient>
        </defs>

        <line x1="15" y1="20" x2="285" y2="20" stroke="var(--border-color)" stroke-dasharray="3 3" stroke-width="1" />
        <line x1="15" y1="50" x2="285" y2="50" stroke="var(--border-color)" stroke-dasharray="3 3" stroke-width="1" />
        <line x1="15" y1="82" x2="285" y2="82" stroke="var(--border-color)" stroke-width="1" />

        <path d="${areaPath}" fill="url(#spendGradient)" />
        <path d="${linePath}" fill="none" stroke="var(--brand-primary)" stroke-width="3" stroke-linecap="round" />

        ${points
          .map((pt) => {
            const isActive = pt.index === selectedIndex;
            return `
                <g class="cursor-pointer" onclick="renderTrendChart(${pt.index})">
                    <!-- Invisible larger tap target (r=14) so fingers can tap easily -->
                    <circle cx="${pt.x}" cy="${pt.y}" r="14" fill="transparent" />
                    ${isActive ? `<circle cx="${pt.x}" cy="${pt.y}" r="8" fill="var(--brand-primary)" opacity="0.22" />` : ""}
                    <circle cx="${pt.x}" cy="${pt.y}"
                            r="${isActive ? "5" : "3.5"}"
                            fill="${isActive ? "var(--brand-primary)" : "var(--bg-surface)"}"
                            stroke="var(--brand-primary)"
                            stroke-width="2.2" />
                </g>
            `;
          })
          .join("")}
    `;

  // Render clickable 6-month labels below
  labelsEl.innerHTML = points
    .map((pt) => {
      const isActive = pt.index === selectedIndex;
      return `
            <button type="button" onclick="renderTrendChart(${pt.index})"
                    class="py-0.5 transition ${isActive ? "font-extrabold text-brand-primary" : "hover:opacity-80"}">
                ${pt.month}
            </button>
        `;
    })
    .join("");

  // Move floating tooltip right above the active dot & update top readouts
  const activePt = points[selectedIndex];
  if (tooltip && activePt) {
    const leftPct = (activePt.x / 300) * 100;
    tooltip.style.left = `${leftPct}%`;
    tooltip.textContent = `RM ${activePt.amount.toFixed(2)}`;
  }
  if (totalEl && activePt)
    totalEl.textContent = `RM ${activePt.amount.toFixed(2)}`;
  if (badgeEl && activePt) badgeEl.textContent = activePt.change;
  if (monthLabelEl && activePt)
    monthLabelEl.textContent = `${activePt.month} 2026`;

  announce(
    `${activePt.month} spending: RM ${activePt.amount.toFixed(2)}, ${activePt.change}`,
  );
}

function goToSlide(index) {
  currentSlide = (index + totalSlides) % totalSlides;
  const track = document.getElementById("adCarouselTrack");
  if (track) {
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
  }

  document.querySelectorAll(".ad-dot").forEach((dot, i) => {
    if (i === currentSlide) {
      dot.classList.remove("w-1.5", "bg-slate-300");
      dot.classList.add("w-4", "bg-blue-600");
    } else {
      dot.classList.remove("w-4", "bg-blue-600");
      dot.classList.add("w-1.5", "bg-slate-300");
    }
  });
}

function startAdCarousel() {
  if (adCarouselTimer) clearInterval(adCarouselTimer);
  adCarouselTimer = setInterval(() => {
    goToSlide(currentSlide + 1);
  }, 3500);
}

function enableAdSwipe() {
  const track = document.getElementById("adCarouselTrack");
  if (!track) return;

  let startX = 0;
  let isDragging = false;

  const onStart = (x) => {
    startX = x;
    isDragging = true;
    clearInterval(adCarouselTimer); // Pause auto-slide while swiping
  };

  const onEnd = (endX) => {
    if (!isDragging) return;
    isDragging = false;
    const diff = endX - startX;
    if (diff < -40) goToSlide(currentSlide + 1); // Swiped left -> Next ad
    if (diff > 40) goToSlide(currentSlide - 1); // Swiped right -> Prev ad
    startAdCarousel(); // Resume auto-slide
  };

  // Mouse drag support
  track.addEventListener("mousedown", (e) => onStart(e.pageX));
  window.addEventListener("mouseup", (e) => onEnd(e.pageX));

  // Touch swipe support
  track.addEventListener("touchstart", (e) => onStart(e.touches[0].clientX), {
    passive: true,
  });
  track.addEventListener("touchend", (e) => onEnd(e.changedTouches[0].clientX));
}

// Bottom Navigation Switching
function switchTab(tabName) {
  document
    .querySelectorAll(".view-panel")
    .forEach((panel) => panel.classList.add("hidden"));
  document.getElementById("tab-" + tabName).classList.remove("hidden");

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.remove("text-blue-600");
    btn.classList.add("text-slate-500");
  });
  const activeNav = document.getElementById("nav-" + tabName);
  if (activeNav) {
    activeNav.classList.remove("text-slate-500");
    activeNav.classList.add("text-blue-600");
  }
  document.getElementById("appScroll").scrollTop = 0;
}

let goRewardsPoints = 1450;
let dailyClaimed = false;

function claimDailyPoints() {
  if (dailyClaimed) {
    showToast("Already checked in today! Come back tomorrow.");
    return;
  }
  dailyClaimed = true;
  goRewardsPoints += 25;

  const ptsEl = document.getElementById("goRewardsPointsText");
  if (ptsEl) ptsEl.textContent = goRewardsPoints.toLocaleString() + " pts";

  const btn = document.getElementById("dailyCheckInBtn");
  if (btn) {
    btn.textContent = "Checked In ✓";
    btn.classList.remove("btn-primary");
    btn.classList.add("surface-alt", "text-muted");
  }

  const todayPill = document.getElementById("todayStreakPill");
  if (todayPill) {
    todayPill.innerHTML = `<span class="text-[9px] font-extrabold">Thu</span><i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-green"></i>`;
    lucide.createIcons();
  }

  showToast("+25 GOrewards pts added!");
  announce(
    "Checked in! 25 GOrewards points added. Total is now " +
      goRewardsPoints +
      " points.",
  );
}

const activityDatasets = {
  expenses: {
    title: "November Expenses",
    items: [
      { label: "Food & Dining", amount: 202.5, color: "var(--chart-1)" },
      { label: "Toll & Fuel", amount: 135.0, color: "var(--chart-2)" },
      { label: "Bills & Telco", amount: 96.5, color: "var(--chart-3)" },
      { label: "Transport", amount: 48.5, color: "var(--chart-4)" },
    ],
    trend: [
      { month: "Jun", amount: 215.0, change: "+4% vs May" },
      { month: "Jul", amount: 635.4, change: "+196% vs Jun" },
      { month: "Aug", amount: 338.2, change: "-47% vs Jul" },
      { month: "Sep", amount: 412.8, change: "+22% vs Aug" },
      { month: "Oct", amount: 337.4, change: "-18% vs Sep" },
      { month: "Nov", amount: 482.5, change: "+43% vs Oct" },
    ],
  },
  income: {
    title: "November Income",
    items: [
      { label: "Bank Reloads", amount: 800.0, color: "var(--chart-1)" },
      { label: "DuitNow Received", amount: 350.0, color: "var(--chart-2)" },
      { label: "GO+ Daily Return", amount: 65.0, color: "var(--chart-3)" },
      { label: "Cashback & Promo", amount: 35.0, color: "var(--chart-4)" },
    ],
    trend: [
      { month: "Jun", amount: 900.0, change: "+10% vs May" },
      { month: "Jul", amount: 1100.0, change: "+22% vs Jun" },
      { month: "Aug", amount: 950.0, change: "-14% vs Jul" },
      { month: "Sep", amount: 1050.0, change: "+11% vs Aug" },
      { month: "Oct", amount: 1150.0, change: "+10% vs Sep" },
      { month: "Nov", amount: 1250.0, change: "+9% vs Oct" },
    ],
  },
};

let activeActivityTab = null; // Starts null so chart drawer is closed by default!

function toggleActivityChart(type) {
  const drawer = document.getElementById("activityChartDrawer");
  const expBtn = document.getElementById("actTab-expenses");
  const incBtn = document.getElementById("actTab-income");
  const expChev = document.getElementById("chev-expenses");
  const incChev = document.getElementById("chev-income");

  // Clicking the already-open tab closes the drawer cleanly
  if (activeActivityTab === type) {
    activeActivityTab = null;
    drawer.classList.add("hidden");
    expBtn.classList.remove("act-tab-active");
    incBtn.classList.remove("act-tab-active");
    expChev.classList.remove("rotate-180");
    incChev.classList.remove("rotate-180");
    return;
  }

  activeActivityTab = type;
  drawer.classList.remove("hidden");

  // Highlight active pill & rotate chevron
  expBtn.classList.toggle("act-tab-active", type === "expenses");
  incBtn.classList.toggle("act-tab-active", type === "income");

  expChev.classList.toggle("rotate-180", type === "expenses");
  incChev.classList.toggle("rotate-180", type === "income");

  // Load dataset into Donut & Trend charts
  const dataset = activityDatasets[type];
  document.getElementById("activityChartTitle").textContent = dataset.title;

  spendingData.length = 0;
  spendingData.push(...dataset.items);

  monthlyTrendData.length = 0;
  monthlyTrendData.push(...dataset.trend);

  // Render whichever sub-tab (Categories or Trend) is currently active
  const isTrendVisible = !document
    .getElementById("analyticsPanel-trend")
    .classList.contains("hidden");
  if (isTrendVisible) {
    renderTrendChart(5);
  } else {
    renderSpendingChart();
  }
}

const fontSteps = [
  { scale: 1.0, label: "100% • Default" },
  { scale: 1.1, label: "110% • Medium" },
  { scale: 1.2, label: "120% • Large" },
  { scale: 1.3, label: "130% • Extra Large" },
];

function handleFontSlider(stepIndex) {
  const step = fontSteps[parseInt(stepIndex, 10)] || fontSteps[0];
  document
    .getElementById("appContent")
    .style.setProperty("--font-scale", step.scale);
  document.documentElement.style.fontSize = 16 * step.scale + "px";

  const labelEl = document.getElementById("fontScaleLabel");
  if (labelEl) labelEl.textContent = step.label;

  announce(`Text size set to ${step.label}`);
}

function setFontStep(stepIndex) {
  const slider = document.getElementById("fontScaleSlider");
  if (slider) slider.value = stepIndex;
  handleFontSlider(stepIndex);
}

function resetAccessibilitySettings() {
  // 1. Reset Theme using your existing setTheme() function so buttons update too!
  if (typeof setTheme === "function") {
    setTheme("light");
  } else {
    document.getElementById("phoneFrame")?.setAttribute("data-theme", "light");
    if (typeof updateThemeButtons === "function") updateThemeButtons();
  }

  // 2. Reset Font Size Slider to Step 0 (100%)
  setFontStep(0);

  // 3. Turn off Senior Layout cleanly
  const seniorToggle = document.getElementById("seniorModeToggle");
  if (seniorToggle && seniorToggle.checked) {
    seniorToggle.checked = false;
    if (typeof toggleSeniorMode === "function") {
      toggleSeniorMode(false);
    } else {
      seniorToggle.dispatchEvent(new Event("change"));
    }
  }

  // 4. Turn off Screen Reader & hide the yellow banner completely
  const srToggle = document.getElementById("screenReaderToggle");
  if (srToggle) srToggle.checked = false;
  if (typeof toggleScreenReader === "function") {
    toggleScreenReader(false);
  }
  const srBanner = document.getElementById("srBanner");
  if (srBanner) srBanner.classList.add("hidden");
  if (window.speechSynthesis) window.speechSynthesis.cancel();

  showToast("Accessibility settings reset to default");
}

// Updates the badge text smoothly while dragging without shifting the slider track
function previewFontSlider(stepIndex) {
  const step = fontSteps[parseInt(stepIndex, 10)] || fontSteps[0];
  const labelEl = document.getElementById("fontScaleLabel");
  if (labelEl) labelEl.textContent = step.label;
}

function appendAiBubble(text, isUser = false) {
    const box = document.getElementById('aiChatMessages');
    if (!box) return;

    const bubble = document.createElement('div');
    bubble.className = isUser
        ? 'btn-primary rounded-2xl rounded-tr-sm p-3 text-xs font-bold leading-relaxed max-w-[82%] ml-auto'
        : 'surface-alt rounded-2xl rounded-tl-sm p-3 text-xs font-semibold leading-relaxed max-w-[85%]';
    bubble.innerHTML = text;
    box.appendChild(bubble);
    box.scrollTop = box.scrollHeight;
}


function submitAiForm(event) {
  event.preventDefault();
  showToast("You clicked send");
}

function handleAiQuery(query) {
    appendAiBubble(query, true);
    const q = query.toLowerCase();

    let reply = '';

    if (q.includes('balance') || q.includes('how much money') || q.includes('asset')) {
        const bal = document.getElementById('balanceDisplay')?.textContent || 'RM 482.50';
        reply = `Your current Touch 'n Go eWallet balance is <strong>${bal}</strong>. You also have <strong>RM 1,120.80</strong> in GO+ and <strong>RM 64.20</strong> on your linked TNG NFC Card.`;
    } else if (q.includes('spend') || q.includes('expense') || q.includes('activity') || q.includes('chart')) {
        reply = `Your total spending for November is <strong>RM 482.50</strong> (+43% vs October). Your top category is <strong>Food &amp; Dining (42%)</strong> at RM 202.50.<br>
                 <button type="button" onclick="closeModal('modal-ai'); navigateTo('activity')" class="mt-2 inline-block font-extrabold underline text-brand-primary">View Activity &amp; Charts →</button>`;
    } else if (q.includes('reward') || q.includes('point') || q.includes('voucher')) {
        const pts = document.getElementById('goRewardsPointsText')?.textContent || '1,450 pts';
        reply = `You currently have <strong>${pts}</strong> in GOrewards, redeemable for toll rebates and ZUS Coffee vouchers.<br>
                 <button type="button" onclick="closeModal('modal-ai'); navigateTo('rewards')" class="mt-2 inline-block font-extrabold underline text-brand-primary">Open Rewards Hub →</button>`;
    } else if (q.includes('transfer') || q.includes('send')) {
        reply = `You can send money instantly using a phone number, DuitNow ID, or by tapping one of your Favorite contacts.<br>
                 <button type="button" onclick="closeModal('modal-ai'); navigateTo('transfer')" class="mt-2 inline-block font-extrabold underline text-brand-primary">Go to Transfer Page →</button>`;
    } else if (q.includes('qr') || q.includes('receive') || q.includes('duitnow')) {
        reply = `Your personal Malaysia National DuitNow QR is ready to receive instant transfers from any local bank or eWallet.<br>
                 <button type="button" onclick="closeModal('modal-ai'); openQrHub('receive')" class="mt-2 inline-block font-extrabold underline text-brand-primary">Open My DuitNow QR →</button>`;
    } else if (q.includes('reload') || q.includes('top up')) {
        reply = `You can top up your eWallet anytime via DuitNow Online Banking, debit/credit card, or Reload PIN.<br>
                 <button type="button" onclick="closeModal('modal-ai'); openModal('modal-reload')" class="mt-2 inline-block font-extrabold underline text-brand-primary">Open Reload Sheet →</button>`;
    } else if (q.includes('senior') || q.includes('accessibility') || q.includes('font') || q.includes('theme')) {
        reply = `You can adjust Text Size (100%–130%), switch to B&amp;W High Contrast, or turn on Senior Layout in Settings.<br>
                 <button type="button" onclick="closeModal('modal-ai'); navigateTo('profile')" class="mt-2 inline-block font-extrabold underline text-brand-primary">Open Accessibility Settings →</button>`;
    } else {
        reply = `I can help check your <strong>wallet balance</strong>, <strong>monthly spending</strong>, <strong>GOrewards points</strong>, or guide you to <strong>Transfer</strong> and <strong>DuitNow QR</strong>. Try tapping one of the buttons below!`;
    }

    setTimeout(() => {
        appendAiBubble(reply, false);
        announce(reply.replace(/<[^>]*>/g, ''));
    }, 250);
}
