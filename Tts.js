document.addEventListener('DOMContentLoaded', function() {
    // === Inisialisasi Latar Belakang ===
    generateCrosswordBackground();

    // === Ambil semua elemen yang dibutuhkan ===
    const permissionBox = document.getElementById('permission-box');
    const playWithSoundBtn = document.getElementById('play-with-sound');
    const playWithoutSoundBtn = document.getElementById('play-without-sound');

    const introContainer = document.getElementById('intro-container');
    const kakikuTextElement = document.getElementById('kakiku-text');

    const introSound = document.getElementById('intro-sound');
    const thumpSound = document.getElementById('thump-sound');

    // === Fungsi untuk memulai semua animasi ===
  function startIntro(withSound) {
    // Sembunyikan kotak persetujuan dan tampilkan kontainer intro
    permissionBox.classList.add('hidden');
    introContainer.classList.remove('hidden');

    // Putar suara jika diizinkan
    if (withSound) {
        introSound.play();
    }

    // Animasi teks "KAKIKU"
    const text = kakikuTextElement.innerText;
    const totalLetters = text.length;
    let animationCount = 0;
    kakikuTextElement.innerHTML = '';

    text.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.innerText = char;
        span.style.animation = `netflix-intro 0.5s ease-out forwards`;
        span.style.animationDelay = `${index * 0.1}s`;

        span.addEventListener('animationend', () => {
            animationCount++;
            if (animationCount === totalLetters) {
                kakikuTextElement.classList.add('glow');
                // === LOGIKA UNTUK LOGO DIMULAI DI SINI ===
                const kakikuLogo = document.getElementById('kakiku-logo');
                if (kakikuLogo) {
                    // Tampilkan logo dengan animasi masuk
                    kakikuLogo.classList.add('show');
                    // Tambahkan efek glow setelah sedikit jeda (opsional)
                    setTimeout(() => {
                        kakikuLogo.classList.add('glow');
                    }, 200); // Jeda 200ms
                }
                // === LOGIKA UNTUK LOGO SELESAI ===
            }
        });

        kakikuTextElement.appendChild(span);
    });

    // Mainkan suara thump setelah animasi selesai
    const lastLetter = kakikuTextElement.querySelector('span:last-child');
    if (lastLetter) {
        lastLetter.addEventListener('animationend', () => {
            if (withSound) {
                thumpSound.play();
            }
        });
    }

    // Redirect setelah semua selesai
    setTimeout(() => {
        window.location.href = '../home/home.html';
    }, 8000);
}

    // === Tambahkan event listener untuk tombol ===
    playWithSoundBtn.addEventListener('click', () => { startIntro(true); });
    playWithoutSoundBtn.addEventListener('click', () => { startIntro(false); });

    // === Fungsi Latar Belakang (tidak berubah) ===
    function generateCrosswordBackground() {
        const crosswordBg = document.getElementById('crosswordBg');
        if (!crosswordBg) return;
        crosswordBg.innerHTML = '';
        const chars = '1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const cellSize = 35;
        const columns = Math.ceil(window.innerWidth / cellSize);
        const rows = Math.ceil(window.innerHeight / cellSize);
        for (let i = 0; i < columns * rows; i++) {
            const cell = document.createElement('div');
            cell.className = 'crossword-cell-bg';
            cell.textContent = chars[Math.floor(Math.random() * chars.length)];
            cell.style.animationDelay = `${Math.random() * 4}s`;
            crosswordBg.appendChild(cell);
        }
    }
});