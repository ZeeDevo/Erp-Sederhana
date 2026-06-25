// ----------------------------------------------------
// WoodCraft ERP - Inventory & PO Management View Module
// ----------------------------------------------------

import * as State from '../state.js';
import * as App from '../app.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    
    // Default active tab
    let activeTab = 'raw-materials';
    
    const formatIDR = (num) => 'Rp ' + num.toLocaleString('id-ID');

    function draw() {
        const materials = State.getMaterials();
        const products = State.getProducts();
        const purchases = State.getPurchases();
        const suppliers = State.getSuppliers();
        
        container.innerHTML = `
            <!-- Tab Navigation Header -->
            <div style="display:flex; border-bottom: 2px solid var(--border-color); margin-bottom: 25px; gap: 5px;">
                <button class="btn tab-btn ${activeTab === 'raw-materials' ? 'btn-primary' : 'btn-secondary'}" data-tab="raw-materials" style="border-bottom-left-radius:0; border-bottom-right-radius:0; padding:12px 20px;">
                    <i class="fa-solid fa-tree"></i> Stok Bahan Baku
                </button>
                <button class="btn tab-btn ${activeTab === 'finished-products' ? 'btn-primary' : 'btn-secondary'}" data-tab="finished-products" style="border-bottom-left-radius:0; border-bottom-right-radius:0; padding:12px 20px;">
                    <i class="fa-solid fa-couch"></i> Stok Produk Jadi
                </button>
                <button class="btn tab-btn ${activeTab === 'purchases' ? 'btn-primary' : 'btn-secondary'}" data-tab="purchases" style="border-bottom-left-radius:0; border-bottom-right-radius:0; padding:12px 20px;">
                    <i class="fa-solid fa-truck-loading"></i> Riwayat Penerimaan Barang (PO)
                </button>
            </div>

            <!-- Tab Content Area -->
            <div id="tab-content">
                <!-- Dynamically loaded -->
            </div>
        `;

        // Attach tab button events
        container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                activeTab = e.currentTarget.getAttribute('data-tab');
                draw();
            });
        });

        // Render tab content
        const tabContent = container.querySelector('#tab-content');
        if (activeTab === 'raw-materials') {
            renderRawMaterials(tabContent, materials);
        } else if (activeTab === 'finished-products') {
            renderFinishedProducts(tabContent, products);
        } else if (activeTab === 'purchases') {
            renderPurchases(tabContent, purchases, suppliers, materials);
        }
    }

    // 1. RAW MATERIALS TAB
    function renderRawMaterials(element, list) {
        element.innerHTML = `
            <div class="card-main">
                <div class="card-header-actions">
                    <h3 class="card-title">Stok Gudang Bahan Baku</h3>
                    <div style="display:flex; gap:10px;">
                        <button id="btn-po-material" class="btn btn-warning"><i class="fa-solid fa-cart-shopping"></i> Purchase Order (Beli)</button>
                        <button id="btn-add-material" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Tambah Bahan Baru</button>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table-modern">
                        <thead>
                            <tr>
                                <th>Kode</th>
                                <th>Nama Bahan Baku</th>
                                <th>Stok Saat Ini</th>
                                <th>Batas Minimum</th>
                                <th>Harga Beli Standar</th>
                                <th>Status Keamanan</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${list.map(m => {
                                const isLow = m.stock <= m.minStock;
                                return `
                                    <tr>
                                        <td><strong>${m.code}</strong></td>
                                        <td><strong>${m.name}</strong></td>
                                        <td>${m.stock.toFixed(2)} ${m.unit}</td>
                                        <td>${m.minStock.toFixed(2)} ${m.unit}</td>
                                        <td>${formatIDR(m.price)} / ${m.unit}</td>
                                        <td>
                                            <span class="badge ${isLow ? 'badge-danger' : 'badge-success'}">
                                                ${isLow ? 'Stok Kritis' : 'Aman'}
                                            </span>
                                        </td>
                                        <td>
                                            <div style="display:flex; gap:5px;">
                                                <button class="btn btn-secondary btn-sm btn-edit-mat" data-code="${m.code}"><i class="fa-solid fa-pen"></i></button>
                                                <button class="btn btn-danger btn-sm btn-delete-mat" data-code="${m.code}"><i class="fa-solid fa-trash"></i></button>
                                            </div>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // Add events
        element.querySelector('#btn-add-material').addEventListener('click', openAddMaterialModal);
        element.querySelector('#btn-po-material').addEventListener('click', openPurchaseOrderModal);
        
        element.querySelectorAll('.btn-edit-mat').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const code = e.currentTarget.getAttribute('data-code');
                openEditMaterialModal(code);
            });
        });

        element.querySelectorAll('.btn-delete-mat').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const code = e.currentTarget.getAttribute('data-code');
                handleDeleteMaterial(code);
            });
        });
    }

    // 2. FINISHED PRODUCTS TAB
    function renderFinishedProducts(element, list) {
        element.innerHTML = `
            <div class="card-main">
                <div class="card-header-actions">
                    <h3 class="card-title">Stok Gudang Produk Jadi (Furniture)</h3>
                    <span class="badge badge-info">${list.length} Item Furniture</span>
                </div>

                <div class="table-responsive">
                    <table class="table-modern">
                        <thead>
                            <tr>
                                <th>Kode Produk</th>
                                <th>Nama Furniture</th>
                                <th>Kategori</th>
                                <th>Harga Jual</th>
                                <th>Stok Gudang</th>
                                <th>Status Stok</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${list.map(p => `
                                <tr>
                                    <td><strong>${p.code}</strong></td>
                                    <td><strong>${p.name}</strong></td>
                                    <td><span class="badge badge-info">${p.category}</span></td>
                                    <td><strong>${formatIDR(p.price)}</strong></td>
                                    <td><strong>${p.stock} Unit</strong></td>
                                    <td>
                                        <span class="badge ${p.stock === 0 ? 'badge-danger' : (p.stock <= 5 ? 'badge-warning' : 'badge-success')}">
                                            ${p.stock === 0 ? 'Habis' : (p.stock <= 5 ? 'Menipis' : 'Cukup')}
                                        </span>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // 3. PURCHASES (PO) TAB
    function renderPurchases(element, list, suppliers, materials) {
        element.innerHTML = `
            <div class="card-main">
                <div class="card-header-actions">
                    <h3 class="card-title">Pembelian Bahan Baku & Penerimaan Supplier</h3>
                    <button id="btn-po-material-tab" class="btn btn-warning"><i class="fa-solid fa-cart-shopping"></i> Purchase Order Baru</button>
                </div>

                <div class="table-responsive">
                    <table class="table-modern">
                        <thead>
                            <tr>
                                <th>No. PO</th>
                                <th>Tanggal</th>
                                <th>Supplier</th>
                                <th>Bahan Baku</th>
                                <th>Jumlah</th>
                                <th>Total Biaya</th>
                                <th>Status PO</th>
                                <th>Aksi Penerimaan</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${list.slice().reverse().map(p => {
                                const supplierName = suppliers.find(s => s.id === p.supplierId)?.name || p.supplierId;
                                const materialName = materials.find(m => m.code === p.materialCode)?.name || p.materialCode;
                                return `
                                    <tr>
                                        <td><strong>${p.poNumber}</strong></td>
                                        <td>${p.date}</td>
                                        <td>${supplierName}</td>
                                        <td>${materialName}</td>
                                        <td>${p.quantity}</td>
                                        <td><strong>${formatIDR(p.totalPrice)}</strong></td>
                                        <td>
                                            <span class="badge ${p.status === 'Diterima' ? 'badge-success' : 'badge-warning'}">
                                                ${p.status}
                                            </span>
                                        </td>
                                        <td>
                                            ${p.status === 'Menunggu' ? `
                                                <button class="btn btn-success btn-sm btn-receive-po" data-po="${p.poNumber}">
                                                    <i class="fa-solid fa-circle-check"></i> Terima Barang
                                                </button>
                                            ` : `
                                                <span style="color:var(--text-muted); font-size:12px;"><i class="fa-solid fa-square-check"></i> Masuk Gudang</span>
                                            `}
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        element.querySelector('#btn-po-material-tab').addEventListener('click', openPurchaseOrderModal);

        element.querySelectorAll('.btn-receive-po').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const poNumber = e.currentTarget.getAttribute('data-po');
                handleReceivePO(poNumber);
            });
        });
    }

    // Modal Actions - Raw Materials CRUD
    function openAddMaterialModal() {
        const formHTML = `
            <form id="add-material-form" style="display:flex; flex-direction:column; gap:15px;">
                <div class="form-group">
                    <label for="m-name">Nama Bahan Baku</label>
                    <input type="text" id="m-name" name="name" class="form-control" placeholder="Contoh: Kayu Sengon" required>
                </div>
                <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                    <div>
                        <label for="m-unit">Satuan Ukuran</label>
                        <input type="text" id="m-unit" name="unit" class="form-control" placeholder="m³, Box, kg, Lembar" required>
                    </div>
                    <div>
                        <label for="m-price">Harga Beli Standar (Rp)</label>
                        <input type="number" id="m-price" name="price" class="form-control" min="0" required>
                    </div>
                </div>
                <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                    <div>
                        <label for="m-stock">Stok Awal</label>
                        <input type="number" id="m-stock" name="stock" class="form-control" min="0" step="0.01" required>
                    </div>
                    <div>
                        <label for="m-min">Stok Batas Minimum</label>
                        <input type="number" id="m-min" name="minStock" class="form-control" min="0" step="0.01" required>
                    </div>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Bahan</button>
                </div>
            </form>
        `;

        App.openModal('Tambah Bahan Baku Baru', formHTML, (data) => {
            State.addMaterial(data);
            App.closeModal();
            draw();
            App.updateStockAlertBadge();
        });
    }

    function openEditMaterialModal(code) {
        const mat = State.getMaterials().find(m => m.code === code);
        if (!mat) return;

        const formHTML = `
            <form id="edit-material-form" style="display:flex; flex-direction:column; gap:15px;">
                <div class="form-group">
                    <label>Kode Bahan Baku</label>
                    <input type="text" class="form-control" value="${mat.code}" disabled>
                </div>
                <div class="form-group">
                    <label for="m-name">Nama Bahan Baku</label>
                    <input type="text" id="m-name" name="name" class="form-control" value="${mat.name}" required>
                </div>
                <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                    <div>
                        <label for="m-unit">Satuan Ukuran</label>
                        <input type="text" id="m-unit" name="unit" class="form-control" value="${mat.unit}" required>
                    </div>
                    <div>
                        <label for="m-price">Harga Beli Standar (Rp)</label>
                        <input type="number" id="m-price" name="price" class="form-control" value="${mat.price}" min="0" required>
                    </div>
                </div>
                <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                    <div>
                        <label for="m-stock">Stok Saat Ini</label>
                        <input type="number" id="m-stock" name="stock" class="form-control" value="${mat.stock}" min="0" step="0.01" required>
                    </div>
                    <div>
                        <label for="m-min">Stok Batas Minimum</label>
                        <input type="number" id="m-min" name="minStock" class="form-control" value="${mat.minStock}" min="0" step="0.01" required>
                    </div>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
                </div>
            </form>
        `;

        App.openModal(`Edit Bahan Baku - ${mat.code}`, formHTML, (data) => {
            State.updateMaterial(code, data);
            App.closeModal();
            draw();
            App.updateStockAlertBadge();
        });
    }

    function handleDeleteMaterial(code) {
        if (confirm(`Apakah Anda yakin ingin menghapus bahan baku dengan kode ${code}?`)) {
            const success = State.deleteMaterial(code);
            if (success) {
                draw();
                App.updateStockAlertBadge();
            } else {
                alert('Gagal menghapus.');
            }
        }
    }

    // Modal Action - PO Creation
    function openPurchaseOrderModal() {
        const suppliers = State.getSuppliers();
        const materials = State.getMaterials();
        
        const formHTML = `
            <form id="po-form" style="display:flex; flex-direction:column; gap:15px;">
                <div class="form-group">
                    <label for="po-supplier">Pilih Supplier</label>
                    <select id="po-supplier" name="supplierId" class="form-control" required>
                        ${suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="po-material">Bahan Baku Yang Dibeli</label>
                    <select id="po-material" name="materialCode" class="form-control" required>
                        ${materials.map(m => `<option value="${m.code}" data-price="${m.price}" data-unit="${m.unit}">${m.name} (${formatIDR(m.price)}/${m.unit})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                    <div>
                        <label for="po-qty">Jumlah Pembelian</label>
                        <input type="number" id="po-qty" name="quantity" class="form-control" min="1" step="0.01" value="10" required>
                    </div>
                    <div>
                        <label for="po-unit-price">Harga per Unit (Rp)</label>
                        <input type="number" id="po-unit-price" name="pricePerUnit" class="form-control" min="0" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="po-status">Status Pembelian</label>
                    <select id="po-status" name="status" class="form-control">
                        <option value="Menunggu">Menunggu Konfirmasi (Pending)</option>
                        <option value="Diterima">Langsung Diterima di Gudang</option>
                    </select>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-warning">Buat Purchase Order</button>
                </div>
            </form>
        `;

        App.openModal('Buat Purchase Order (PO)', formHTML, (data) => {
            State.addPurchaseOrder(data);
            App.closeModal();
            activeTab = 'purchases'; // Switch to PO history
            draw();
            App.updateStockAlertBadge();
        });

        // Dynamic pricing helper in form
        setTimeout(() => {
            const matSelect = document.getElementById('po-material');
            const priceInput = document.getElementById('po-unit-price');
            
            const updatePrice = () => {
                const selected = matSelect.options[matSelect.selectedIndex];
                const price = selected.getAttribute('data-price');
                priceInput.value = price;
            };
            
            matSelect.addEventListener('change', updatePrice);
            updatePrice();
        }, 50);
    }

    // Action - PO Receiving
    function handleReceivePO(poNumber) {
        if (confirm(`Apakah Anda yakin telah menerima kiriman barang untuk PO ${poNumber} secara lengkap di gudang?`)) {
            State.updatePurchaseStatus(poNumber, 'Diterima');
            draw();
            App.updateStockAlertBadge();
        }
    }

    // Execute first paint
    draw();
}
