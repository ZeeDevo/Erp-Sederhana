// ----------------------------------------------------
// WoodCraft ERP - Core Application Controller & Router
// ----------------------------------------------------

import * as State from './state.js';

// Elements
const loginContainer = document.getElementById('login-container');
const appContainer = document.getElementById('app-container');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('toggle-password');
const userDisplayName = document.getElementById('user-display-name');
const userDisplayRole = document.getElementById('user-display-role');
const sidebarMenu = document.getElementById('sidebar-menu');
const logoutBtn = document.getElementById('logout-btn');
const pageTitle = document.getElementById('page-title');
const navDate = document.getElementById('nav-date');
const roleSelect = document.getElementById('role-select');
const toggleSidebarBtn = document.getElementById('toggle-sidebar');
const closeSidebarBtn = document.getElementById('close-sidebar');
const appSidebar = document.getElementById('app-sidebar');
const stockAlertNav = document.getElementById('stock-alert-nav');
const stockAlertCount = document.getElementById('stock-alert-count');
const btnStockAlert = document.getElementById('btn-stock-alert');

// Modal Elements
const modalContainer = document.getElementById('modal-container');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');

// Role Navigation Maps
const ROLE_MENUS = {
    pemilik: [
        { hash: '#dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { hash: '#inventory', label: 'Persediaan', icon: 'fa-warehouse' },
        { hash: '#produksi', label: 'Produksi', icon: 'fa-screwdriver-wrench' },
        { hash: '#penjualan', label: 'Penjualan', icon: 'fa-receipt' },
        { hash: '#keuangan', label: 'Keuangan', icon: 'fa-wallet' },
        { hash: '#laporan', label: 'Laporan', icon: 'fa-file-lines' }
    ],
    admin: [
        { hash: '#dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { hash: '#produk', label: 'Data Master Produk', icon: 'fa-couch' },
        { hash: '#supplier', label: 'Kelola Supplier', icon: 'fa-truck-field' },
        { hash: '#pelanggan', label: 'Kelola Pelanggan', icon: 'fa-users' }
    ],
    gudang: [
        { hash: '#dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { hash: '#inventory', label: 'Stok Gudang', icon: 'fa-warehouse' },
        { hash: '#produksi', label: 'Produksi & BOM', icon: 'fa-screwdriver-wrench' }
    ],
    penjualan: [
        { hash: '#dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { hash: '#penjualan', label: 'Penjualan & Kasir', icon: 'fa-receipt' },
        { hash: '#laporan', label: 'Laporan Transaksi', icon: 'fa-file-lines' }
    ],
    keuangan: [
        { hash: '#dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { hash: '#keuangan', label: 'Kelola Keuangan', icon: 'fa-wallet' },
        { hash: '#laporan', label: 'Laporan Keuangan', icon: 'fa-file-lines' }
    ]
};

// Route Import Map
const ROUTE_VIEWS = {
    '#dashboard': './views/dashboard.js',
    '#produk': './views/produk.js',
    '#supplier': './views/supplier.js',
    '#pelanggan': './views/pelanggan.js',
    '#inventory': './views/inventory.js',
    '#produksi': './views/produksi.js',
    '#penjualan': './views/penjualan.js',
    '#keuangan': './views/keuangan.js',
    '#laporan': './views/laporan.js'
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    // Set Current Date (Simulation)
    navDate.textContent = 'Kamis, 25 Jun 2026';
    
    // Check authentication
    const user = State.getCurrentUser();
    if (user) {
        setupAppShell(user);
    } else {
        showLoginScreen();
    }
    
    // Event listeners for login screen
    loginForm.addEventListener('submit', handleLogin);
    
    togglePasswordBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        const icon = togglePasswordBtn.querySelector('i');
        icon.className = type === 'password' ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
    });
    
    // Sidebar responsive toggle
    toggleSidebarBtn.addEventListener('click', () => appSidebar.classList.add('active'));
    closeSidebarBtn.addEventListener('click', () => appSidebar.classList.remove('active'));
    
    // Logout
    logoutBtn.addEventListener('click', () => {
        State.logout();
        showLoginScreen();
    });
    
    // Role switcher dropdown
    roleSelect.addEventListener('change', (e) => {
        const selectedRole = e.target.value;
        const users = State.INITIAL_DUMMY_DATA.users;
        const targetUser = users.find(u => u.role === selectedRole);
        if (targetUser) {
            State.setCurrentUser(targetUser);
            setupAppShell(targetUser);
            // Redirect to dashboard
            window.location.hash = '#dashboard';
            router();
        }
    });

    // Alert indicator click (Direct to inventory)
    btnStockAlert.addEventListener('click', () => {
        window.location.hash = '#inventory';
    });
    
    // Routing hash change
    window.addEventListener('hashchange', router);
    
    // Modal Close
    modalClose.addEventListener('click', closeModal);
    modalContainer.addEventListener('click', (e) => {
        if (e.target === modalContainer) closeModal();
    });
});

// App Router
async function router() {
    let hash = window.location.hash || '#dashboard';
    const currentUser = State.getCurrentUser();
    
    if (!currentUser) {
        showLoginScreen();
        return;
    }
    
    // Check if the current user role has access to this hash route
    const userMenus = ROLE_MENUS[currentUser.role];
    const hasAccess = userMenus.some(menu => menu.hash === hash);
    
    // If not, redirect to their first available page (usually dashboard)
    if (!hasAccess && userMenus.length > 0) {
        hash = userMenus[0].hash;
        window.location.hash = hash;
        return;
    }
    
    // Highlight active sidebar item
    const menuItems = sidebarMenu.querySelectorAll('li');
    menuItems.forEach(item => {
        const link = item.querySelector('a');
        if (link && link.getAttribute('href') === hash) {
            item.className = 'active';
            const labelText = link.querySelector('span').textContent;
            pageTitle.textContent = labelText;
        } else {
            item.className = '';
        }
    });
    
    // Close sidebar on mobile after navigation
    appSidebar.classList.remove('active');
    
    // Dynamically load view
    const viewPath = ROUTE_VIEWS[hash];
    if (viewPath) {
        try {
            const container = document.getElementById('view-content');
            container.innerHTML = '<div style="display:flex; justify-content:center; align-items:center; height:300px;"><i class="fa-solid fa-circle-notch fa-spin fa-2x text-primary"></i></div>';
            
            // Dynamic import view module
            const module = await import(viewPath);
            module.render('view-content');
            
            // Re-check alerts to keep the navigation counter up-to-date
            updateStockAlertBadge();
        } catch (error) {
            console.error(`Failed to load view for route: ${hash}`, error);
            document.getElementById('view-content').innerHTML = `
                <div class="card-main" style="text-align:center; padding: 50px;">
                    <i class="fa-solid fa-triangle-exclamation fa-3x text-danger" style="margin-bottom: 20px;"></i>
                    <h3>Gagal memuat halaman</h3>
                    <p style="color:var(--text-muted); margin-top: 10px;">Terjadi kesalahan saat memproses modul halaman: ${error.message}</p>
                </div>
            `;
        }
    }
}

// Set up UI shell for logged-in user
function setupAppShell(user) {
    loginContainer.classList.add('hidden');
    appContainer.classList.remove('hidden');
    
    // Set Profile Info
    userDisplayName.textContent = user.name;
    userDisplayRole.textContent = user.role;
    roleSelect.value = user.role;
    
    const avatarIcon = appSidebar.querySelector('.sidebar-user .avatar i');
    if (avatarIcon) {
        avatarIcon.className = `fa-solid ${user.avatar || 'fa-circle-user'}`;
    }
    
    // Build Sidebar Menu based on Role
    buildSidebarMenu(user.role);
    
    // Render initial page
    router();
    
    // Update alert status
    updateStockAlertBadge();
}

function buildSidebarMenu(role) {
    sidebarMenu.innerHTML = '';
    const menus = ROLE_MENUS[role] || [];
    
    menus.forEach(menu => {
        const li = document.createElement('li');
        li.innerHTML = `
            <a href="${menu.hash}">
                <i class="fa-solid ${menu.icon}"></i>
                <span>${menu.label}</span>
            </a>
        `;
        sidebarMenu.appendChild(li);
    });
}

function showLoginScreen() {
    appContainer.classList.add('hidden');
    loginContainer.classList.remove('hidden');
    passwordInput.value = '';
}

function handleLogin(e) {
    e.preventDefault();
    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    
    const user = State.login(username, password);
    if (user) {
        setupAppShell(user);
    } else {
        alert('Kredensial tidak valid. Silakan lihat instruksi demo di bagian bawah kartu login.');
    }
}

// Notifikasi stok bahan baku minimum
export function updateStockAlertBadge() {
    const currentUser = State.getCurrentUser();
    if (!currentUser) return;
    
    // Alert hanya tampil untuk Pemilik dan Gudang
    if (currentUser.role === 'pemilik' || currentUser.role === 'gudang') {
        const lowStockList = State.getLowStockMaterials();
        if (lowStockList.length > 0) {
            stockAlertNav.classList.remove('hidden');
            stockAlertCount.textContent = lowStockList.length;
        } else {
            stockAlertNav.classList.add('hidden');
        }
    } else {
        stockAlertNav.classList.add('hidden');
    }
}

// ----------------------------------------------------
// GLOBAL MODAL CONTROLLERS
// ----------------------------------------------------
export function openModal(title, bodyHTML, onSubmitCallback) {
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;
    modalContainer.classList.remove('hidden');
    
    const form = modalBody.querySelector('form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value;
            });
            onSubmitCallback(data, e);
        });
    }
}

export function closeModal() {
    modalContainer.classList.add('hidden');
    modalBody.innerHTML = '';
}
