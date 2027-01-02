// Dipakai oleh index.html dan riwayat.html.
// Ambil isi CV dari data.json, lalu tampilkan ke halaman yang sedang dibuka.
async function muatData() {
  try {
    const respons = await fetch('data.json', { cache: 'no-cache' });
    if (!respons.ok) throw new Error(`Status ${respons.status}`);
    const data = await respons.json();
    pasangTautan(data.profil);
    if (document.getElementById('beranda')) {
      tampilkanProfil(data.profil);
      tampilkanKeahlian(data.keahlian);
      tampilkanCuplikan(data.riwayat);
    }
    if (document.getElementById('riwayat')) {
      tampilkanRiwayat(data.riwayat);
      // Isi baru muncul setelah data dimuat, jadi posisi #proyek disesuaikan lagi
      if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
    }
  } catch (error) {
    console.error('data.json gagal dimuat:', error);
    tampilkanError();
  }
}

function tampilkanProfil(profil) {
  document.getElementById('nama').textContent = profil.nama;
  document.getElementById('tagline').textContent = profil.tagline;

  const foto = document.getElementById('foto');
  foto.src = profil.foto;
  foto.alt = `Foto ${profil.nama}`;

  // Setiap item "tentang" menjadi satu paragraf
  const wadahTentang = document.getElementById('tentang-isi');
  profil.tentang.forEach((isi) => {
    const paragraf = document.createElement('p');
    paragraf.textContent = isi;
    wadahTentang.appendChild(paragraf);
  });

  tampilkanInfo([
    ['NIM', profil.nim],
    ['Lokasi', profil.lokasi],
    ['Email', profil.email],
  ]);

  hidupkanMaskot(profil.sapaan);
}

// Baris yang datanya masih kosong tidak ditampilkan
function tampilkanInfo(daftar) {
  const wadahInfo = document.getElementById('info');
  daftar.forEach(([label, nilai]) => {
    if (!nilai) return;
    const baris = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = nilai;
    baris.append(dt, dd);
    wadahInfo.appendChild(baris);
  });
}

function pasangTautan(profil) {
  const alamat = {
    email: `mailto:${profil.email}`,
    github: profil.github,
  };
  document.querySelectorAll('[data-tautan]').forEach((tautan) => {
    tautan.href = alamat[tautan.dataset.tautan];
    if (tautan.dataset.teks) tautan.textContent = profil[tautan.dataset.teks];
  });
}

// Contoh hasil: "2024 – Sekarang (2 tahun)"
// Kalau tahunSelesai kosong/null, durasi dihitung sampai tahun berjalan.
function hitungDurasi(tahunMulai, tahunSelesai) {
  if (!tahunMulai) return '';
  const akhir = tahunSelesai || new Date().getFullYear();
  const selisih = akhir - tahunMulai;
  const lama = selisih > 0 ? ` (${selisih} tahun)` : '';

  if (tahunSelesai === tahunMulai) return `${tahunMulai}`;
  return `${tahunMulai} – ${tahunSelesai || 'Sekarang'}${lama}`;
}

// Label dan warna keahlian ditentukan dari skornya
function tentukanLevel(skor) {
  if (skor >= 85) return { label: 'Mahir', kelas: 'level-mahir' }; // hijau
  if (skor >= 70) return { label: 'Menengah', kelas: 'level-menengah' }; // biru
  return { label: 'Dasar', kelas: 'level-dasar' }; // oranye
}

// Progress bar berbentuk gelas: tinggi isinya sesuai skor
function tampilkanKeahlian(keahlian) {
  const daftar = document.getElementById('daftar-keahlian');
  keahlian.forEach(({ nama, skor }) => {
    const level = tentukanLevel(skor);
    const item = buatElemen('li', level.kelas);

    const gelas = buatElemen('div', 'gelas');
    gelas.setAttribute('role', 'progressbar');
    gelas.setAttribute('aria-label', nama);
    gelas.setAttribute('aria-valuemin', 0);
    gelas.setAttribute('aria-valuemax', 100);
    gelas.setAttribute('aria-valuenow', skor);

    const isi = buatElemen('div', 'gelas-isi');
    isi.style.height = `${skor}%`;
    gelas.append(isi, buatElemen('span', 'gelas-skor', `${skor}`));

    item.append(gelas, buatElemen('h3', '', nama), buatElemen('span', 'badge', level.label));
    daftar.appendChild(item);
  });
}

// Ikon dan judul proyek di halaman utama
function tampilkanCuplikan(riwayat) {
  const cuplikan = document.getElementById('cuplikan-proyek');
  riwayat
    .filter((item) => item.kategori === 'Proyek')
    .forEach((item) => {
      cuplikan.appendChild(buatElemen('li', '', `${item.ikon} ${item.judul}`));
    });
}

// Setiap riwayat masuk ke daftar sesuai kategorinya
function tampilkanRiwayat(riwayat) {
  riwayat.forEach((item) => {
    const daftar = document.getElementById(`daftar-${item.kategori.toLowerCase()}`);
    daftar.appendChild(buatKartu(item));
  });
}

function buatElemen(tag, kelas, teks) {
  const elemen = document.createElement(tag);
  if (kelas) elemen.className = kelas;
  if (teks) elemen.textContent = teks;
  return elemen;
}

function buatKartu(item) {
  const kartu = buatElemen('li', 'kartu');
  kartu.dataset.kategori = item.kategori;

  if (item.gambar) {
    kartu.classList.add('kartu-utama');
    const gambar = buatElemen('img', 'kartu-gambar');
    gambar.src = item.gambar;
    gambar.alt = `Tampilan ${item.judul}`;
    kartu.appendChild(gambar);
  }

  const isi = buatElemen('div', 'kartu-isi');
  if (item.ikon) {
    const ikon = buatElemen('span', 'kartu-ikon', item.ikon);
    ikon.setAttribute('aria-hidden', 'true');
    isi.appendChild(ikon);
  }

  isi.append(
    buatElemen('h3', '', item.judul),
    buatElemen('p', 'kartu-instansi', item.instansi),
  );
  const durasi = hitungDurasi(item.tahun_mulai, item.tahun_selesai);
  if (durasi) isi.appendChild(buatElemen('p', 'kartu-tahun', durasi));
  isi.appendChild(buatElemen('p', 'kartu-deskripsi', item.deskripsi));

  if (item.teknologi) {
    const teknologi = buatElemen('ul', 'teknologi');
    item.teknologi.forEach((nama) => teknologi.appendChild(buatElemen('li', '', nama)));
    isi.appendChild(teknologi);
  }

  kartu.appendChild(isi);
  return kartu;
}

// Maskot: ganti sapaan saat diklik, matanya mengikuti kursor
function hidupkanMaskot(sapaan) {
  const maskot = document.getElementById('maskot');
  const balon = document.getElementById('balon');
  const mata = document.getElementById('mata');
  let urutan = 0;
  balon.textContent = sapaan[urutan];

  maskot.addEventListener('click', () => {
    urutan = (urutan + 1) % sapaan.length;
    balon.textContent = sapaan[urutan];
    maskot.classList.add('lompat');
  });
  maskot.addEventListener('animationend', () => maskot.classList.remove('lompat'));

  document.addEventListener('pointermove', (event) => {
    const kotak = maskot.getBoundingClientRect();
    const x = event.clientX - (kotak.left + kotak.width / 2);
    const y = event.clientY - (kotak.top + kotak.height * 0.6);
    const jarak = Math.hypot(x, y) || 1;
    mata.setAttribute('transform', `translate(${(x / jarak) * 4} ${(y / jarak) * 4})`);
  });
}

function tampilkanError() {
  const pesan = document.getElementById('pesan-error');
  pesan.textContent = 'Data CV gagal dimuat. Buka halaman ini lewat Live Server atau GitHub Pages, lalu muat ulang.';
  pesan.hidden = false;
  document.querySelectorAll('main > section, footer').forEach((bagian) => {
    bagian.hidden = true;
  });
}

muatData();
