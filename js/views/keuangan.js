// ----------------------------------------------------
// WoodCraft ERP - Keuangan & Laba Rugi View Module
// ----------------------------------------------------

import * as State from '../state.js';
import * as App from '../app.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    const formatIDR = (num) => 'Rp ' + num.toLocaleString('id-ID');

    function draw() {
        // Fetch financial data
        const pl = State.getProfitLossStatement();
        const sales = State.getSales();
        const expenses = State.getFinanceExpenses();
        
        // Assemble all transactions (Sales as Income, Expenses as Expenditures)
        const journal = [];
        
        sales.forEach(s => {
            journal.push({
                date: s.date,
                description: `Pendapatan Penjualan Furniture (Inv: ${s.trxNumber})`,
                category: 'Penjualan',
                type: 'Pemasukan',
                amount: s.subtotal // Gross revenue before tax for P&L alignment
            });
        });
        
        expenses.forEach(e => {
            journal.push({
                date: e.date,
                description: e.description,
                category: e.category,
                type: 'Pengeluaran',
                amount: e.amount
            });
        });
        
        // Sort journal by date descending
        journal.sort((a, b) => new Date(b.date) - new Date(a.date));

        container.innerHTML = `
            <!-- Top Summary Cards -->
            <div class="grid-stats">
                <div class="card-stat">
                    <div class="stat-info">
                        <h3>Total Pendapatan Jual</h3>
                        <div class="stat-value text-success">${formatIDR(pl.revenues)}</div>
                        <span class="stat-trend trend-up"><i class="fa-solid fa-circle-arrow-up"></i> Bruto</span>
                    </div>
                    <div class="stat-icon success">
                        <i class="fa-solid fa-arrow-up-right-from-square"></i>
                    </div>
                </div>

                <div class="card-stat">
                    <div class="stat-info">
                        <h3>Total Pengeluaran</h3>
                        <div class="stat-value text-danger">${formatIDR(pl.totalExpenses)}</div>
                        <span class="stat-trend trend-down"><i class="fa-solid fa-circle-arrow-down"></i> HPP & Ops</span>
                    </div>
                    <div class="stat-icon danger">
                        <i class="fa-solid fa-arrow-down-left-from-square"></i>
                    </div>
                </div>

                <div class="card-stat">
                    <div class="stat-info">
                        <h3>Laba Bersih Real-Time</h3>
                        <div class="stat-value ${pl.netProfit >= 0 ? 'text-primary' : 'text-danger'}">${formatIDR(pl.netProfit)}</div>
                        <span class="stat-trend ${pl.netProfit >= 0 ? 'trend-up' : 'trend-down'}">
                            <i class="fa-solid ${pl.netProfit >= 0 ? 'fa-face-smile' : 'fa-face-frown'}"></i> 
                            ${pl.netProfit >= 0 ? 'Profit' : 'Rugi'}
                        </span>
                    </div>
                    <div class="stat-icon ${pl.netProfit >= 0 ? 'primary' : 'danger'}">
                        <i class="fa-solid fa-wallet"></i>
                    </div>
                </div>
            </div>

            <!-- Two Column Layout: Journal Ledger and P&L Report -->
            <div style="display:grid; grid-template-columns: 3fr 2fr; gap: 25px; align-items:start;">
                
                <!-- Left: Jurnal Arus Kas -->
                <div class="card-main">
                    <div class="card-header-actions">
                        <h3 class="card-title"><i class="fa-solid fa-file-invoice-dollar text-primary"></i> Jurnal Transaksi Arus Kas</h3>
                        <button id="btn-add-expense" class="btn btn-danger">
                            <i class="fa-solid fa-file-signature"></i> Catat Pengeluaran Ops
                        </button>
                    </div>

                    <div class="table-responsive" style="max-height: 550px; overflow-y:auto;">
                        <table class="table-modern" style="font-size:12.5px;">
                            <thead>
                                <tr>
                                    <th>Tanggal</th>
                                    <th>Keterangan Transaksi</th>
                                    <th>Kategori</th>
                                    <th>Jenis</th>
                                    <th style="text-align:right;">Nominal</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${journal.length === 0 ? `<tr><td colspan="5" style="text-align:center;">Belum ada riwayat transaksi</td></tr>` : 
                                    journal.map(j => `
                                        <tr>
                                            <td>${j.date}</td>
                                            <td><strong>${j.description}</strong></td>
                                            <td><span class="badge badge-info">${j.category}</span></td>
                                            <td>
                                                <span class="badge ${j.type === 'Pemasukan' ? 'badge-success' : 'badge-danger'}">
                                                    ${j.type}
                                                </span>
                                            </td>
                                            <td style="text-align:right; font-weight:700; color:${j.type === 'Pemasukan' ? 'var(--success)' : 'var(--danger)'}">
                                                ${j.type === 'Pemasukan' ? '+' : '-'}${formatIDR(j.amount)}
                                            </td>
                                        </tr>
                                    `).join('')
                                }
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Right: Laporan Laba Rugi (P&L Statement) -->
                <div class="card-main">
                    <h3 class="card-title" style="margin-bottom:20px;"><i class="fa-solid fa-scale-balanced text-warning"></i> Laporan Laba Rugi (Real-Time)</h3>
                    
                    <div class="finance-statement">
                        <!-- Pendapatan Section -->
                        <div class="statement-row level-0">
                            <span>I. PENDAPATAN</span>
                            <span></span>
                        </div>
                        <div class="statement-row level-1">
                            <span>Pendapatan Penjualan Furniture</span>
                            <span>${formatIDR(pl.revenues)}</span>
                        </div>
                        
                        <!-- Pengeluaran HPP Section -->
                        <div class="statement-row level-0" style="margin-top:10px;">
                            <span>II. BIAYA PRODUKSI & HPP</span>
                            <span></span>
                        </div>
                        <div class="statement-row level-1">
                            <span>Pembelian Bahan Baku</span>
                            <span>${formatIDR(pl.materialPurchases)}</span>
                        </div>
                        <div class="statement-row level-1">
                            <span>Biaya Overhead Produksi (Labor/Ops)</span>
                            <span>${formatIDR(pl.productionOverhead)}</span>
                        </div>
                        
                        <!-- Biaya Operasional Section -->
                        <div class="statement-row level-0" style="margin-top:10px;">
                            <span>III. BIAYA OPERASIONAL (OPEX)</span>
                            <span></span>
                        </div>
                        <div class="statement-row level-1">
                            <span>Gaji & Tunjangan Karyawan</span>
                            <span>${formatIDR(pl.salaryExpense)}</span>
                        </div>
                        <div class="statement-row level-1">
                            <span>Sewa Kantor / Gudang</span>
                            <span>${formatIDR(pl.rentExpense)}</span>
                        </div>
                        <div class="statement-row level-1">
                            <span>Utilitas (Listrik, Air, Internet)</span>
                            <span>${formatIDR(pl.utilityExpense)}</span>
                        </div>
                        <div class="statement-row level-1">
                            <span>Operasional Umum Lainnya</span>
                            <span>${formatIDR(pl.otherExpense)}</span>
                        </div>

                        <!-- Total Expense -->
                        <div class="statement-row level-0" style="margin-top:15px; border-top: 1px solid var(--text-title); padding-top:15px;">
                            <span>TOTAL BIAYA & PENGELUARAN</span>
                            <span class="text-danger" style="font-weight:700;">(${formatIDR(pl.totalExpenses)})</span>
                        </div>

                        <!-- Net Profit -->
                        <div class="statement-row total-highlight" style="margin-top:10px;">
                            <span>LABA / RUGI BERSIH</span>
                            <span>${formatIDR(pl.netProfit)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add expense listener
        container.querySelector('#btn-add-expense').addEventListener('click', openAddExpenseModal);
    }

    function openAddExpenseModal() {
        const formHTML = `
            <form id="expense-form" style="display:flex; flex-direction:column; gap:15px;">
                <div class="form-group">
                    <label for="exp-desc">Deskripsi Pengeluaran</label>
                    <input type="text" id="exp-desc" name="description" class="form-control" placeholder="Contoh: Pembelian Kertas & ATK Kantor" required>
                </div>
                <div class="form-group" style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
                    <div>
                        <label for="exp-cat">Kategori Biaya</label>
                        <select id="exp-cat" name="category" class="form-control" required>
                            <option value="Operasional">Operasional Umum</option>
                            <option value="Gaji">Gaji & Upah</option>
                            <option value="Sewa">Sewa & Kontrak</option>
                            <option value="Utilitas">Listrik / Air / Internet</option>
                        </select>
                    </div>
                    <div>
                        <label for="exp-amount">Nominal Pengeluaran (Rp)</label>
                        <input type="number" id="exp-amount" name="amount" class="form-control" min="1" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="exp-date">Tanggal Transaksi</label>
                    <input type="date" id="exp-date" name="date" class="form-control" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="modal-footer" style="margin: 20px -24px -24px -24px;">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Batal</button>
                    <button type="submit" class="btn btn-danger">Simpan Pengeluaran</button>
                </div>
            </form>
        `;

        App.openModal('Catat Pengeluaran Operasional', formHTML, (data) => {
            State.addOperationalExpense(data);
            App.closeModal();
            draw();
        });
    }

    draw();
}
