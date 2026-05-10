// --- DATABASE LOKAL ---
let barang = [
    { nama: 'Kaos Distrover', harga: 120000, stok: 25 },
    { nama: 'Hoodie Distrover', harga: 250000, stok: 12 }
];

let supplier = [
    { nama: 'Grosir Bandung', kontak: '0812345678', alamat: 'Bandung' }
];

let transaksi = []; // Keranjang belanja saat ini
let riwayatTransaksi = []; // Database riwayat transaksi
let totalPendapatan = 0;
let salesChart;

// --- 1. SISTEM LOGIN & NAVIGASI ---
function login() {
    let user = document.getElementById('username').value;
    let pass = document.getElementById('password').value;

    if (user === 'admin' && pass === 'admin') {
        muatData(); // <--- TAMBAHKAN INI
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('app').style.display = 'flex';
        
        initLiveChart(); 
        renderSemua(); 
    } else {
        alert('Username atau Password salah');
    }
}

function logout() {
    location.reload();
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.style.display = 'none';
    });
    document.getElementById(pageId).style.display = 'block';
}

// --- 2. MANAJEMEN BARANG ---
// GANTI BAGIAN DI DALAM renderBarang()
function renderBarang() {
    let table = document.getElementById('barangTable');
    let filterVal = document.getElementById('filterSupplierBarang').value; // Ambil nilai filter
    
    if(!table) return;
    table.innerHTML = '';

    // Logika Filter
    let dataTampil = barang;
    if (filterVal !== "semua") {
        dataTampil = barang.filter(item => item.supplier === filterVal);
    }

    dataTampil.forEach((item, index) => {
        table.innerHTML += `
        <tr>
            <td>${index + 1}</td>
            <td>${item.nama}</td>
            <td>Rp ${item.harga.toLocaleString()}</td>
            <td>${item.stok}</td>
            <td><span class="badge-supplier">${item.supplier || '-'}</span></td>
            <td>
                <button class="btn-action btn-edit" onclick="editBarang(${barang.indexOf(item)})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-action btn-hapus" onclick="hapusBarang(${barang.indexOf(item)})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    });

    updateDropdownFilter(); // Update isi pilihan di dropdown filter
    renderSelectBarang();
    updateDashboard();
}

function updateDropdownFilter() {
    let select = document.getElementById('filterSupplierBarang');
    let currentVal = select.value; // Simpan pilihan user sekarang
    
    // Reset isi dropdown tapi sisihkan pilihan "Semua"
    select.innerHTML = '<option value="semua">-- Semua Supplier --</option>';
    
    supplier.forEach(sup => {
        let opt = document.createElement('option');
        opt.value = sup.nama;
        opt.text = sup.nama;
        if(sup.nama === currentVal) opt.selected = true;
        select.appendChild(opt);
    });
}

function tambahBarang() {
    let n = prompt('Nama Barang:');
    let h = prompt('Harga:');
    let s = prompt('Stok:');
    
    // Tampilkan daftar supplier yang ada untuk dipilih
    let listSupplier = supplier.map((sup, i) => `${i+1}. ${sup.nama}`).join('\n');
    let pilihan = prompt("Pilih Supplier (Ketik angkanya):\n" + listSupplier);
    
    if (n && h && s && pilihan) {
        let supTerpilih = supplier[pilihan - 1] ? supplier[pilihan - 1].nama : 'Tanpa Supplier';
        
        barang.push({ 
            nama: n, 
            harga: Number(h), 
            stok: Number(s), 
            supplier: supTerpilih // Simpan nama supplier ke dalam data barang
        });
        renderBarang();
        simpanData();
    }
}

function hapusBarang(index) {
    barang.splice(index, 1);
    renderBarang();
    simpanData();
}

function editBarang(index) {
    let item = barang[index];
    
    // 1. Minta input data dasar
    let n = prompt('Edit Nama Barang', item.nama);
    let h = prompt('Edit Harga', item.harga);
    let s = prompt('Edit Stok', item.stok);
    
    // 2. Siapkan daftar supplier untuk dipilih kembali (agar tidak hilang)
    let listSupplier = supplier.map((sup, i) => `${i+1}. ${sup.nama}`).join('\n');
    let pilihan = prompt(`Pilih Supplier Baru (Ketik angkanya):\nSaat ini: ${item.supplier || 'Tanpa Supplier'}\n\n` + listSupplier);
    
    if (n && h && s) {
        // Jika user mengisi pilihan supplier, update supplier-nya. 
        // Jika dikosongkan/cancel, tetap gunakan supplier yang lama.
        let supTerpilih = (pilihan && supplier[pilihan - 1]) ? supplier[pilihan - 1].nama : item.supplier;
        
        barang[index] = { 
            nama: n, 
            harga: Number(h), 
            stok: Number(s),
            supplier: supTerpilih 
        };
        
        renderBarang();
        simpanData();
        alert('Data barang berhasil diperbarui!');
    }
    }

// --- 3. MANAJEMEN SUPPLIER ---
// GANTI BAGIAN DI DALAM renderSupplier()
function renderSupplier() {
    let table = document.getElementById('supplierTable');
    if(!table) return;
    table.innerHTML = '';
    supplier.forEach((s, index) => {
        table.innerHTML += `
        <tr>
            <td>${index + 1}</td>
            <td>${s.nama}</td>
            <td>${s.kontak}</td>
            <td>${s.alamat}</td>
            <td>
                <button class="btn-action btn-edit" onclick="editSupplier(${index})" title="Edit Supplier">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button class="btn-action btn-hapus" onclick="hapusSupplier(${index})" title="Hapus Supplier">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>`;
    });
    updateDashboard(); // Pastikan total supplier di dashboard juga terupdate
}

function tambahSupplier() {
    let n = prompt('Nama Supplier');
    let k = prompt('Kontak');
    let a = prompt('Alamat');
    if (n && k && a) {
        supplier.push({ nama: n, kontak: k, alamat: a });
        renderSupplier();
        simpanData();
    }
}

function editSupplier(index) {
    let s = supplier[index];
    let n = prompt('Edit Nama Supplier', s.nama);
    let k = prompt('Edit Kontak', s.kontak);
    let a = prompt('Edit Alamat', s.alamat);
    
    if (n && k && a) {
        supplier[index] = { 
            nama: n, 
            kontak: k, 
            alamat: a 
        };
        renderSupplier();
        simpanData();
        alert('Data supplier berhasil diperbarui!');
    }
}

function hapusSupplier(index) {
    supplier.splice(index, 1);
    renderSupplier();
    simpanData();
}

// --- 4. SISTEM TRANSAKSI & KASIR ---
function renderSelectBarang() {
    let select = document.getElementById('pilihBarang');
    if (!select) return;
    select.innerHTML = barang.map((b, i) => `<option value="${i}">${b.nama} (Stok: ${b.stok})</option>`).join('');
}

function tambahTransaksi() {
    let idx = document.getElementById('pilihBarang').value;
    let qty = Number(document.getElementById('jumlahBarang').value);
    let item = barang[idx];

    if (qty <= 0 || isNaN(qty)) return alert('Masukkan jumlah yang benar');
    if (qty > item.stok) return alert('Stok tidak mencukupi');

    item.stok -= qty;
    let total = item.harga * qty;
    transaksi.push({ barang: item.nama, jumlah: qty, total: total });
    
    renderBarang();
    renderTransaksiTable();
}

function renderTransaksiTable() {
    let table = document.getElementById('transaksiTable');
    table.innerHTML = transaksi.map((t, i) => `
        <tr><td>${i+1}</td><td>${t.barang}</td><td>${t.jumlah}</td><td>Rp ${t.total.toLocaleString()}</td></tr>
    `).join('');
    
    let grandTotal = transaksi.reduce((sum, t) => sum + t.total, 0);
    document.getElementById('grandTotal').value = 'Rp ' + grandTotal.toLocaleString();
}

function prosesPembayaran() {
    let grandTotal = transaksi.reduce((sum, t) => sum + t.total, 0);
    let bayar = Number(document.getElementById('uangBayar').value);

    if (grandTotal === 0) return alert('Belum ada transaksi');
    if (bayar < grandTotal) return alert('Uang pembeli kurang');

    let kembali = bayar - grandTotal;
    document.getElementById('kembalian').value = 'Rp ' + kembali.toLocaleString();

    // Catat ke Riwayat
    let nota = 'NOT-' + Math.floor(Math.random() * 1000000);
    let detail = transaksi.map(t => `${t.barang} (${t.jumlah})`).join(', ');
    
    riwayatTransaksi.push({
        waktu: new Date().toLocaleString('id-ID'),
        nota: nota,
        detail: detail,
        total: grandTotal
    });

    totalPendapatan += grandTotal;
    
    // Update Tampilan & Grafik
    updateGrafikReal(grandTotal);
    renderRiwayatTable();
    updateDashboard();
    simpanData();

    // Isi Struk
    document.getElementById('isiStruk').innerHTML = transaksi.map(t => `<p>${t.barang} x ${t.jumlah} = Rp ${t.total.toLocaleString()}</p>`).join('');
    document.getElementById('strukTotal').innerText = 'Total: Rp ' + grandTotal.toLocaleString();
    document.getElementById('strukBayar').innerText = 'Bayar: Rp ' + bayar.toLocaleString();
    document.getElementById('strukKembalian').innerText = 'Kembali: Rp ' + kembali.toLocaleString();
    document.getElementById('strukArea').style.display = 'block';
}

function resetTransaksi() {
    transaksi = [];
    document.getElementById('grandTotal').value = '';
    document.getElementById('uangBayar').value = '';
    document.getElementById('kembalian').value = '';
    document.getElementById('strukArea').style.display = 'none';
    renderTransaksiTable();
}

function printStruk() {
    let content = document.getElementById('strukArea').innerHTML;
    let win = window.open('', '', 'width=300,height=400');
    win.document.write('<html><body style="text-align:center; font-family:monospace;">' + content + '</body></html>');
    win.document.close();
    win.print();
}

// --- 5. LAPORAN & DASHBOARD ---
function renderRiwayatTable() {
    let table = document.getElementById('riwayatTable');
    if(!table) return;

    table.innerHTML = riwayatTransaksi.map((r, index) => `
        <tr>
            <td>${r.waktu}</td>
            <td><b>${r.nota}</b></td>
            <td>${r.detail}</td>
            <td>Rp ${r.total.toLocaleString()}</td>
            <td>
                <button class="btn-action btn-hapus" onclick="hapusRiwayat(${index})" title="Hapus Riwayat">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function hapusRiwayat(index) {
    if (confirm("Apakah Anda yakin ingin menghapus riwayat transaksi ini?")) {
        // Kurangi total pendapatan sebelum data dihapus
        totalPendapatan -= riwayatTransaksi[index].total;
        
        // Hapus dari array
        riwayatTransaksi.splice(index, 1);
        
        // Update tampilan dan simpan data terbaru
        renderRiwayatTable();
        updateDashboard();
        simpanData();
        
        alert("Riwayat transaksi berhasil dihapus!");
    }
}

function resetSemuaRiwayat() {
    if (confirm("PERINGATAN: Ini akan menghapus SELURUH riwayat penjualan. Lanjutkan?")) {
        riwayatTransaksi = [];
        totalPendapatan = 0;
        
        renderRiwayatTable();
        updateDashboard();
        simpanData();
        
        alert("Semua riwayat telah dibersihkan!");
    }
}

function filterRiwayat() {
    // 1. Ambil kata kunci dari input
    let input = document.getElementById('searchRiwayat');
    if (!input) return; // Keamanan jika element tidak ditemukan
    
    let filter = input.value.toLowerCase();
    
    // 2. Filter data dari array riwayatTransaksi
    let hasilFilter = riwayatTransaksi.filter(r => {
        return r.nota.toLowerCase().includes(filter) || 
               r.detail.toLowerCase().includes(filter);
    });

    // 3. Render ulang tabel dengan data yang sudah difilter
    let table = document.getElementById('riwayatTable');
    if (!table) return;

    if (hasilFilter.length === 0) {
        table.innerHTML = `<tr><td colspan="4" style="text-align:center;">Data tidak ditemukan...</td></tr>`;
    } else {
        table.innerHTML = hasilFilter.map(r => `
            <tr>
                <td>${r.waktu}</td>
                <td><b>${r.nota}</b></td>
                <td>${r.detail}</td>
                <td>Rp ${r.total.toLocaleString()}</td>
            </tr>
        `).join('');
    }
}

function updateDashboard() {
    document.getElementById('totalBarang').innerText = barang.length;
    document.getElementById('totalTransaksi').innerText = riwayatTransaksi.length;
    document.getElementById('totalPenjualan').innerText = 'Rp ' + totalPendapatan.toLocaleString();
    document.getElementById('laporanTotal').innerText = 'Rp ' + totalPendapatan.toLocaleString();
}

// --- 6. GRAFIK ---
function initLiveChart() {
    const ctx = document.getElementById('liveChart').getContext('2d');
    salesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
            datasets: [{
                label: 'Omset Harian',
                data: [0, 0, 0, 0, 0, 0, 0],
                borderColor: '#306bff',
                backgroundColor: 'rgba(48, 107, 255, 0.1)',
                fill: true,
                tension: 0.4
            }]
        }
    });
}

function updateGrafikReal(nominal) {
    let d = new Date().getDay(); // 0-6
    let idx = (d === 0) ? 6 : d - 1;
    salesChart.data.datasets[0].data[idx] += nominal;
    salesChart.update();
}

// --- FUNGSI UTAMA UNTUK MERENDER SEMUA ---
function renderSemua() {
    renderBarang();
    renderSupplier();
    renderRiwayatTable();
}

// Fungsi untuk menyimpan semua data ke LocalStorage
function simpanData() {
    localStorage.setItem('db_barang', JSON.stringify(barang));
    localStorage.setItem('db_supplier', JSON.stringify(supplier));
    localStorage.setItem('db_riwayat', JSON.stringify(riwayatTransaksi));
    localStorage.setItem('db_pendapatan', totalPendapatan.toString());
}

// Fungsi untuk mengambil data saat pertama kali buka web
function muatData() {
    const localBarang = localStorage.getItem('db_barang');
    const localSupplier = localStorage.getItem('db_supplier');
    const localRiwayat = localStorage.getItem('db_riwayat');
    const localPendapatan = localStorage.getItem('db_pendapatan');

    if (localBarang) barang = JSON.parse(localBarang);
    if (localSupplier) supplier = JSON.parse(localSupplier);
    if (localRiwayat) riwayatTransaksi = JSON.parse(localRiwayat);
    if (localPendapatan) totalPendapatan = Number(localPendapatan);
}