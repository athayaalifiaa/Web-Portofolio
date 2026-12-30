// Ambil isi CV dari data.json, lalu tampilkan ke halaman.
async function muatData() {
  try {
    const respons = await fetch('data.json');
    if (!respons.ok) throw new Error(`Status ${respons.status}`);
    const data = await respons.json();
    tampilkanProfil(data.profil);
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

  pasangTautan(profil);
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
  document.getElementById('beranda').hidden = true;
  document.getElementById('tentang').hidden = true;
  document.getElementById('kontak').hidden = true;
}

muatData();
