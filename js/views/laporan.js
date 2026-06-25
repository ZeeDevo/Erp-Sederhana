// ----------------------------------------------------
// WoodCraft ERP - Laporan & Executive Report View Module
// ----------------------------------------------------

import * as State from '../state.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    let selectedReport = 'penjualan'; // default report type
    
    const formatIDR = (num) => 'Rp ' + num.toLocaleString('id-ID');

    function draw() {
        container.innerHTML = `
            <div class="card-main" style="margin-bottom: 20px;">
                <div class="card-header-actions" style="margin-bottom:0;">
                    <div style="display:flex; align-items:center; gap:15px;">
                        <h3 class="card-title"><i class="fa-solid fa-file-invoice text-primary"></i> Pilih Jenis Laporan Eksekutif:</h3>
                        <select id="report-type-select" class="form-control" style="width:220px; padding:6px 12px; font-weight:600;">
                            <option value="penjualan" ${selectedReport === 'penjualan' ? 'selected' : ''}>Laporan Analisis Penjualan</option>
                            <option value="stok" ${selectedReport === 'stok' ? 'selected' : ''}>Laporan Posisi Stok Gudang</option>
                            <option value="produksi" ${selectedReport === 'produksi' ? 'selected' : ''}>Laporan Kinerja Produksi</option>
                            <option value="keuangan" ${selectedReport === 'keuangan' ? 'selected' : ''}>Laporan Neraca Laba Rugi</option>
                        </select>
                    </div>
                    <div style="display:flex; gap:10px;">
                        <button id="btn-export-pdf" class="btn btn-primary btn-sm"><i class="fa-solid fa-file-pdf"></i> Cetak Laporan</button>
                        <button id="btn-export-csv" class="btn btn-secondary btn-sm"><i class="fa-solid fa-file-csv"></i> Ekspor CSV (Simulasi)</button>
                    </div>
                </div>
            </div>

            <!-- Report Printable Canvas -->
            <div class="card-main" id="report-print-area" style="background-color:white; border: 1px solid var(--border-color); padding: 40px;">
                <!-- Dynamically loaded report content -->
            </div>
        `;

        // Attach listeners
        container.querySelector('#report-type-select').addEventListener('change', (e) => {
            selectedReport = e.target.value;
            renderReportContent();
        });

        container.querySelector('#btn-export-pdf').addEventListener('click', () => {
            window.print();
        });

        container.querySelector('#btn-export-csv').addEventListener('click', () => {
            alert(`Ekspor data ${selectedReport.toUpperCase()} berhasil dikonversi ke format .csv! Browser Anda akan memulai pengunduhan file simulasi.`);
        });

        renderReportContent();
    }

    function renderReportContent() {
        const area = container.querySelector('#report-print-area');
        if (!area) return;

        const dateStr = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        let reportHTML = `
            <!-- Report Header Letterhead -->
            <div style="display:flex; justify-content:space-between; border-bottom: 3px double var(--text-title); padding-bottom: 20px; margin-bottom: 30px;">
                <div>
                    <h2 style="font-size:20px; font-weight:800; color:var(--primary);"><i class="fa-solid fa-couch"></i> WOODCRAFT FURNITURE ERP</h2>
                    <p style="font-size:11px; color:var(--text-muted); margin-top:5px;">
                        Kawasan Industri Mangkang Blok C/15, Semarang Barat<br>
                        Telp: (024) 7654321 | report@woodcraft.co.id
                    </p>
                </div>
                <div style="text-align:right;">
                    <h3 style="font-size:16px; font-weight:700; text-transform:uppercase;">${getReportTitle()}</h3>
                    <p style="font-size:11px; color:var(--text-muted); margin-top:5px;">Tanggal Laporan: ${dateStr}</p>
                    <p style="font-size:10px; color:var(--text-muted);">Dicetak oleh: ${State.getCurrentUser()?.name || 'Sistem'}</p>
                </div>
            </div>
        `;

        if (selectedReport === 'penjualan') {
            reportHTML += getSalesReportHTML();
        } else if (selectedReport === 'stok') {
            reportHTML += getStockReportHTML();
        } else if (selectedReport === 'produksi') {
            reportHTML += getProductionReportHTML();
        } else if (selectedReport === 'keuangan') {
            reportHTML += getFinanceReportHTML();
        }

        // Signature area at the bottom of the report
        reportHTML += `
            <div style="margin-top: 50px; display:flex; justify-content:space-between; font-size:12px;">
                <div style="width:200px; text-align:center;">
                    <p>Disiapkan Oleh,</p>
                    <div style="height:70px;"></div>
                    <p style="border-top: 1px solid var(--text-title); font-weight:700; padding-top:5px;">${State.getCurrentUser()?.name || 'Staf ERP'}</p>
                    <p style="color:var(--text-muted); font-size:11px; text-transform:capitalize;">${State.getCurrentUser()?.role || 'User'}</p>
                </div>
                <div style="width:200px; text-align:center;">
                    <p>Menyetujui, (Pemilik)</p>
                    <div style="height:70px;"></div>
                    <p style="border-top: 1px solid var(--text-title); font-weight:700; padding-top:5px;">Bapak Haryanto</p>
                    <p style="color:var(--text-muted); font-size:11px;">Direktur Utama / Owner</p>
                </div>
            </div>
        `;

        area.innerHTML = reportHTML;
    }

    function getReportTitle() {
        switch(selectedReport) {
            case 'penjualan': return 'Laporan Transaksi & Analisis Penjualan';
            case 'stok': return 'Laporan Posisi Stok Gudang';
            case 'produksi': return 'Laporan Kinerja Manufaktur & Produksi';
            case 'keuangan': return 'Laporan Posisi Keuangan & Laba Rugi';
            default: return 'Laporan ERP';
        }
    }

    // 1. SALES REPORT BUILDER
    function getSalesReportHTML() {
        const sales = State.getSales();
        const customers = State.getCustomers();
        const products = State.getProducts();

        const totalGrossRevenue = sales.reduce((sum, s) => sum + s.subtotal, 0);
        const totalTaxPaid = sales.reduce((sum, s) => sum + s.tax, 0);
        const totalDiscounts = sales.reduce((sum, s) => sum + s.discount, 0);
        const totalNetSales = sales.reduce((sum, s) => sum + s.total, 0);
        const avgOrder = sales.length > 0 ? (totalNetSales / sales.length) : 0;

        return `
            <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:15px; margin-bottom:30px; text-align:center;">
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Volume Penjualan</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px;">${sales.length} Invoice</div>
                </div>
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Pendapatan Kotor</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--primary);">${formatIDR(totalGrossRevenue)}</div>
                </div>
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Potongan Diskon</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--danger);">${formatIDR(totalDiscounts)}</div>
                </div>
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Rata-Rata per Transaksi</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px;">${formatIDR(avgOrder)}</div>
                </div>
            </div>

            <h4 style="font-size:13px; border-left:4px solid var(--primary); padding-left:10px; margin-bottom:15px;">RINCIAN TRANSAKSI PENJUALAN</h4>
            <table class="table-modern" style="width:100%; border-collapse:collapse; font-size:11.5px; margin-bottom:30px;">
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); background-color:var(--bg-main);">
                        <th style="padding:10px;">No Invoice</th>
                        <th style="padding:10px;">Tanggal</th>
                        <th style="padding:10px;">Pelanggan</th>
                        <th style="padding:10px;">Produk Furniture</th>
                        <th style="padding:10px; text-align:right;">Subtotal</th>
                        <th style="padding:10px; text-align:right;">PPN (11%)</th>
                        <th style="padding:10px; text-align:right;">Total Tagihan</th>
                    </tr>
                </thead>
                <tbody>
                    ${sales.map(s => {
                        const cust = customers.find(c => c.id === s.customerId)?.name || 'Pelanggan Umum';
                        const itemsStr = s.items.map(item => {
                            const pName = products.find(p => p.code === item.productCode)?.name || item.productCode;
                            return `${pName} (x${item.quantity})`;
                        }).join(', ');
                        
                        return `
                            <tr style="border-bottom:1px solid var(--border-color);">
                                <td style="padding:12px 10px;"><strong>${s.trxNumber}</strong></td>
                                <td style="padding:12px 10px;">${s.date}</td>
                                <td style="padding:12px 10px;"><strong>${cust}</strong></td>
                                <td style="padding:12px 10px; color:var(--text-muted); max-width:250px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${itemsStr}</td>
                                <td style="padding:12px 10px; text-align:right;">${formatIDR(s.subtotal)}</td>
                                <td style="padding:12px 10px; text-align:right;">${formatIDR(s.tax)}</td>
                                <td style="padding:12px 10px; text-align:right; font-weight:700;">${formatIDR(s.total)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }

    // 2. STOCK REPORT BUILDER
    function getStockReportHTML() {
        const materials = State.getMaterials();
        const products = State.getProducts();
        
        const lowMaterials = State.getLowStockMaterials();
        const lowProducts = products.filter(p => p.stock <= 5);

        return `
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-bottom:35px;">
                <div style="border:1px solid var(--border-color); padding:15px; border-radius:var(--radius-md); background-color:var(--bg-main);">
                    <h4 style="font-size:12px; margin-bottom:8px; font-weight:700;"><i class="fa-solid fa-warehouse"></i> Status Bahan Baku</h4>
                    <p style="font-size:12px;">Total Jenis Bahan: <strong>${materials.length} item</strong></p>
                    <p style="font-size:12px; color:${lowMaterials.length > 0 ? 'var(--danger)' : 'var(--success)'}; font-weight:600;">
                        Bahan dibawah batas minimum: <strong>${lowMaterials.length} item</strong>
                    </p>
                </div>
                <div style="border:1px solid var(--border-color); padding:15px; border-radius:var(--radius-md); background-color:var(--bg-main);">
                    <h4 style="font-size:12px; margin-bottom:8px; font-weight:700;"><i class="fa-solid fa-couch"></i> Status Furniture Jadi</h4>
                    <p style="font-size:12px;">Total Model Furniture: <strong>${products.length} model</strong></p>
                    <p style="font-size:12px; color:${lowProducts.length > 0 ? 'var(--warning)' : 'var(--success)'}; font-weight:600;">
                        Model dengan stok menipis (&le; 5): <strong>${lowProducts.length} model</strong>
                    </p>
                </div>
            </div>

            <!-- Raw Materials stock sheet -->
            <h4 style="font-size:13px; border-left:4px solid var(--primary); padding-left:10px; margin-bottom:15px;">POSISI STOK BAHAN BAKU GUDANG A</h4>
            <table class="table-modern" style="width:100%; border-collapse:collapse; font-size:11.5px; margin-bottom:35px;">
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); background-color:var(--bg-main);">
                        <th style="padding:10px;">Kode</th>
                        <th style="padding:10px;">Nama Bahan Baku</th>
                        <th style="padding:10px; text-align:right;">Stok Saat Ini</th>
                        <th style="padding:10px; text-align:right;">Batas Minimum</th>
                        <th style="padding:10px;">Satuan</th>
                        <th style="padding:10px; text-align:right;">Harga Beli Standar</th>
                        <th style="padding:10px;">Status Gudang</th>
                    </tr>
                </thead>
                <tbody>
                    ${materials.map(m => {
                        const isLow = m.stock <= m.minStock;
                        return `
                            <tr style="border-bottom:1px solid var(--border-color);">
                                <td style="padding:10px;">${m.code}</td>
                                <td style="padding:10px;"><strong>${m.name}</strong></td>
                                <td style="padding:10px; text-align:right; font-weight:700; color:${isLow ? 'var(--danger)' : 'var(--text-title)'}">${m.stock.toFixed(2)}</td>
                                <td style="padding:10px; text-align:right;">${m.minStock.toFixed(2)}</td>
                                <td style="padding:10px;">${m.unit}</td>
                                <td style="padding:10px; text-align:right;">${formatIDR(m.price)}</td>
                                <td style="padding:10px;"><span class="badge ${isLow ? 'badge-danger' : 'badge-success'}">${isLow ? 'Restock Segera' : 'Aman'}</span></td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>

            <!-- Products stock sheet -->
            <h4 style="font-size:13px; border-left:4px solid var(--primary); padding-left:10px; margin-bottom:15px;">POSISI STOK FURNITURE JADI GUDANG B</h4>
            <table class="table-modern" style="width:100%; border-collapse:collapse; font-size:11.5px; margin-bottom:30px;">
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); background-color:var(--bg-main);">
                        <th style="padding:10px;">Kode Produk</th>
                        <th style="padding:10px;">Model Furniture</th>
                        <th style="padding:10px;">Kategori</th>
                        <th style="padding:10px; text-align:right;">Stok Gudang</th>
                        <th style="padding:10px; text-align:right;">Harga Jual Standard</th>
                        <th style="padding:10px; text-align:right;">Total Valuasi Nilai Stok</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(p => `
                        <tr style="border-bottom:1px solid var(--border-color);">
                            <td style="padding:10px;">${p.code}</td>
                            <td style="padding:10px;"><strong>${p.name}</strong></td>
                            <td style="padding:10px;"><span class="badge badge-info">${p.category}</span></td>
                            <td style="padding:10px; text-align:right; font-weight:700;">${p.stock} Unit</td>
                            <td style="padding:10px; text-align:right;">${formatIDR(p.price)}</td>
                            <td style="padding:10px; text-align:right; font-weight:700;">${formatIDR(p.stock * p.price)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    // 3. PRODUCTION REPORT BUILDER
    function getProductionReportHTML() {
        const production = State.getProductionRuns();
        const products = State.getProducts();

        const completed = production.filter(r => r.status === 'Selesai');
        const inProgress = production.filter(r => r.status === 'Dalam Proses');
        
        const totalCompletedUnits = completed.reduce((sum, r) => sum + r.quantity, 0);
        const totalOverheadCost = production.reduce((sum, r) => sum + r.overheadCost, 0);

        return `
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:15px; margin-bottom:30px; text-align:center;">
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Siklus Produksi Selesai</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--success);">${completed.length} Batch (${totalCompletedUnits} Unit Furniture)</div>
                </div>
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Dalam Pengerjaan</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--warning);">${inProgress.length} Batch</div>
                </div>
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Total Biaya Manufaktur</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--primary);">${formatIDR(totalOverheadCost)}</div>
                </div>
            </div>

            <h4 style="font-size:13px; border-left:4px solid var(--primary); padding-left:10px; margin-bottom:15px;">RIWAYAT MANUFAKTUR FURNITURE</h4>
            <table class="table-modern" style="width:100%; border-collapse:collapse; font-size:11.5px; margin-bottom:30px;">
                <thead>
                    <tr style="border-bottom: 2px solid var(--border-color); background-color:var(--bg-main);">
                        <th style="padding:10px;">No Batch</th>
                        <th style="padding:10px;">Tanggal</th>
                        <th style="padding:10px;">Furniture Diproduksi</th>
                        <th style="padding:10px; text-align:right;">Jumlah Output</th>
                        <th style="padding:10px; text-align:right;">Biaya Overhead</th>
                        <th style="padding:10px;">Status Produksi</th>
                    </tr>
                </thead>
                <tbody>
                    ${production.map(r => {
                        const prod = products.find(p => p.code === r.productCode);
                        return `
                            <tr style="border-bottom:1px solid var(--border-color);">
                                <td style="padding:12px 10px;"><strong>${r.prodNumber}</strong></td>
                                <td style="padding:12px 10px;">${r.date}</td>
                                <td style="padding:12px 10px;"><strong>${prod ? prod.name : r.productCode}</strong></td>
                                <td style="padding:12px 10px; text-align:right; font-weight:700;">${r.quantity} Unit</td>
                                <td style="padding:12px 10px; text-align:right;">${formatIDR(r.overheadCost)}</td>
                                <td style="padding:12px 10px;"><span class="badge ${r.status === 'Selesai' ? 'badge-success' : 'badge-warning'}">${r.status}</span></td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }

    // 4. FINANCIAL REPORT BUILDER
    function getFinanceReportHTML() {
        const pl = State.getProfitLossStatement();
        const cashFlows = State.getFinanceExpenses();
        const sales = State.getSales();

        return `
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:15px; margin-bottom:35px; text-align:center;">
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">Pendapatan Bruto</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--success);">${formatIDR(pl.revenues)}</div>
                </div>
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md);">
                    <div style="font-size:11px; color:var(--text-muted); text-transform:uppercase;">HPP & Beban Operasional</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--danger);">${formatIDR(pl.totalExpenses)}</div>
                </div>
                <div style="border: 1px solid var(--border-color); padding:15px; border-radius:var(--radius-md); background-color: var(--primary-light);">
                    <div style="font-size:11px; color:var(--primary); text-transform:uppercase; font-weight:700;">Laba Bersih</div>
                    <div style="font-size:18px; font-weight:800; margin-top:5px; color:var(--primary);">${formatIDR(pl.netProfit)}</div>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:30px;">
                <div>
                    <h4 style="font-size:13px; border-left:4px solid var(--primary); padding-left:10px; margin-bottom:15px; text-transform:uppercase;">Struktur Pendapatan & Pengeluaran</h4>
                    
                    <div style="border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow:hidden; font-size:12px;">
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; background-color:var(--bg-main); font-weight:700;"><span>Uraian POS Akuntansi</span><span>Jumlah Nominal</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; border-bottom:1px dashed var(--border-color);"><span>Pendapatan Jual Furniture</span><span style="font-weight:600; color:var(--success);">${formatIDR(pl.revenues)}</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; border-bottom:1px dashed var(--border-color);"><span>Pembelian Bahan Baku (HPP)</span><span style="font-weight:600; color:var(--danger);">${formatIDR(pl.materialPurchases)}</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; border-bottom:1px dashed var(--border-color);"><span>Overhead Produksi (Manufaktur)</span><span style="font-weight:600; color:var(--danger);">${formatIDR(pl.productionOverhead)}</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; border-bottom:1px dashed var(--border-color);"><span>Gaji Karyawan Kantor</span><span style="font-weight:600; color:var(--danger);">${formatIDR(pl.salaryExpense)}</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; border-bottom:1px dashed var(--border-color);"><span>Sewa Kantor & Gudang</span><span style="font-weight:600; color:var(--danger);">${formatIDR(pl.rentExpense)}</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; border-bottom:1px dashed var(--border-color);"><span>Utilitas Listrik/Air/Internet</span><span style="font-weight:600; color:var(--danger);">${formatIDR(pl.utilityExpense)}</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; border-bottom:1px solid var(--text-title);"><span>Operasional Operasional Umum</span><span style="font-weight:600; color:var(--danger);">${formatIDR(pl.otherExpense)}</span></div>
                        <div style="display:flex; justify-content:space-between; padding:10px 15px; font-weight:800; background-color:var(--primary-light); color:var(--primary);"><span>LABA BERSIH BERJALAN</span><span>${formatIDR(pl.netProfit)}</span></div>
                    </div>
                </div>

                <div>
                    <h4 style="font-size:13px; border-left:4px solid var(--primary); padding-left:10px; margin-bottom:15px; text-transform:uppercase;">Alokasi Rasio Pengeluaran</h4>
                    <p style="font-size:11px; color:var(--text-muted); margin-bottom:15px;">
                        Rincian persentase pembagian pos pengeluaran modal berjalan bulan ini:
                    </p>
                    <ul style="list-style:none; font-size:12px; display:flex; flex-direction:column; gap:10px;">
                        ${Object.entries({
                            'Bahan Baku': pl.materialPurchases,
                            'Manufaktur': pl.productionOverhead,
                            'Gaji Karyawan': pl.salaryExpense,
                            'Sewa Tempat': pl.rentExpense,
                            'Utilitas': pl.utilityExpense,
                            'Lain-lain': pl.otherExpense
                        }).map(([label, val]) => {
                            const pct = pl.totalExpenses > 0 ? ((val / pl.totalExpenses) * 100) : 0;
                            return `
                                <li>
                                    <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                                        <span><strong>${label}</strong></span>
                                        <span>${pct.toFixed(1)}% (${formatIDR(val)})</span>
                                    </div>
                                    <div style="height:6px; background-color:var(--bg-main); border-radius:3px; overflow:hidden;">
                                        <div style="height:100%; width:${pct}%; background-color:var(--primary); border-radius:3px;"></div>
                                    </div>
                                </li>
                            `;
                        }).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    draw();
}
