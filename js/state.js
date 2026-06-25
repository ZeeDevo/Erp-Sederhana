// ----------------------------------------------------
// WoodCraft ERP - State Management & Business Workflows
// ----------------------------------------------------

import { INITIAL_DUMMY_DATA } from './dummy.js';

const STATE_KEY = 'woodcraft_erp_state';

// Initialize state
function initStore() {
    const savedState = localStorage.getItem(STATE_KEY);
    if (!savedState) {
        localStorage.setItem(STATE_KEY, JSON.stringify(INITIAL_DUMMY_DATA));
        return INITIAL_DUMMY_DATA;
    }
    try {
        return JSON.parse(savedState);
    } catch (e) {
        console.error("Failed to parse local storage ERP state. Resetting to defaults.", e);
        localStorage.setItem(STATE_KEY, JSON.stringify(INITIAL_DUMMY_DATA));
        return INITIAL_DUMMY_DATA;
    }
}

let state = initStore();

// Save state to localstorage
function saveState() {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

// Helper to generate IDs
function generateId(prefix, list, keyField = 'id') {
    const numbers = list.map(item => {
        const idStr = item[keyField];
        if (idStr && idStr.startsWith(prefix)) {
            const numPart = idStr.substring(prefix.length);
            return parseInt(numPart, 10) || 0;
        }
        return 0;
    });
    const maxNum = numbers.length > 0 ? Math.max(...numbers) : 0;
    return `${prefix}${(maxNum + 1).toString().padStart(4, '0')}`;
}

// ----------------------------------------------------
// 1. DATA MASTER: PRODUK
// ----------------------------------------------------
export function getProducts() {
    return state.products;
}

export function addProduct(product) {
    const code = generateId('PRD-', state.products, 'code');
    const newProduct = {
        code,
        name: product.name,
        category: product.category,
        price: Number(product.price) || 0,
        stock: Number(product.stock) || 0
    };
    state.products.push(newProduct);
    saveState();
    return newProduct;
}

export function updateProduct(code, updatedData) {
    const idx = state.products.findIndex(p => p.code === code);
    if (idx !== -1) {
        state.products[idx] = {
            ...state.products[idx],
            name: updatedData.name,
            category: updatedData.category,
            price: Number(updatedData.price) || 0,
            stock: Number(updatedData.stock) || 0
        };
        saveState();
        return state.products[idx];
    }
    throw new Error('Produk tidak ditemukan');
}

export function deleteProduct(code) {
    const idx = state.products.findIndex(p => p.code === code);
    if (idx !== -1) {
        state.products.splice(idx, 1);
        saveState();
        return true;
    }
    return false;
}

// ----------------------------------------------------
// 2. DATA MASTER: BAHAN BAKU (MATERIALS)
// ----------------------------------------------------
export function getMaterials() {
    return state.materials;
}

export function getLowStockMaterials() {
    return state.materials.filter(m => m.stock <= m.minStock);
}

export function addMaterial(material) {
    const code = generateId('MAT-', state.materials, 'code');
    const newMaterial = {
        code,
        name: material.name,
        unit: material.unit,
        stock: Number(material.stock) || 0,
        minStock: Number(material.minStock) || 0,
        price: Number(material.price) || 0
    };
    state.materials.push(newMaterial);
    saveState();
    return newMaterial;
}

export function updateMaterial(code, updatedData) {
    const idx = state.materials.findIndex(m => m.code === code);
    if (idx !== -1) {
        state.materials[idx] = {
            ...state.materials[idx],
            name: updatedData.name,
            unit: updatedData.unit,
            stock: Number(updatedData.stock) || 0,
            minStock: Number(updatedData.minStock) || 0,
            price: Number(updatedData.price) || 0
        };
        saveState();
        return state.materials[idx];
    }
    throw new Error('Bahan baku tidak ditemukan');
}

export function deleteMaterial(code) {
    const idx = state.materials.findIndex(m => m.code === code);
    if (idx !== -1) {
        state.materials.splice(idx, 1);
        saveState();
        return true;
    }
    return false;
}

// ----------------------------------------------------
// 3. DATA MASTER: SUPPLIER
// ----------------------------------------------------
export function getSuppliers() {
    return state.suppliers;
}

export function addSupplier(supplier) {
    const id = generateId('SPL-', state.suppliers, 'id');
    const newSupplier = {
        id,
        name: supplier.name,
        address: supplier.address,
        phone: supplier.phone
    };
    state.suppliers.push(newSupplier);
    saveState();
    return newSupplier;
}

export function updateSupplier(id, updatedData) {
    const idx = state.suppliers.findIndex(s => s.id === id);
    if (idx !== -1) {
        state.suppliers[idx] = {
            ...state.suppliers[idx],
            name: updatedData.name,
            address: updatedData.address,
            phone: updatedData.phone
        };
        saveState();
        return state.suppliers[idx];
    }
    throw new Error('Supplier tidak ditemukan');
}

export function deleteSupplier(id) {
    const idx = state.suppliers.findIndex(s => s.id === id);
    if (idx !== -1) {
        state.suppliers.splice(idx, 1);
        saveState();
        return true;
    }
    return false;
}

// ----------------------------------------------------
// 4. DATA MASTER: PELANGGAN
// ----------------------------------------------------
export function getCustomers() {
    return state.customers;
}

export function addCustomer(customer) {
    const id = generateId('CUST-', state.customers, 'id');
    const newCustomer = {
        id,
        name: customer.name,
        address: customer.address,
        phone: customer.phone
    };
    state.customers.push(newCustomer);
    saveState();
    return newCustomer;
}

export function updateCustomer(id, updatedData) {
    const idx = state.customers.findIndex(c => c.id === id);
    if (idx !== -1) {
        state.customers[idx] = {
            ...state.customers[idx],
            name: updatedData.name,
            address: updatedData.address,
            phone: updatedData.phone
        };
        saveState();
        return state.customers[idx];
    }
    throw new Error('Pelanggan tidak ditemukan');
}

export function deleteCustomer(id) {
    const idx = state.customers.findIndex(c => c.id === id);
    if (idx !== -1) {
        state.customers.splice(idx, 1);
        saveState();
        return true;
    }
    return false;
}

// ----------------------------------------------------
// 5. MODUL: PEMBELIAN (PURCHASE ORDERS)
// ----------------------------------------------------
export function getPurchases() {
    return state.purchases;
}

export function addPurchaseOrder(po) {
    const poNumber = generateId('PO-2026-', state.purchases, 'poNumber');
    const qty = Number(po.quantity) || 0;
    const price = Number(po.pricePerUnit) || 0;
    const newPO = {
        poNumber,
        date: po.date || new Date().toISOString().split('T')[0],
        supplierId: po.supplierId,
        materialCode: po.materialCode,
        quantity: qty,
        pricePerUnit: price,
        totalPrice: qty * price,
        status: po.status || 'Menunggu'
    };
    
    state.purchases.push(newPO);
    
    // Jika langsung 'Diterima', update stok gudang & keuangan
    if (newPO.status === 'Diterima') {
        receivePurchaseMaterials(newPO);
    }
    
    saveState();
    return newPO;
}

export function updatePurchaseStatus(poNumber, status) {
    const po = state.purchases.find(p => p.poNumber === poNumber);
    if (!po) throw new Error('Purchase Order tidak ditemukan');
    
    if (po.status !== 'Diterima' && status === 'Diterima') {
        po.status = 'Diterima';
        receivePurchaseMaterials(po);
    } else {
        po.status = status;
    }
    
    saveState();
    return po;
}

// Logika otomatisasi: Pembelian menambah stok gudang & dicatat di pengeluaran
function receivePurchaseMaterials(po) {
    const mat = state.materials.find(m => m.code === po.materialCode);
    if (mat) {
        mat.stock += po.quantity;
    }
    // Catat ke log pengeluaran keuangan
    state.financeExpenses.push({
        id: generateId('EXP-', state.financeExpenses, 'id'),
        date: po.date,
        description: `Pembelian Bahan Baku (${mat ? mat.name : po.materialCode}) PO: ${po.poNumber}`,
        category: 'Pembelian Bahan Baku',
        amount: po.totalPrice
    });
}

// ----------------------------------------------------
// 6. MODUL: PRODUKSI (PRODUCTION RUNS)
// ----------------------------------------------------
export function getProductionRuns() {
    return state.production;
}

export function getBOMFormula(productCode) {
    return state.bom[productCode] || [];
}

export function addProductionRun(run) {
    const prodNumber = generateId('PRD-RUN-2026-', state.production, 'prodNumber');
    const qty = Number(run.quantity) || 0;
    const overhead = Number(run.overheadCost) || 0;
    const formula = getBOMFormula(run.productCode);
    
    // 1. Cek kecukupan bahan baku
    const materialsNeeded = formula.map(item => {
        const reqQty = item.quantity * qty;
        const mat = state.materials.find(m => m.code === item.materialCode);
        return {
            materialCode: item.materialCode,
            name: mat ? mat.name : item.materialCode,
            required: reqQty,
            available: mat ? mat.stock : 0
        };
    });
    
    // Cari apakah ada bahan baku yang kurang
    const shortage = materialsNeeded.filter(item => item.required > item.available);
    if (shortage.length > 0) {
        const names = shortage.map(s => `${s.name} (butuh ${s.required.toFixed(2)}, ada ${s.available.toFixed(2)})`).join(', ');
        throw new Error(`Bahan baku tidak mencukupi untuk memproduksi: ${names}`);
    }
    
    // 2. Jika cukup, buat transaksi produksi
    const materialsUsed = formula.map(item => ({
        materialCode: item.materialCode,
        quantity: item.quantity * qty
    }));
    
    const newRun = {
        prodNumber,
        date: run.date || new Date().toISOString().split('T')[0],
        productCode: run.productCode,
        quantity: qty,
        overheadCost: overhead,
        status: run.status || 'Dalam Proses',
        materialsUsed
    };
    
    // Potong stok bahan baku (dilakukan di awal produksi)
    materialsUsed.forEach(used => {
        const mat = state.materials.find(m => m.code === used.materialCode);
        if (mat) {
            mat.stock -= used.quantity;
        }
    });
    
    // Jika langsung Selesai, tambahkan ke stok produk jadi
    if (newRun.status === 'Selesai') {
        completeProductionRun(newRun);
    }
    
    state.production.push(newRun);
    saveState();
    return newRun;
}

export function updateProductionStatus(prodNumber, status) {
    const run = state.production.find(p => p.prodNumber === prodNumber);
    if (!run) throw new Error('Jadwal produksi tidak ditemukan');
    
    if (run.status !== 'Selesai' && status === 'Selesai') {
        run.status = 'Selesai';
        completeProductionRun(run);
    } else {
        run.status = status;
    }
    
    saveState();
    return run;
}

// Logika otomatisasi: Produksi selesai menambah stok produk jadi & mencatat biaya produksi
function completeProductionRun(run) {
    const prod = state.products.find(p => p.code === run.productCode);
    if (prod) {
        prod.stock += run.quantity;
    }
    
    // Hitung total biaya bahan baku yang digunakan untuk dicatat sebagai pengeluaran
    let rawMaterialCost = 0;
    run.materialsUsed.forEach(used => {
        const mat = state.materials.find(m => m.code === used.materialCode);
        if (mat) {
            rawMaterialCost += (used.quantity * mat.price);
        }
    });
    
    // Catat Biaya Overhead & Labor ke pengeluaran keuangan
    state.financeExpenses.push({
        id: generateId('EXP-', state.financeExpenses, 'id'),
        date: run.date,
        description: `Biaya Overhead Produksi (${prod ? prod.name : run.productCode}) Qty: ${run.quantity}`,
        category: 'Biaya Produksi',
        amount: run.overheadCost
    });
}

// ----------------------------------------------------
// 7. MODUL: PENJUALAN (SALES & INVOICES)
// ----------------------------------------------------
export function getSales() {
    return state.sales;
}

export function addSalesOrder(sale) {
    const trxNumber = generateId('INV-2026-', state.sales, 'trxNumber');
    
    // 1. Validasi stok produk jadi
    sale.items.forEach(item => {
        const prod = state.products.find(p => p.code === item.productCode);
        if (!prod) throw new Error(`Produk dengan kode ${item.productCode} tidak ditemukan`);
        if (prod.stock < item.quantity) {
            throw new Error(`Stok produk tidak mencukupi untuk: ${prod.name} (Tersedia: ${prod.stock}, Diminta: ${item.quantity})`);
        }
    });
    
    // 2. Hitung keuangan transaksi
    let subtotal = 0;
    sale.items.forEach(item => {
        subtotal += item.quantity * item.price;
    });
    const tax = Math.round(subtotal * 0.11); // PPN 11%
    const discount = Number(sale.discount) || 0;
    const total = subtotal + tax - discount;
    
    const newSale = {
        trxNumber,
        date: sale.date || new Date().toISOString().split('T')[0],
        customerId: sale.customerId,
        items: sale.items.map(item => ({
            productCode: item.productCode,
            quantity: Number(item.quantity),
            price: Number(item.price)
        })),
        subtotal,
        tax,
        discount,
        total,
        status: 'Lunas'
    };
    
    // 3. Potong stok produk jadi & simpan transaksi
    newSale.items.forEach(item => {
        const prod = state.products.find(p => p.code === item.productCode);
        if (prod) {
            prod.stock -= item.quantity;
        }
    });
    
    state.sales.push(newSale);
    saveState();
    return newSale;
}

// ----------------------------------------------------
// 8. MODUL: KEUANGAN (FINANCIAL REPORTS)
// ----------------------------------------------------
export function getFinanceExpenses() {
    return state.financeExpenses;
}

export function addOperationalExpense(exp) {
    const newExp = {
        id: generateId('EXP-', state.financeExpenses, 'id'),
        date: exp.date || new Date().toISOString().split('T')[0],
        description: exp.description,
        category: exp.category || 'Operasional',
        amount: Number(exp.amount) || 0
    };
    state.financeExpenses.push(newExp);
    saveState();
    return newExp;
}

// Laporan laba rugi terintegrasi real-time
export function getProfitLossStatement() {
    // 1. Pendapatan (Penjualan)
    const revenues = state.sales
        .filter(s => s.status === 'Lunas')
        .reduce((sum, s) => sum + s.subtotal, 0); // Pendapatan kotor sebelum PPN
    
    // 2. HPP (Harga Pokok Penjualan) & Biaya Produksi
    // Untuk mempermudah simulasi, kita kalkulasikan total biaya pengadaan bahan baku yang telah digunakan
    // Ditambah dengan overhead produksi
    const productionOverhead = state.financeExpenses
        .filter(e => e.category === 'Biaya Produksi')
        .reduce((sum, e) => sum + e.amount, 0);
        
    const materialPurchases = state.financeExpenses
        .filter(e => e.category === 'Pembelian Bahan Baku')
        .reduce((sum, e) => sum + e.amount, 0);

    // 3. Biaya Operasional Lainnya
    const salaryExpense = state.financeExpenses
        .filter(e => e.category === 'Gaji')
        .reduce((sum, e) => sum + e.amount, 0);
        
    const rentExpense = state.financeExpenses
        .filter(e => e.category === 'Sewa')
        .reduce((sum, e) => sum + e.amount, 0);
        
    const utilityExpense = state.financeExpenses
        .filter(e => e.category === 'Utilitas')
        .reduce((sum, e) => sum + e.amount, 0);
        
    const otherExpense = state.financeExpenses
        .filter(e => e.category === 'Operasional')
        .reduce((sum, e) => sum + e.amount, 0);
        
    const totalExpenses = productionOverhead + materialPurchases + salaryExpense + rentExpense + utilityExpense + otherExpense;
    const netProfit = revenues - totalExpenses;
    
    return {
        revenues,
        productionOverhead,
        materialPurchases,
        salaryExpense,
        rentExpense,
        utilityExpense,
        otherExpense,
        totalExpenses,
        netProfit
    };
}

// ----------------------------------------------------
// 9. AUTH & DEMO USER
// ----------------------------------------------------
export function login(username, password) {
    const user = state.users.find(u => u.username === username);
    if (user && password === `${username}123`) {
        localStorage.setItem('woodcraft_current_user', JSON.stringify(user));
        return user;
    }
    return null;
}

export function getCurrentUser() {
    const userStr = localStorage.getItem('woodcraft_current_user');
    return userStr ? JSON.parse(userStr) : null;
}

export function logout() {
    localStorage.removeItem('woodcraft_current_user');
}

export function setCurrentUser(user) {
    localStorage.setItem('woodcraft_current_user', JSON.stringify(user));
}
