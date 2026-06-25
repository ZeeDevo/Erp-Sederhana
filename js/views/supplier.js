// ----------------------------------------------------
// WoodCraft ERP - Supplier CRUD View Module
// ----------------------------------------------------

import * as State from '../state.js';
import * as App from '../app.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    
    // Fetch suppliers
    let suppliers = State.getSuppliers();

    function renderTable(supplierList) {
        const tbody = container.querySelector('#supplier-table-body');
        if (!tbody) return;
        
        if (supplierList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 30px;">Tidak ada data supplier ditemukan.</td></tr>`;
            return;
        }

        tbody.innerHTML = supplierList.map(s => `
            <tr>
                <td><strong>${s.id}</strong></td>
                <td><strong>${s.name}</strong></td>
                <td>${s.address}</td>
                <td>${s.phone}</td>
                <td>
                    <div style="display:flex; gap: 8px;">
                        <button class="btn btn-secondary btn-sm btn-edit" data-id="${s.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger btn-sm btn-delete" data-id="${s.id}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Attach action events
        tbody.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                openEditModal(id);
            });
        });

        tbody.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                handleDelete(id);
            });
        });
    }

    // Build overall layout
    container.innerHTML = `
        <div class="card-main">
            <div class="card-header-actions">
                <h3 class="card-title"><i class="fa-solid fa-truck-field text-primary"></i> Manajemen Supplier Bahan Baku</h3>
                <button id="btn-add-supplier" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Tambah Supplier Baru</button>
            </div>

            <!-- Table controls -->
            <div class="table-controls">
                <div class="search-box">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="supplier-search" placeholder="Cari nama atau ID supplier...">
                </div>
            </div>

            <!-- Table -->
            <div class="table-responsive">
                <table class="table-modern">
                    <thead>
                        <tr>
                            <th>ID Supplier</th>
                            <th>Nama Perusahaan / Supplier</th>
                            <th>Alamat Operasional</th>
                            <th>Nomor Telepon</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="supplier-table-body">
                        <!-- Loaded dynamically -->
                    </tbody>
                </table>
            </div>
        </div>
    `;

    renderTable(suppliers);

    // Search filter
    const searchInput = container.querySelector('#supplier-search');
    
    function filterData() {
        const query = searchInput.value.toLowerCase().trim();
        let filtered = State.getSuppliers().filter(s => {
            return s.name.toLowerCase().includes(query) || s.id.toLowerCase().includes(query) || s.address.toLowerCase().includes(query);
        });
        renderTable(filtered);
    }

    searchInput.addEventListener('input', filterData);

    // Add event
    container.querySelector('#btn-add-supplier').addEventListener('click', openAddModal);

    function openAddModal() {
        const formHTML = `
            <form id="add-supplier-form" style="display:flex; flex-direction:column; gap: 15px;">
                <div class="form-group">
                    <label for="s-name">Nama Supplier</label>
                    <input type="text" id="s-name" name="name" class="form-control" placeholder="Contoh: CV Kayu Abadi Jaya" required>
                </div>
                <div class="form-group">
                    <label for="s-address">Alamat Lengkap</label>
                    <textarea id="s-address" name="address" class="form-control" placeholder="Masukkan alamat lengkap supplier" rows="3" required></textarea>
                </div>
                <div class="form-group">
                    <label for="s-phone">Nomor Telepon / Kontak</label>
                    <input type="text" id="s-phone" name="phone" class="form-control" placeholder="Contoh: 0812-3456-7890" required>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Supplier</button>
                </div>
            </form>
        `;

        App.openModal('Tambah Supplier Baru', formHTML, (data) => {
            State.addSupplier(data);
            App.closeModal();
            filterData();
        });
    }

    function openEditModal(id) {
        const supplier = State.getSuppliers().find(s => s.id === id);
        if (!supplier) return;

        const formHTML = `
            <form id="edit-supplier-form" style="display:flex; flex-direction:column; gap: 15px;">
                <div class="form-group">
                    <label>ID Supplier</label>
                    <input type="text" class="form-control" value="${supplier.id}" disabled>
                </div>
                <div class="form-group">
                    <label for="s-name">Nama Supplier</label>
                    <input type="text" id="s-name" name="name" class="form-control" value="${supplier.name}" required>
                </div>
                <div class="form-group">
                    <label for="s-address">Alamat Lengkap</label>
                    <textarea id="s-address" name="address" class="form-control" rows="3" required>${supplier.address}</textarea>
                </div>
                <div class="form-group">
                    <label for="s-phone">Nomor Telepon</label>
                    <input type="text" id="s-phone" name="phone" class="form-control" value="${supplier.phone}" required>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
                </div>
            </form>
        `;

        App.openModal(`Edit Supplier - ${supplier.id}`, formHTML, (data) => {
            State.updateSupplier(id, data);
            App.closeModal();
            filterData();
        });
    }

    function handleDelete(id) {
        if (confirm(`Apakah Anda yakin ingin menghapus supplier dengan ID ${id}?`)) {
            const success = State.deleteSupplier(id);
            if (success) {
                filterData();
            } else {
                alert('Gagal menghapus supplier.');
            }
        }
    }
}
