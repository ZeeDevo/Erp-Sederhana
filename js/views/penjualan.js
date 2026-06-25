// ----------------------------------------------------
// WoodCraft ERP - Sales Module (POS & Invoicing) View
// ----------------------------------------------------

import * as State from '../state.js';
import * as App from '../app.js';

export function render(containerId) {
    const container = document.getElementById(containerId);
    
    // POS Cart State
    let cart = []; // Array of { productCode, quantity, price }
    let selectedCustomerId = '';
    let discountAmount = 0;
    
    const formatIDR = (num) => 'Rp ' + num.toLocaleString('id-ID');

    function draw() {
        const products = State.getProducts();
        const customers = State.getCustomers();
        const sales = State.getSales();
        
        container.innerHTML = `
            <div style="display:flex; border-bottom: 2px solid var(--border-color); margin-bottom: 25px; gap: 5px;">
                <button id="tab-pos" class="btn btn-primary" style="border-bottom-left-radius:0; border-bottom-right-radius:0; padding:12px 20px;">
                    <i class="fa-solid fa-cash-register"></i> Input Penjualan Baru (POS)
                </button>
                <button id="tab-sales-history" class="btn btn-secondary" style="border-bottom-left-radius:0; border-bottom-right-radius:0; padding:12px 20px;">
                    <i class="fa-solid fa-receipt"></i> Riwayat Penjualan & Invoice
                </button>
            </div>

            <div id="sales-workspace">
                <!-- POS UI Layout -->
                <div class="pos-container" id="pos-ui">
                    <!-- Left: Product List Grid -->
                    <div>
                        <div class="card-main" style="margin-bottom:0; height:600px; display:flex; flex-direction:column;">
                            <div class="card-header-actions" style="margin-bottom:15px;">
                                <h3 class="card-title">Katalog Furniture Ready</h3>
                                <div class="search-box" style="max-width:200px;">
                                    <i class="fa-solid fa-magnifying-glass"></i>
                                    <input type="text" id="pos-search" placeholder="Cari furniture...">
                                </div>
                            </div>
                            
                            <div class="pos-products" id="pos-product-grid">
                                <!-- Products loaded here -->
                            </div>
                        </div>
                    </div>

                    <!-- Right: Shopping Cart Panel -->
                    <div class="pos-cart-panel">
                        <h3 class="card-title" style="margin-bottom:15px; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
                            <i class="fa-solid fa-shopping-cart text-primary"></i> Keranjang Belanja
                        </h3>
                        
                        <!-- Customer Selection -->
                        <div class="form-group" style="margin-bottom:15px;">
                            <label style="font-size:12px; margin-bottom:4px;">Pilih Pelanggan</label>
                            <select id="cart-customer" class="form-control" style="padding: 8px 12px;">
                                <option value="">-- Pelanggan Umum --</option>
                                ${customers.map(c => `<option value="${c.id}" ${c.id === selectedCustomerId ? 'selected' : ''}>${c.name}</option>`).join('')}
                            </select>
                        </div>

                        <!-- Cart Items List -->
                        <div class="cart-items-list" id="cart-items-container">
                            <!-- Cart rows here -->
                        </div>

                        <!-- Summary Calculation -->
                        <div class="pos-summary">
                            <div class="summary-row">
                                <span>Subtotal</span>
                                <span id="summary-subtotal">Rp 0</span>
                            </div>
                            <div class="summary-row">
                                <span>PPN (11%)</span>
                                <span id="summary-tax">Rp 0</span>
                            </div>
                            <div class="summary-row" style="align-items:center; margin-bottom:0;">
                                <span>Diskon (Rp)</span>
                                <input type="number" id="cart-discount" class="form-control" style="width:120px; padding:4px 8px; text-align:right;" value="${discountAmount}" min="0">
                            </div>
                            <div class="summary-row total">
                                <span>Total Tagihan</span>
                                <span id="summary-total">Rp 0</span>
                            </div>
                        </div>

                        <!-- Action Checkout -->
                        <button id="btn-checkout" class="btn btn-success btn-block" style="padding:12px;">
                            <i class="fa-solid fa-wallet"></i> Selesaikan Transaksi (Lunas)
                        </button>
                    </div>
                </div>

                <!-- Sales History UI (Initially Hidden) -->
                <div class="card-main hidden" id="history-ui">
                    <h3 class="card-title" style="margin-bottom:20px;">Daftar Transaksi Invoice Penjualan</h3>
                    <div class="table-responsive">
                        <table class="table-modern">
                            <thead>
                                <tr>
                                    <th>No. Invoice</th>
                                    <th>Tanggal</th>
                                    <th>Pelanggan</th>
                                    <th>Total Produk</th>
                                    <th>Total Bayar</th>
                                    <th>Status</th>
                                    <th>Cetak</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${sales.slice().reverse().map(s => {
                                    const cust = customers.find(c => c.id === s.customerId)?.name || 'Pelanggan Umum';
                                    const prodCount = s.items.reduce((sum, item) => sum + item.quantity, 0);
                                    return `
                                        <tr>
                                            <td><strong>${s.trxNumber}</strong></td>
                                            <td>${s.date}</td>
                                            <td><strong>${cust}</strong></td>
                                            <td>${prodCount} Item</td>
                                            <td><strong>${formatIDR(s.total)}</strong></td>
                                            <td><span class="badge badge-success">${s.status}</span></td>
                                            <td>
                                                <button class="btn btn-secondary btn-sm btn-print-invoice" data-id="${s.trxNumber}">
                                                    <i class="fa-solid fa-file-invoice"></i> Invoice
                                                </button>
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

        // Switch Tab UI Events
        const btnPOS = container.querySelector('#tab-pos');
        const btnHistory = container.querySelector('#tab-sales-history');
        const posUI = container.querySelector('#pos-ui');
        const historyUI = container.querySelector('#history-ui');
        
        btnPOS.addEventListener('click', () => {
            btnPOS.className = 'btn btn-primary';
            btnHistory.className = 'btn btn-secondary';
            posUI.classList.remove('hidden');
            historyUI.classList.add('hidden');
        });

        btnHistory.addEventListener('click', () => {
            btnPOS.className = 'btn btn-secondary';
            btnHistory.className = 'btn btn-primary';
            posUI.classList.add('hidden');
            historyUI.classList.remove('hidden');
        });

        // Search in POS catalog
        const posSearch = container.querySelector('#pos-search');
        posSearch.addEventListener('input', () => {
            renderProductGrid(posSearch.value.trim().toLowerCase());
        });

        // Cart Actions
        container.querySelector('#cart-customer').addEventListener('change', (e) => {
            selectedCustomerId = e.target.value;
        });

        container.querySelector('#cart-discount').addEventListener('input', (e) => {
            discountAmount = Math.max(0, parseInt(e.target.value, 10) || 0);
            updateCartSummary();
        });

        container.querySelector('#btn-checkout').addEventListener('click', handleCheckout);

        // Attach invoice printing
        container.querySelectorAll('.btn-print-invoice').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const trxNumber = e.currentTarget.getAttribute('data-id');
                openInvoiceModal(trxNumber);
            });
        });

        // Load Catalog & Cart summary
        renderProductGrid();
        updateCartSummary();
    }

    // Render POS Grid Products
    function renderProductGrid(filterQuery = '') {
        const grid = container.querySelector('#pos-product-grid');
        if (!grid) return;

        const products = State.getProducts().filter(p => {
            return p.name.toLowerCase().includes(filterQuery) || p.code.toLowerCase().includes(filterQuery);
        });

        if (products.length === 0) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:50px; color:var(--text-muted);">Tidak ada furniture yang cocok</div>`;
            return;
        }

        grid.innerHTML = products.map(p => `
            <div class="product-item-card" data-code="${p.code}">
                <div>
                    <div class="prod-category">${p.category}</div>
                    <div class="prod-name" title="${p.name}">${p.name}</div>
                </div>
                <div>
                    <div class="prod-price">${formatIDR(p.price)}</div>
                    <div class="prod-stock ${p.stock <= 3 ? 'text-danger' : 'text-muted'}" style="font-weight:600;">
                        Stok: ${p.stock} Unit
                    </div>
                </div>
            </div>
        `).join('');

        // Product Cards click
        grid.querySelectorAll('.product-item-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const code = e.currentTarget.getAttribute('data-code');
                addToCart(code);
            });
        });
    }

    // Add to Cart workflow
    function addToCart(productCode) {
        const product = State.getProducts().find(p => p.code === productCode);
        if (!product) return;
        
        if (product.stock <= 0) {
            alert(`Stok ${product.name} kosong! Silakan minta bagian produksi untuk memproduksi unit baru.`);
            return;
        }

        const existing = cart.find(item => item.productCode === productCode);
        if (existing) {
            if (existing.quantity >= product.stock) {
                alert(`Tidak dapat membeli lebih banyak dari stok yang tersedia (${product.stock} unit).`);
                return;
            }
            existing.quantity++;
        } else {
            cart.push({
                productCode,
                quantity: 1,
                price: product.price
            });
        }
        
        updateCartSummary();
    }

    // Update Cart calculation
    function updateCartSummary() {
        const cartContainer = container.querySelector('#cart-items-container');
        if (!cartContainer) return;

        const products = State.getProducts();

        if (cart.length === 0) {
            cartContainer.innerHTML = `<div style="text-align:center; padding:40px 0; color:var(--text-muted);"><i class="fa-solid fa-shopping-basket fa-2x" style="margin-bottom:10px;"></i><p>Keranjang kosong</p></div>`;
            container.querySelector('#summary-subtotal').textContent = 'Rp 0';
            container.querySelector('#summary-tax').textContent = 'Rp 0';
            container.querySelector('#summary-total').textContent = 'Rp 0';
            return;
        }

        let subtotal = 0;
        cartContainer.innerHTML = cart.map((item, idx) => {
            const prod = products.find(p => p.code === item.productCode);
            subtotal += item.quantity * item.price;
            
            return `
                <div class="cart-item">
                    <div class="cart-item-details">
                        <div class="cart-item-name">${prod ? prod.name : item.productCode}</div>
                        <div class="cart-item-price">${formatIDR(item.price)}</div>
                    </div>
                    <div class="cart-item-actions">
                        <button class="btn btn-secondary btn-sm btn-cart-dec" data-idx="${idx}" style="padding:2px 8px;"><i class="fa-solid fa-minus"></i></button>
                        <span class="cart-qty">${item.quantity}</span>
                        <button class="btn btn-secondary btn-sm btn-cart-inc" data-idx="${idx}" style="padding:2px 8px;"><i class="fa-solid fa-plus"></i></button>
                        <button class="btn btn-danger btn-sm btn-cart-del" data-idx="${idx}" style="padding:2px 8px; margin-left:5px;"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            `;
        }).join('');

        // Attach cart adjustments
        cartContainer.querySelectorAll('.btn-cart-dec').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
                if (cart[idx].quantity > 1) {
                    cart[idx].quantity--;
                } else {
                    cart.splice(idx, 1);
                }
                updateCartSummary();
            });
        });

        cartContainer.querySelectorAll('.btn-cart-inc').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
                const prod = products.find(p => p.code === cart[idx].productCode);
                if (cart[idx].quantity >= prod.stock) {
                    alert('Melebihi stok yang tersedia.');
                    return;
                }
                cart[idx].quantity++;
                updateCartSummary();
            });
        });

        cartContainer.querySelectorAll('.btn-cart-del').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
                cart.splice(idx, 1);
                updateCartSummary();
            });
        });

        // Totals
        const tax = Math.round(subtotal * 0.11);
        const total = subtotal + tax - discountAmount;
        
        container.querySelector('#summary-subtotal').textContent = formatIDR(subtotal);
        container.querySelector('#summary-tax').textContent = formatIDR(tax);
        container.querySelector('#summary-total').textContent = formatIDR(total);
    }

    // Checkout Logic
    function handleCheckout() {
        if (cart.length === 0) {
            alert('Keranjang belanja masih kosong.');
            return;
        }
        
        if (confirm('Apakah Anda yakin ingin menyimpan transaksi ini dan memotong stok furniture di gudang?')) {
            try {
                const newSale = State.addSalesOrder({
                    customerId: selectedCustomerId || 'Pelanggan Umum',
                    items: cart,
                    discount: discountAmount
                });
                
                // Clear cart
                cart = [];
                discountAmount = 0;
                selectedCustomerId = '';
                
                // Redraw POS
                draw();
                
                // Success modal and invoice printer
                openInvoiceModal(newSale.trxNumber);
            } catch (error) {
                alert(`Gagal Melakukan Checkout:\n${error.message}`);
            }
        }
    }

    // Modal view for printing Invoice
    function openInvoiceModal(trxNumber) {
        const sale = State.getSales().find(s => s.trxNumber === trxNumber);
        if (!sale) return;

        const customer = State.getCustomers().find(c => c.id === sale.customerId);
        const products = State.getProducts();

        const invoiceHTML = `
            <div class="invoice-container">
                <div class="invoice-header">
                    <div>
                        <div class="invoice-company-logo">
                            <i class="fa-solid fa-couch"></i> WoodCraft Furniture Ltd
                        </div>
                        <p style="font-size:11px; color:var(--text-muted); margin-top:5px;">
                            Kawasan Industri Mangkang, Semarang Barat<br>
                            Telp: (024) 7654321 | sales@woodcraft.co.id
                        </p>
                    </div>
                    <div class="invoice-meta-info">
                        <h2 style="color:var(--primary); font-size:22px; margin-bottom:5px;">INVOICE</h2>
                        <table style="font-size:11px; margin-left:auto;">
                            <tr><td>No. Invoice:</td><td><strong>${sale.trxNumber}</strong></td></tr>
                            <tr><td>Tanggal:</td><td>${sale.date}</td></tr>
                            <tr><td>Status:</td><td><span class="badge badge-success">Lunas</span></td></tr>
                        </table>
                    </div>
                </div>

                <div class="invoice-details">
                    <div>
                        <div class="invoice-billing-title">Pembeli / Instansi</div>
                        <p style="font-weight:700; font-size:13px; margin-bottom:3px;">${customer ? customer.name : 'Pelanggan Umum'}</p>
                        <p style="font-size:11px; color:var(--text-body);">
                            ${customer ? `${customer.address}<br>Telp: ${customer.phone}` : 'Transaksi Tunai Kasir POS'}
                        </p>
                    </div>
                    <div style="text-align:right;">
                        <div class="invoice-billing-title">Metode Pembayaran</div>
                        <p style="font-weight:700; font-size:12px;">Tunai / Cash Lunas</p>
                        <p style="font-size:11px; color:var(--text-muted); margin-top:5px;">Tanggal Jatuh Tempo: Hari Ini</p>
                    </div>
                </div>

                <table class="invoice-table">
                    <thead>
                        <tr>
                            <th>Kode</th>
                            <th>Nama Furniture</th>
                            <th style="text-align:right;">Harga Satuan</th>
                            <th style="text-align:center;">Qty</th>
                            <th style="text-align:right;">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sale.items.map(item => {
                            const prod = products.find(p => p.code === item.productCode);
                            return `
                                <tr>
                                    <td>${item.productCode}</td>
                                    <td><strong>${prod ? prod.name : item.productCode}</strong></td>
                                    <td style="text-align:right;">${formatIDR(item.price)}</td>
                                    <td style="text-align:center;">${item.quantity}</td>
                                    <td style="text-align:right;"><strong>${formatIDR(item.quantity * item.price)}</strong></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>

                <div class="invoice-total-summary">
                    <div class="invoice-total-box">
                        <table style="width:100%; border-collapse:collapse; font-size:13px;">
                            <tr style="border-bottom:1px solid var(--border-color);"><td style="padding:6px 0;">Subtotal:</td><td style="text-align:right; font-weight:600;">${formatIDR(sale.subtotal)}</td></tr>
                            <tr style="border-bottom:1px solid var(--border-color);"><td style="padding:6px 0;">PPN (11%):</td><td style="text-align:right; font-weight:600;">${formatIDR(sale.tax)}</td></tr>
                            ${sale.discount > 0 ? `<tr style="border-bottom:1px solid var(--border-color); color:var(--danger);"><td style="padding:6px 0;">Diskon:</td><td style="text-align:right; font-weight:600;">-${formatIDR(sale.discount)}</td></tr>` : ''}
                            <tr style="color:var(--primary); font-size:16px; font-weight:800;"><td style="padding:10px 0;">TOTAL:</td><td style="text-align:right; padding:10px 0;">${formatIDR(sale.total)}</td></tr>
                        </table>
                    </div>
                </div>

                <div style="text-align:center; font-size:10px; color:var(--text-muted); margin-top:40px; border-top: 1px dashed var(--border-color); padding-top:15px;">
                    Terima kasih telah berbelanja di WoodCraft Furniture. Kepuasan Anda adalah kebanggaan kami!
                </div>
            </div>
            
            <div class="modal-footer" style="margin:20px -24px -24px -24px;">
                <button class="btn btn-secondary" onclick="document.getElementById('modal-close').click()">Tutup</button>
                <button class="btn btn-primary" onclick="window.print()"><i class="fa-solid fa-print"></i> Cetak Invoice</button>
            </div>
        `;

        App.openModal(`Cetak Invoice Penjualan - ${sale.trxNumber}`, invoiceHTML, () => {});
    }

    draw();
}
