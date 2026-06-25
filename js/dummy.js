// ----------------------------------------------------
// WoodCraft ERP - Dummy Data Initialization
// ----------------------------------------------------

export const INITIAL_DUMMY_DATA = {
    // 1. Data Pengguna (Users)
    users: [
        { username: 'pemilik', name: 'Bapak Haryanto', role: 'pemilik', avatar: 'fa-user-tie' },
        { username: 'admin', name: 'Siti Rahma', role: 'admin', avatar: 'fa-user-gear' },
        { username: 'gudang', name: 'Budi Setiawan', role: 'gudang', avatar: 'fa-warehouse' },
        { username: 'penjualan', name: 'Aditya Pratama', role: 'penjualan', avatar: 'fa-file-invoice-dollar' },
        { username: 'keuangan', name: 'Dewi Lestari', role: 'keuangan', avatar: 'fa-wallet' }
    ],

    // 2. Data Master Produk Jadi (Finished Goods)
    products: [
        { code: 'PRD-001', name: 'Meja Makan Jati 6 Kursi', category: 'Meja', price: 4500000, stock: 12 },
        { code: 'PRD-002', name: 'Kursi Kerja Ergonomis', category: 'Kursi', price: 1800000, stock: 25 },
        { code: 'PRD-003', name: 'Lemari Pakaian Minimalis 3 Pintu', category: 'Lemari', price: 3200000, stock: 8 },
        { code: 'PRD-004', name: 'Rak Buku Kayu Melamin 5 Tingkat', category: 'Rak', price: 950000, stock: 18 },
        { code: 'PRD-005', name: 'Kursi Taman Kayu Jati', category: 'Kursi', price: 650000, stock: 30 },
        { code: 'PRD-006', name: 'Meja Belajar Anak Minimalis', category: 'Meja', price: 1200000, stock: 15 }
    ],

    // 3. Data Master Bahan Baku (Raw Materials)
    materials: [
        { code: 'MAT-001', name: 'Kayu Jati Gelondongan', unit: 'm³', stock: 8.5, minStock: 5.0, price: 2500000 },
        { code: 'MAT-002', name: 'Kayu Mahoni Oven', unit: 'm³', stock: 12.0, minStock: 6.0, price: 1800000 },
        { code: 'MAT-003', name: 'Baut & Sekrup Furniture (100pcs)', unit: 'Box', stock: 45, minStock: 20, price: 50000 },
        { code: 'MAT-004', name: 'Cat Plitur Semprot Melamine', unit: 'Kaleng', stock: 6, minStock: 10, price: 120000 }, // Low stock!
        { code: 'MAT-005', name: 'Lem Kayu Putih PVA Extra', unit: 'kg', stock: 32, minStock: 15, price: 25000 },
        { code: 'MAT-006', name: 'Busa Jok Kursi High Density', unit: 'Pcs', stock: 60, minStock: 25, price: 40000 }
    ],

    // Bill of Materials (BOM) - Formula Penggunaan Bahan Baku per 1 unit Produk Jadi
    bom: {
        'PRD-001': [ // Meja Makan Jati 6 Kursi
            { materialCode: 'MAT-001', quantity: 0.25 }, // 0.25 m3 Jati
            { materialCode: 'MAT-003', quantity: 0.4 },  // 0.4 Box Sekrup (40 sekrup)
            { materialCode: 'MAT-004', quantity: 3.0 },  // 3 kaleng Plitur
            { materialCode: 'MAT-005', quantity: 1.0 }   // 1 kg Lem
        ],
        'PRD-002': [ // Kursi Kerja Ergonomis
            { materialCode: 'MAT-003', quantity: 0.2 },  // 0.2 Box Sekrup
            { materialCode: 'MAT-005', quantity: 0.5 },  // 0.5 kg Lem
            { materialCode: 'MAT-006', quantity: 1.0 }   // 1 Busa Jok
        ],
        'PRD-003': [ // Lemari Pakaian Minimalis 3 Pintu
            { materialCode: 'MAT-002', quantity: 0.45 }, // 0.45 m3 Mahoni
            { materialCode: 'MAT-003', quantity: 0.6 },  // 0.6 Box Sekrup
            { materialCode: 'MAT-004', quantity: 4.0 },  // 4 kaleng Plitur
            { materialCode: 'MAT-005', quantity: 1.5 }   // 1.5 kg Lem
        ],
        'PRD-004': [ // Rak Buku Kayu Melamin
            { materialCode: 'MAT-002', quantity: 0.15 },
            { materialCode: 'MAT-003', quantity: 0.3 },
            { materialCode: 'MAT-004', quantity: 1.5 },
            { materialCode: 'MAT-005', quantity: 0.8 }
        ],
        'PRD-005': [ // Kursi Taman Kayu Jati
            { materialCode: 'MAT-001', quantity: 0.06 }, // 0.06 m3 Jati
            { materialCode: 'MAT-003', quantity: 0.15 },
            { materialCode: 'MAT-004', quantity: 0.8 },
            { materialCode: 'MAT-005', quantity: 0.3 }
        ],
        'PRD-006': [ // Meja Belajar Anak Minimalis
            { materialCode: 'MAT-002', quantity: 0.12 },
            { materialCode: 'MAT-003', quantity: 0.25 },
            { materialCode: 'MAT-004', quantity: 1.5 },
            { materialCode: 'MAT-005', quantity: 0.5 }
        ]
    },

    // 4. Data Supplier (Suppliers)
    suppliers: [
        { id: 'SPL-001', name: 'CV Perhutani Agung Mandiri', address: 'KPH Blora, Jawa Tengah', phone: '0812-3456-7890' },
        { id: 'SPL-002', name: 'Toko Kimia & Cat Indah Abadi', address: 'Kawasan Industri Candi, Semarang', phone: '0877-6543-2100' },
        { id: 'SPL-003', name: 'PT Fastener Indonesia Raya', address: 'Rungkut Industri, Surabaya', phone: '0821-9988-7766' },
        { id: 'SPL-004', name: 'Busa Prima Foam Lestari', address: 'Jalan Raya Solo-Yogya KM 12', phone: '0856-1122-3344' }
    ],

    // 5. Data Pelanggan (Customers)
    customers: [
        { id: 'CUST-001', name: 'Hotel Grand Candi Palace', address: 'Jl. Sisingamangaraja No.16, Semarang', phone: '0852-1111-2222' },
        { id: 'CUST-002', name: 'Bapak Budi Santoso', address: 'Perum Gading Serpong Cluster A/12, Tangerang', phone: '0819-3333-4444' },
        { id: 'CUST-003', name: 'Toko Furniture Utama Jaya', address: 'Jl. Kertajaya Indah No.45, Surabaya', phone: '0857-5555-6666' },
        { id: 'CUST-004', name: 'PT Angkasa Pura Property', address: 'Kemayoran, Jakarta Pusat', phone: '021-5551234' }
    ],

    // 6. Data Pembelian Bahan Baku (Purchase Orders)
    purchases: [
        { poNumber: 'PO-2026-0001', date: '2026-06-05', supplierId: 'SPL-001', materialCode: 'MAT-001', quantity: 4.0, pricePerUnit: 2500000, totalPrice: 10000000, status: 'Diterima' },
        { poNumber: 'PO-2026-0002', date: '2026-06-10', supplierId: 'SPL-002', materialCode: 'MAT-004', quantity: 20, pricePerUnit: 120000, totalPrice: 2400000, status: 'Diterima' },
        { poNumber: 'PO-2026-0003', date: '2026-06-22', supplierId: 'SPL-003', materialCode: 'MAT-003', quantity: 15, pricePerUnit: 50000, totalPrice: 750000, status: 'Menunggu' },
        { poNumber: 'PO-2026-0004', date: '2026-06-24', supplierId: 'SPL-004', materialCode: 'MAT-006', quantity: 30, pricePerUnit: 40000, totalPrice: 1200000, status: 'Menunggu' }
    ],

    // 7. Data Produksi (Production Runs)
    production: [
        { prodNumber: 'PRD-RUN-2026-0001', date: '2026-06-08', productCode: 'PRD-001', quantity: 10, overheadCost: 2500000, status: 'Selesai', materialsUsed: [{ materialCode: 'MAT-001', quantity: 2.5 }, { materialCode: 'MAT-003', quantity: 4.0 }, { materialCode: 'MAT-004', quantity: 30 }, { materialCode: 'MAT-005', quantity: 10 }] },
        { prodNumber: 'PRD-RUN-2026-0002', date: '2026-06-15', productCode: 'PRD-005', quantity: 20, overheadCost: 1500000, status: 'Selesai', materialsUsed: [{ materialCode: 'MAT-001', quantity: 1.2 }, { materialCode: 'MAT-003', quantity: 3.0 }, { materialCode: 'MAT-004', quantity: 16 }, { materialCode: 'MAT-005', quantity: 6 }] },
        { prodNumber: 'PRD-RUN-2026-0003', date: '2026-06-23', productCode: 'PRD-003', quantity: 4, overheadCost: 2000000, status: 'Dalam Proses', materialsUsed: [{ materialCode: 'MAT-002', quantity: 1.8 }, { materialCode: 'MAT-003', quantity: 2.4 }, { materialCode: 'MAT-004', quantity: 16 }, { materialCode: 'MAT-005', quantity: 6 }] }
    ],

    // 8. Data Transaksi Penjualan (Sales)
    sales: [
        { trxNumber: 'INV-2026-0001', date: '2026-06-12', customerId: 'CUST-001', items: [{ productCode: 'PRD-001', quantity: 4, price: 4500000 }], subtotal: 18000000, tax: 1800000, discount: 0, total: 19800000, status: 'Lunas' },
        { trxNumber: 'INV-2026-0002', date: '2026-06-18', customerId: 'CUST-002', items: [{ productCode: 'PRD-002', quantity: 2, price: 1800000 }, { productCode: 'PRD-004', quantity: 5, price: 950000 }], subtotal: 8350000, tax: 835000, discount: 350000, total: 8835000, status: 'Lunas' },
        { trxNumber: 'INV-2026-0003', date: '2026-06-24', customerId: 'CUST-003', items: [{ productCode: 'PRD-003', quantity: 2, price: 3200000 }], subtotal: 6400000, tax: 640000, discount: 0, total: 7040000, status: 'Lunas' }
    ],

    // 9. Data Pengeluaran Keuangan Operasional (Bukan dari Pembelian/Produksi)
    financeExpenses: [
        { id: 'EXP-001', date: '2026-06-01', description: 'Gaji Karyawan Kantor Bulan Mei', category: 'Gaji', amount: 8500000 },
        { id: 'EXP-002', date: '2026-06-03', description: 'Sewa Gudang Tambahan Semarang', category: 'Sewa', amount: 3000000 },
        { id: 'EXP-003', date: '2026-06-15', description: 'Listrik, Air & Telepon Gudang', category: 'Utilitas', amount: 1200000 }
    ]
};
