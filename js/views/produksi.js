// ----------------------------------------------------
// WoodCraft ERP - Produksi & BOM Management View Module
// ----------------------------------------------------

import * as State from '../state.js';
import * as App from '../app.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    
    const formatIDR = (num) => 'Rp ' + num.toLocaleString('id-ID');

    function draw() {
        const productionRuns = State.getProductionRuns();
        const products = State.getProducts();
        const materials = State.getMaterials();

        container.innerHTML = `
            <div style="display:grid; grid-template-columns: 2fr 1fr; gap: 25px; align-items: start;">
                
                <!-- Left Section: Production Runs -->
                <div class="card-main">
                    <div class="card-header-actions">
                        <h3 class="card-title"><i class="fa-solid fa-industry text-primary"></i> Jadwal & Riwayat Produksi</h3>
                        <button id="btn-start-production" class="btn btn-primary">
                            <i class="fa-solid fa-hammer"></i> Mulai Produksi Baru
                        </button>
                    </div>

                    <div class="table-responsive">
                        <table class="table-modern">
                            <thead>
                                <tr>
                                    <th>No. Produksi</th>
                                    <th>Tanggal</th>
                                    <th>Furniture Dihasilkan</th>
                                    <th>Jumlah</th>
                                    <th>Biaya Overhead</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${productionRuns.slice().reverse().map(run => {
                                    const prod = products.find(p => p.code === run.productCode);
                                    return `
                                        <tr>
                                            <td><strong>${run.prodNumber}</strong></td>
                                            <td>${run.date}</td>
                                            <td><strong>${prod ? prod.name : run.productCode}</strong></td>
                                            <td>${run.quantity} Unit</td>
                                            <td><strong>${formatIDR(run.overheadCost)}</strong></td>
                                            <td>
                                                <span class="badge ${run.status === 'Selesai' ? 'badge-success' : 'badge-warning'}">
                                                    ${run.status}
                                                </span>
                                            </td>
                                            <td>
                                                ${run.status === 'Dalam Proses' ? `
                                                    <button class="btn btn-success btn-sm btn-complete-run" data-run="${run.prodNumber}">
                                                        <i class="fa-solid fa-circle-check"></i> Selesai
                                                    </button>
                                                ` : `
                                                    <span style="color:var(--text-muted); font-size:12px;"><i class="fa-solid fa-check-double"></i> Stok Ditambah</span>
                                                `}
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Right Section: Bill of Materials (BOM) Formula Viewer -->
                <div class="card-main">
                    <h3 class="card-title" style="margin-bottom:15px;"><i class="fa-solid fa-compass-drafting text-info"></i> Formula Bahan Baku (BOM)</h3>
                    <p style="color:var(--text-muted); font-size:12px; margin-bottom:20px;">
                        Kebutuhan bahan baku standar untuk memproduksi <strong>1 Unit</strong> produk jadi furniture:
                    </p>
                    
                    <div style="display:flex; flex-direction:column; gap:15px;">
                        ${products.map(p => {
                            const formula = State.getBOMFormula(p.code);
                            return `
                                <div style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding:12px;">
                                    <div style="font-weight:700; color:var(--text-title); display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
                                        <span>${p.name}</span>
                                        <span style="color:var(--primary); font-size:11px;">${p.code}</span>
                                    </div>
                                    <ul style="list-style:none; font-size:12px; color:var(--text-body); padding-left:5px;">
                                        ${formula.length === 0 ? `<li><i class="fa-solid fa-triangle-exclamation text-warning"></i> Formula BOM belum didefinisikan</li>` : 
                                            formula.map(item => {
                                                const mat = materials.find(m => m.code === item.materialCode);
                                                return `
                                                    <li style="display:flex; justify-content:space-between; margin-bottom:3px;">
                                                        <span>• ${mat ? mat.name : item.materialCode}</span>
                                                        <span style="font-weight:600;">${item.quantity} ${mat ? mat.unit : ''}</span>
                                                    </li>
                                                `;
                                            }).join('')
                                        }
                                    </ul>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        // Attach event listeners
        container.querySelector('#btn-start-production').addEventListener('click', openStartProductionModal);
        
        container.querySelectorAll('.btn-complete-run').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const prodNumber = e.currentTarget.getAttribute('data-run');
                handleCompleteRun(prodNumber);
            });
        });
    }

    function openStartProductionModal() {
        const products = State.getProducts();
        
        const formHTML = `
            <form id="start-production-form" style="display:flex; flex-direction:column; gap:15px;">
                <div class="form-group">
                    <label for="run-product">Furniture Yang Akan Diproduksi</label>
                    <select id="run-product" name="productCode" class="form-control" required>
                        ${products.map(p => `<option value="${p.code}">${p.name} (Stok Gudang: ${p.stock})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                    <div>
                        <label for="run-qty">Jumlah Produksi (Unit)</label>
                        <input type="number" id="run-qty" name="quantity" class="form-control" min="1" value="5" required>
                    </div>
                    <div>
                        <label for="run-overhead">Perkiraan Biaya Overhead & Labor (Rp)</label>
                        <input type="number" id="run-overhead" name="overheadCost" class="form-control" min="0" placeholder="Biaya diluar bahan baku" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="run-status">Status Pengerjaan</label>
                    <select id="run-status" name="status" class="form-control">
                        <option value="Dalam Proses">Dalam Proses (Mengurangi Bahan Baku)</option>
                        <option value="Selesai">Langsung Selesai (Mengurangi Bahan Baku & Menambah Produk Jadi)</option>
                    </select>
                </div>

                <!-- Live BOM preview box -->
                <div id="bom-preview-container" style="background-color:var(--bg-main); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:15px; font-size:12px;">
                    <h4 style="font-size:12px; margin-bottom:8px;"><i class="fa-solid fa-calculator"></i> Estimasi Kebutuhan Bahan Baku:</h4>
                    <div id="bom-preview-list">Pilih furniture...</div>
                </div>

                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-primary">Mulai Produksi</button>
                </div>
            </form>
        `;

        App.openModal('Mulai Produksi Furniture', formHTML, (data) => {
            try {
                State.addProductionRun(data);
                App.closeModal();
                draw();
                App.updateStockAlertBadge();
            } catch (error) {
                // Tampilkan alert error jika stok bahan baku tidak cukup
                alert(`Gagal Melakukan Produksi:\n${error.message}`);
            }
        });

        // Dynamic BOM preview calculation in the modal form
        setTimeout(() => {
            const productSelect = document.getElementById('run-product');
            const qtyInput = document.getElementById('run-qty');
            const previewList = document.getElementById('bom-preview-list');
            const overheadInput = document.getElementById('run-overhead');
            
            const calculatePreview = () => {
                const prodCode = productSelect.value;
                const qty = parseInt(qtyInput.value, 10) || 0;
                const formula = State.getBOMFormula(prodCode);
                const materials = State.getMaterials();
                
                // Autofill standard overhead for demo convenience
                if (prodCode === 'PRD-001') overheadInput.value = 250000 * qty;
                else if (prodCode === 'PRD-003') overheadInput.value = 350000 * qty;
                else overheadInput.value = 100000 * qty;

                if (formula.length === 0) {
                    previewList.innerHTML = `<span style="color:var(--warning);"><i class="fa-solid fa-triangle-exclamation"></i> Formula BOM produk ini belum diatur.</span>`;
                    return;
                }

                let html = '<ul style="list-style:none; padding:0;">';
                formula.forEach(item => {
                    const mat = materials.find(m => m.code === item.materialCode);
                    const totalNeeded = item.quantity * qty;
                    const isSufficient = mat ? mat.stock >= totalNeeded : false;
                    
                    html += `
                        <li style="display:flex; justify-content:space-between; margin-bottom:5px; padding-bottom:5px; border-bottom:1px dashed var(--border-color);">
                            <span><strong>${mat ? mat.name : item.materialCode}</strong></span>
                            <span style="font-weight:600; color: ${isSufficient ? 'var(--success)' : 'var(--danger)'}">
                                ${totalNeeded.toFixed(2)} ${mat ? mat.unit : ''} (Tersedia: ${mat ? mat.stock.toFixed(2) : 0} ${mat ? mat.unit : ''})
                                ${isSufficient ? '<i class="fa-solid fa-check-circle" style="margin-left:4px;"></i>' : '<i class="fa-solid fa-circle-exclamation" style="margin-left:4px;"></i>'}
                            </span>
                        </li>
                    `;
                });
                html += '</ul>';
                previewList.innerHTML = html;
            };

            productSelect.addEventListener('change', calculatePreview);
            qtyInput.addEventListener('input', calculatePreview);
            calculatePreview();
        }, 50);
    }

    function handleCompleteRun(prodNumber) {
        if (confirm(`Apakah pengerjaan produksi ${prodNumber} sudah selesai sepenuhnya dan siap dimasukkan ke gudang produk jadi?`)) {
            State.updateProductionStatus(prodNumber, 'Selesai');
            draw();
            App.updateStockAlertBadge();
        }
    }

    draw();
}
