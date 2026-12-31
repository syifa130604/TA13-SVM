const $ = id => document.getElementById(id);
const riwayat = { positif: [], negatif: [] };

function buka(nama) {
  document.querySelectorAll('.halaman').forEach(h => h.classList.toggle('aktif', h.id === nama));
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('aktif', b.dataset.hal === nama));
}
document.querySelectorAll('[data-hal]').forEach(b => b.onclick = () => buka(b.dataset.hal));

function chat(teks, kelas) {
  const p = document.createElement('p');
  p.className = 'chat ' + kelas;
  p.textContent = teks;
  $('obrolan').appendChild(p);
  $('obrolan').scrollTop = $('obrolan').scrollHeight;
}

function hujanEmoji(daftar) {
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span');
    s.className = 'pecah';
    s.textContent = daftar[i % daftar.length];
    s.style.left = Math.random() * 92 + 'vw';
    s.style.animationDelay = Math.random() * .6 + 's';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 2800);
  }
}

async function analisis() {
  const teks = $('teks').value.trim();
  if (!teks || $('kirim').disabled) return;
  chat(teks, 'saya');
  $('kirim').disabled = true;
  $('kirim').textContent = 'Menganalisis...';
  try {
    const r = await fetch('/prediksi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teks, riwayat })
    });
    const d = await r.json();
    if (!r.ok) {
      chat(d.error, '');
    } else {
      const positif = d.sentimen === 'positif';
      riwayat[d.sentimen].push(d.bersih);
      $('muka').className = 'muka ' + (positif ? 'senang' : 'marah');
      chat(positif ? 'Nadanya positif. Pertahankan!' : 'Nadanya negatif. Coba sampaikan lebih santun.', positif ? 'hijau' : 'merah');
      $('judulAwan').textContent = 'Kata dari ulasan ' + d.sentimen + ' kamu';
      $('gambar').src = 'data:image/png;base64,' + d.gambar;
      $('awan').hidden = false;
      hujanEmoji(positif ? ['😊', '💚', '👍', '✨'] : ['😡', '💢', '👎', '😤']);
      $('teks').value = '';
    }
  } catch {
    chat('Server tidak merespons. Pastikan python app.py masih berjalan.', 'merah');
  }
  $('kirim').disabled = false;
  $('kirim').textContent = 'Analisis';
}
$('kirim').onclick = analisis;
$('teks').onkeydown = e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); analisis(); }
};
document.querySelectorAll('.coba').forEach(p => p.onclick = () => {
  $('teks').value = p.textContent;
  buka('analisis');
  analisis();
});

['💬', '😊', '💭', '😠', '👍', '💬', '❤️', '💢'].forEach((e, i) => {
  const s = document.createElement('span');
  s.textContent = e;
  s.style.left = i * 12 + 3 + 'vw';
  s.style.animationDelay = -i * 1.9 + 's';
  $('gelembung').appendChild(s);
});
// Ganti warna latar sesuai halaman
const bukaLama = buka;
buka = function (nama) {
  bukaLama(nama);
  document.body.dataset.aktif = nama;
};

// Reset: kosongkan semua dan kembali ke halaman Awal
$('reset').onclick = () => location.reload();