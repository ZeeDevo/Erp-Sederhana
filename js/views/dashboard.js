// ----------------------------------------------------
// WoodCraft ERP - Dashboard View Module
// ----------------------------------------------------

import * as State from '../state.js';

let salesChartInstance = null;
let stockChartInstance = null;

export function render(containerId) {
    const container = document.getElementById(containerId);
    
    // Fetch data
    const products = State.getProducts();
    const suppliers = State.getSuppliers();
    const customers = State.getCustomers();
    const sales = State.getSales();
    const materials = State.getMaterials();
    const lowStock = State.getLowStockMaterials();
    
    // Calculate stats
    const totalProducts = products.length;
    const totalSuppliers = suppliers.length;
    const totalCustomers = customers.length;
    const totalSalesCount = sales.length;
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    
    // Format currency
    const formatIDR = (num) => 'Rp ' + num.toLocaleString('id-ID');

    // Build UI template
    let html = `
        <!-- Top Statistics Cards Grid -->
        <div class="grid-stats">
            <div class="card-stat">
                <div class="stat-info">
                    <h3>Total Produk Jadi</h3>
                    <div class="stat-value">${totalProducts}</div>
                    <span class="stat-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> Terkatalog</span>
                </div>
                <div class="stat-icon primary">
                    <i class="fa-solid fa-couch"></i>
                </div>
            </div>
            
            <div class="card-stat">
                <div class="stat-info">
                    <h3>Total Supplier</h3>
                    <div class="stat-value">${totalSuppliers}</div>
                    <span class="stat-trend trend-up"><i class="fa-solid fa-truck-ramp-box"></i> Aktif</span>
                </div>
                <div class="stat-icon info">
                    <i class="fa-solid fa-truck-field"></i>
                </div>
            </div>
            
            <div class="card-stat">
                <div class="stat-info">
                    <h3>Total Pelanggan</h3>
                    <div class="stat-value">${totalCustomers}</div>
                    <span class="stat-trend trend-up"><i class="fa-solid fa-users"></i> Terdaftar</span>
                </div>
                <div class="stat-icon success">
                    <i class="fa-solid fa-user-tag"></i>
                </div>
            </div>
            
            <div class="card-stat">
                <div class="stat-info">
                    <h3>Pendapatan Kotor</h3>
                    <div class="stat-value" style="font-size:20px; margin-top:5px;">${formatIDR(totalRevenue)}</div>
                    <span class="stat-trend trend-up"><i class="fa-solid fa-arrow-trend-up"></i> ${totalSalesCount} Transaksi</span>
                </div>
                <div class="stat-icon warning">
                    <i class="fa-solid fa-money-bill-trend-up"></i>
                </div>
            </div>
        </div>

        <!-- Warning Alert for Low Stock Materials (Visible on Dashboard) -->
        ${lowStock.length > 0 ? `
        <div class="low-stock-alert-box">
            <div class="low-stock-content">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <div>
                    <strong>Peringatan Stok Minimum!</strong> Ada <span>${lowStock.length}</span> bahan baku yang berada di bawah batas minimum persediaan.
                </div>
            </div>
            <a href="#inventory" class="btn btn-danger btn-sm">Lihat Detail <i class="fa-solid fa-arrow-right"></i></a>
        </div>
        ` : ''}

        <!-- Charts Section -->
        <div class="dashboard-grid-charts">
            <!-- Left Chart: Revenue Trend -->
            <div class="card-main">
                <div class="card-header-actions">
                    <h3 class="card-title"><i class="fa-solid fa-chart-line text-primary"></i> Tren Penjualan & Keuangan</h3>
                    <span class="badge badge-info">Semester I - 2026</span>
                </div>
                <div class="chart-wrapper">
                    <canvas id="salesChart"></canvas>
                </div>
            </div>

            <!-- Right Chart: Stock Distribution -->
            <div class="card-main">
                <div class="card-header-actions">
                    <h3 class="card-title"><i class="fa-solid fa-chart-bar text-warning"></i> Level Bahan Baku Utama</h3>
                </div>
                <div class="chart-wrapper">
                    <canvas id="stockChart"></canvas>
                </div>
            </div>
        </div>

        <!-- Recent Activities & Low Stock Table -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px;">
            <!-- Recent Sales Orders -->
            <div class="card-main">
                <div class="card-header-actions">
                    <h3 class="card-title"><i class="fa-solid fa-receipt text-success"></i> Pesanan Penjualan Terbaru</h3>
                    <a href="#penjualan" class="btn btn-secondary btn-sm">Kelola</a>
                </div>
                <div class="table-responsive">
                    <table class="table-modern" style="font-size:12px;">
                        <thead>
                            <tr>
                                <th>No. Invoice</th>
                                <th>Pelanggan</th>
                                <th>Tanggal</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${sales.length === 0 ? `<tr><td colspan="4" style="text-align:center;">Belum ada penjualan</td></tr>` : 
                              sales.slice(-4).reverse().map(s => {
                                  const custName = customers.find(c => c.id === s.customerId)?.name || s.customerId;
                                  return `
                                    <tr>
                                        <td><strong>${s.trxNumber}</strong></td>
                                        <td>${custName}</td>
                                        <td>${s.date}</td>
                                        <td><strong>${formatIDR(s.total)}</strong></td>
                                    </tr>
                                  `;
                              }).join('')
                            }
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Material Low Stock Notification List -->
            <div class="card-main">
                <div class="card-header-actions">
                    <h3 class="card-title"><i class="fa-solid fa-battery-quarter text-danger"></i> Monitor Batas Minimum Bahan Baku</h3>
                    <a href="#inventory" class="btn btn-secondary btn-sm">Ke Gudang</a>
                </div>
                <div class="table-responsive">
                    <table class="table-modern" style="font-size:12px;">
                        <thead>
                            <tr>
                                <th>Bahan Baku</th>
                                <th>Stok Saat Ini</th>
                                <th>Batas Min</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${materials.slice(0, 4).map(m => {
                                const isLow = m.stock <= m.minStock;
                                return `
                                    <tr>
                                        <td><strong>${m.name}</strong></td>
                                        <td>${m.stock} ${m.unit}</td>
                                        <td>${m.minStock} ${m.unit}</td>
                                        <td>
                                            <span class="badge ${isLow ? 'badge-danger' : 'badge-success'}">
                                                ${isLow ? 'Stok Rendah' : 'Aman'}
                                            </span>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Initialize Charts after HTML is mounted
    setTimeout(() => {
        initSalesChart(sales);
        initStockChart(materials);
    }, 50);
}

function initSalesChart(salesData) {
    const ctx = document.getElementById('salesChart')?.getContext('2d');
    if (!ctx) return;

    if (salesChartInstance) {
        salesChartInstance.destroy();
    }

    // Process sales to get monthly simulated totals for demo
    // We will place current invoices into "Juni"
    const currentJuneSales = salesData.reduce((sum, s) => sum + s.total, 0);

    const labels = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni (Berjalan)'];
    const revenueData = [12000000, 18500000, 15000000, 24000000, 29000000, currentJuneSales];
    const expenseData = [9500000, 13000000, 11000000, 18000000, 21000000, State.getProfitLossStatement().totalExpenses];

    salesChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Pendapatan (Rp)',
                    data: revenueData,
                    backgroundColor: 'rgba(37, 99, 235, 0.85)',
                    borderColor: 'rgb(37, 99, 235)',
                    borderWidth: 1,
                    borderRadius: 4
                },
                {
                    label: 'Pengeluaran/HPP (Rp)',
                    data: expenseData,
                    backgroundColor: 'rgba(245, 158, 11, 0.85)',
                    borderColor: 'rgb(245, 158, 11)',
                    borderWidth: 1,
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { font: { family: 'Inter', size: 11 } }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'Rp ' + (value / 1000000) + 'M';
                        }
                    }
                }
            }
        }
    });
}

function initStockChart(materialsData) {
    const ctx = document.getElementById('stockChart')?.getContext('2d');
    if (!ctx) return;

    if (stockChartInstance) {
        stockChartInstance.destroy();
    }

    // Horizontal bar chart showing materials current stock and their minimum limits
    const materialNames = materialsData.map(m => m.name.substring(0, 18) + (m.name.length > 18 ? '..' : ''));
    const currentStocks = materialsData.map(m => m.stock);
    const minStocks = materialsData.map(m => m.minStock);

    stockChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: materialNames,
            datasets: [
                {
                    label: 'Stok Tersedia',
                    data: currentStocks,
                    backgroundColor: materialsData.map(m => m.stock <= m.minStock ? 'rgba(239, 68, 68, 0.8)' : 'rgba(16, 185, 129, 0.8)'),
                    borderColor: materialsData.map(m => m.stock <= m.minStock ? 'rgb(239, 68, 68)' : 'rgb(16, 185, 129)'),
                    borderWidth: 1,
                    borderRadius: 3
                },
                {
                    label: 'Stok Minimum',
                    data: minStocks,
                    type: 'line',
                    borderColor: 'rgba(239, 68, 68, 0.5)',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    pointStyle: 'circle',
                    pointRadius: 4
                }
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { font: { family: 'Inter', size: 11 } }
                }
            },
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}
