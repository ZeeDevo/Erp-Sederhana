// ----------------------------------------------------
// WoodCraft ERP - Produk Master Data CRUD View
// ----------------------------------------------------

import * as State from '../state.js';
import * as App from '../app.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    
    // Fetch products
    let products = State.getProducts();
    
    // Format currency helper
    const formatIDR = (num) => 'Rp ' + num.toLocaleString('id-ID');

    function renderTable(productList) {
        const tbody = container.querySelector('#produk-table-body');
        if (!tbody) return;
        
        if (productList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 30px;">Tidak ada data produk ditemukan.</td></tr>`;
            return;
        }

        tbody.innerHTML = productList.map(p => `
            <tr>
                <td><strong>${p.code}</strong></td>
                <td><strong>${p.name}</strong></td>
                <td><span class="badge badge-info">${p.category}</span></td>
                <td><strong>${formatIDR(p.price)}</strong></td>
                <td>
                    <span class="badge ${p.stock <= 5 ? 'badge-danger' : 'badge-success'}">
                        ${p.stock} Unit
                    </span>
                </td>
                <td>
                    <div style="display:flex; gap: 8px;">
                        <button class="btn btn-secondary btn-sm btn-edit" data-code="${p.code}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger btn-sm btn-delete" data-code="${p.code}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Attach action events
        tbody.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const code = e.currentTarget.getAttribute('data-code');
                openEditModal(code);
            });
        });

        tbody.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const code = e.currentTarget.getAttribute('data-code');
                handleDelete(code);
            });
        });
    }

    // Build overall layout
    container.innerHTML = `
        <div class="card-main">
            <div class="card-header-actions">
                <h3 class="card-title"><i class="fa-solid fa-couch text-primary"></i> Data Master Produk Jadi</h3>
                <button id="btn-add-produk" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Tambah Produk Baru</button>
            </div>

            <!-- Table controls (Search & Filter) -->
            <div class="table-controls">
                <div class="search-box">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="produk-search" placeholder="Cari nama atau kode produk...">
                </div>
                <div class="filter-group">
                    <label style="font-weight:600; color:var(--text-muted);">Kategori:</label>
                    <select id="produk-filter-category" class="form-control" style="padding: 6px 12px; width:150px;">
                        <option value="">Semua</option>
                        <option value="Meja">Meja</option>
                        <option value="Kursi">Kursi</option>
                        <option value="Lemari">Lemari</option>
                        <option value="Rak">Rak</option>
                    </select>
                </div>
            </div>

            <!-- Responsive Table -->
            <div class="table-responsive">
                <table class="table-modern">
                    <thead>
                        <tr>
                            <th>Kode</th>
                            <th>Nama Produk</th>
                            <th>Kategori</th>
                            <th>Harga Jual</th>
                            <th>Stok Tersedia</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <slot></slot>
                    <tbody id="produk-table-body">
                        <!-- Loaded dynamically -->
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Perform initial table render
    renderTable(products);

    // Search event
    const searchInput = container.querySelector('#produk-search');
    const categoryFilter = container.querySelector('#produk-filter-category');
    
    function filterData() {
        const query = searchInput.value.toLowerCase().trim();
        const category = categoryFilter.value;
        
        let filtered = State.getProducts().filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(query) || p.code.toLowerCase().includes(query);
            const matchesCategory = category === '' || p.category === category;
            return matchesSearch && matchesCategory;
        });
        
        renderTable(filtered);
    }

    searchInput.addEventListener('input', filterData);
    categoryFilter.addEventListener('change', filterData);

    // Add product button click
    container.querySelector('#btn-add-produk').addEventListener('click', openAddModal);

    // Modal Add Form
    function openAddModal() {
        const formHTML = `
            <form id="add-produk-form" style="display:flex; flex-direction:column; gap: 15px;">
                <div class="form-group">
                    <label for="p-name">Nama Produk</label>
                    <input type="text" id="p-name" name="name" class="form-control" placeholder="Contoh: Meja Kerja Jati" required>
                </div>
                <div class="form-group">
                    <label for="p-category">Kategori</label>
                    <select id="p-category" name="category" class="form-control" required>
                        <option value="Meja">Meja</option>
                        <option value="Kursi">Kursi</option>
                        <option value="Lemari">Lemari</option>
                        <option value="Rak">Rak</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="p-price">Harga Jual (Rp)</label>
                    <input type="number" id="p-price" name="price" class="form-control" placeholder="Masukkan nominal rupiah" min="0" required>
                </div>
                <div class="form-group">
                    <label for="p-stock">Stok Awal (Unit)</label>
                    <input type="number" id="p-stock" name="stock" class="form-control" placeholder="Masukkan jumlah stok awal" min="0" required>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Produk</button>
                </div>
            </form>
        `;

        App.openModal('Tambah Produk Baru', formHTML, (data) => {
            State.addProduct(data);
            App.closeModal();
            filterData(); // Refresh table
        });
    }

    // Modal Edit Form
    function openEditModal(code) {
        const product = State.getProducts().find(p => p.code === code);
        if (!product) return;

        const formHTML = `
            <form id="edit-produk-form" style="display:flex; flex-direction:column; gap: 15px;">
                <div class="form-group">
                    <label>Kode Produk</label>
                    <input type="text" class="form-control" value="${product.code}" disabled>
                </div>
                <div class="form-group">
                    <label for="p-name">Nama Produk</label>
                    <input type="text" id="p-name" name="name" class="form-control" value="${product.name}" required>
                </div>
                <div class="form-group">
                    <label for="p-category">Kategori</label>
                    <select id="p-category" name="category" class="form-control" required>
                        <option value="Meja" ${product.category === 'Meja' ? 'selected' : ''}>Meja</option>
                        <option value="Kursi" ${product.category === 'Kursi' ? 'selected' : ''}>Kursi</option>
                        <option value="Lemari" ${product.category === 'Lemari' ? 'selected' : ''}>Lemari</option>
                        <option value="Rak" ${product.category === 'Rak' ? 'selected' : ''}>Rak</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="p-price">Harga Jual (Rp)</label>
                    <input type="number" id="p-price" name="price" class="form-control" value="${product.price}" min="0" required>
                </div>
                <div class="form-group">
                    <label for="p-stock">Stok Tersedia (Unit)</label>
                    <input type="number" id="p-stock" name="stock" class="form-control" value="${product.stock}" min="0" required>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
                </div>
            </form>
        `;

        App.openModal(`Edit Produk - ${product.code}`, formHTML, (data) => {
            State.updateProduct(code, data);
            App.closeModal();
            filterData(); // Refresh table
        });
    }

    // Handle Delete
    function handleDelete(code) {
        if (confirm(`Apakah Anda yakin ingin menghapus produk dengan kode ${code}?`)) {
            const success = State.deleteProduct(code);
            if (success) {
                filterData();
            } else {
                alert('Gagal menghapus produk.');
            }
        }
    }
}
