// ----------------------------------------------------
// WoodCraft ERP - Pelanggan CRUD View Module
// ----------------------------------------------------

import * as State from '../state.js';
import * as App from '../app.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    
    // Fetch customers
    let customers = State.getCustomers();

    function renderTable(customerList) {
        const tbody = container.querySelector('#pelanggan-table-body');
        if (!tbody) return;
        
        if (customerList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 30px;">Tidak ada data pelanggan ditemukan.</td></tr>`;
            return;
        }

        tbody.innerHTML = customerList.map(c => `
            <tr>
                <td><strong>${c.id}</strong></td>
                <td><strong>${c.name}</strong></td>
                <td>${c.address}</td>
                <td>${c.phone}</td>
                <td>
                    <div style="display:flex; gap: 8px;">
                        <button class="btn btn-secondary btn-sm btn-edit" data-id="${c.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger btn-sm btn-delete" data-id="${c.id}" title="Hapus"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Attach events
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
                <h3 class="card-title"><i class="fa-solid fa-users text-primary"></i> Kelola Database Pelanggan</h3>
                <button id="btn-add-customer" class="btn btn-primary"><i class="fa-solid fa-plus"></i> Tambah Pelanggan Baru</button>
            </div>

            <!-- Table controls -->
            <div class="table-controls">
                <div class="search-box">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="customer-search" placeholder="Cari nama, ID, atau alamat...">
                </div>
            </div>

            <!-- Table -->
            <div class="table-responsive">
                <table class="table-modern">
                    <thead>
                        <tr>
                            <th>ID Pelanggan</th>
                            <th>Nama Lengkap / Instansi</th>
                            <th>Alamat Pengiriman</th>
                            <th>Kontak</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="pelanggan-table-body">
                        <!-- Loaded dynamically -->
                    </tbody>
                </table>
            </div>
        </div>
    `;

    renderTable(customers);

    // Search filter
    const searchInput = container.querySelector('#customer-search');
    
    function filterData() {
        const query = searchInput.value.toLowerCase().trim();
        let filtered = State.getCustomers().filter(c => {
            return c.name.toLowerCase().includes(query) || c.id.toLowerCase().includes(query) || c.address.toLowerCase().includes(query);
        });
        renderTable(filtered);
    }

    searchInput.addEventListener('input', filterData);

    // Add event
    container.querySelector('#btn-add-customer').addEventListener('click', openAddModal);

    function openAddModal() {
        const formHTML = `
            <form id="add-customer-form" style="display:flex; flex-direction:column; gap: 15px;">
                <div class="form-group">
                    <label for="c-name">Nama Pelanggan / Perusahaan</label>
                    <input type="text" id="c-name" name="name" class="form-control" placeholder="Contoh: Bapak Ahmad Fauzi / PT Karya Jaya" required>
                </div>
                <div class="form-group">
                    <label for="c-address">Alamat Pengiriman</label>
                    <textarea id="c-address" name="address" class="form-control" placeholder="Masukkan alamat lengkap pelanggan" rows="3" required></textarea>
                </div>
                <div class="form-group">
                    <label for="c-phone">Nomor Kontak / HP</label>
                    <input type="text" id="c-phone" name="phone" class="form-control" placeholder="Contoh: 0812-xxxx-xxxx" required>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Pelanggan</button>
                </div>
            </form>
        `;

        App.openModal('Tambah Pelanggan Baru', formHTML, (data) => {
            State.addCustomer(data);
            App.closeModal();
            filterData();
        });
    }

    function openEditModal(id) {
        const customer = State.getCustomers().find(c => c.id === id);
        if (!customer) return;

        const formHTML = `
            <form id="edit-customer-form" style="display:flex; flex-direction:column; gap: 15px;">
                <div class="form-group">
                    <label>ID Pelanggan</label>
                    <input type="text" class="form-control" value="${customer.id}" disabled>
                </div>
                <div class="form-group">
                    <label for="c-name">Nama Pelanggan</label>
                    <input type="text" id="c-name" name="name" class="form-control" value="${customer.name}" required>
                </div>
                <div class="form-group">
                    <label for="c-address">Alamat Pengiriman</label>
                    <textarea id="c-address" name="address" class="form-control" rows="3" required>${customer.address}</textarea>
                </div>
                <div class="form-group">
                    <label for="c-phone">Nomor Telepon</label>
                    <input type="text" id="c-phone" name="phone" class="form-control" value="${customer.phone}" required>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
                </div>
            </form>
        `;

        App.openModal(`Edit Pelanggan - ${customer.id}`, formHTML, (data) => {
            State.updateCustomer(id, data);
            App.closeModal();
            filterData();
        });
    }

    function handleDelete(id) {
        if (confirm(`Apakah Anda yakin ingin menghapus pelanggan dengan ID ${id}?`)) {
            const success = State.deleteCustomer(id);
            if (success) {
                filterData();
            } else {
                alert('Gagal menghapus pelanggan.');
            }
        }
    }
}
