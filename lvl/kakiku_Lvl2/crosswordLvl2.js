// ===== GAME STATE VARIABLES =====
let hintedWords = new Set(); // Melacak soal yang sudah diberi hint (contoh: "across-1")
let hintCooldownEndTime = 0; // Menyimpan timestamp kapan cooldown akan berakhir
let isHintOnCooldown = false; // Status untuk cooldown tombol hint
let clueCardHideAnimation = null;
let blockFocusHandler = false;
let isClueCardDisabled = false; // <-- Variabel Anda yang sudah ada
let zoomIndicator = null; // Variabel untuk menyimpan wrapper merah
let clueCard = null;
let closeBtnClicks = [];
const hamburgerMenu = document.getElementById('hamburger-menu');
const mainControls = document.getElementById('main-controls');
let levelCompleteTimeout = null;
let score = 0;                // Tracks current score
let timer = 0;                // Tracks elapsed time in seconds
let timerInterval;            // Interval reference for the timer
let currentFocus = null;      // Currently focused cell {row, col}
let activeDirection = 'across'; // Current direction (across/down)
let activeNumber = null;      // Current clue number
let zoomTimeout = null;       // Timeout reference for zoom effect
let isPaused = false;         // Game pause state
let isSoundMuted = false;     // Sound mute state
let isFullscreen = false;     // Fullscreen state
let lockedAnswers = new Set(); // Tracks locked (correct) answers
let backgroundMusic;          // Background music element
let currentLevel = 2;         // Current level
let hintConfig = {           // Hint system configuration
  limitType: 'level',
  fixedLimit: 5,
  levelMultiplier: 2,
  currentLevel: 1,
  hintsUsed: 0,
  hintsAvailable: 0
};
let hintProcessTimeout = null;


// ===== CHEAT CODE VARIABLES =====
let cheatKeys = [];           // Track pressed keys for cheat detection
const CHEAT_SEQUENCE = ['Shift', 'KeyF', 'KeyW']; // Cheat detection sequence


// ===== TAMBAHKAN VARIABEL-VARIABEL BARU INI =====
let twinkleInterval;
let checkedWords = new Set();
let isDeveloperMode = false;

// Variabel untuk Sistem Musik Baru
let currentMusic = null;
let musicSettings = {
  volume: 50,
  isMuted: false,
  src: 'music/default.mp3', // Ganti dengan path lagu default Anda
  fileName: 'default.mp3'
};
let tempMusicSettings = {};
let previewAudio = null; // <-- TAMBAHKAN INI
//...
const systemSongs = [
  { name: "Goal-Line", path: "/music/musicLib/Goal-Line.mp3" },
  { name: "island-Fantasy", path: "/music/musicLib/island-Fantasy.mp3" },
  { name: "theEpicHero", path: "/music/musicLib/theEpicHero.mp3" },
  { name: "Denver", path: "/music/musicLib/Denver.mp3" },
  { name: "Feel Fine", path: "/music/musicLib/Feel Fine.mp3" },
  { name: "Upbeat-Corporate-Rock", path: "/music/musicLib/Upbeat-Corporate-Rock.mp3" },

];
// --- Akhir Tambahan ---


// ===== DOM ELEMENTS =====
// References to important DOM elements
const gridElement = document.getElementById('grid');
const timerElement = document.getElementById('timer');
const scoreElement = document.getElementById('score');
const acrossCluesElement = document.getElementById('across-clues');
const downCluesElement = document.getElementById('down-clues');
const resetButton = document.querySelector('.restart-btn');
const hintButton = document.querySelector('.hint-btn');
const playPauseBtn = document.querySelector('.play-pause-btn');
const fullscreenBtn = document.querySelector('.fullscreen-btn');
const musicBtn = document.querySelector('.sound-btn');
const acrossToggle = document.getElementById('across-toggle');
const downToggle = document.getElementById('down-toggle');
const acrossPanel = document.getElementById('across-panel');
const downPanel = document.getElementById('down-panel');
const footerElement = document.querySelector('.footer');
const balloonContainer = document.getElementById('balloon-container');






// Letakkan di bagian paling atas crosswordLvl1.js

let puzzleData; // Deklarasikan sebagai variabel global

function loadPuzzleData() {
  // Kunci ini harus sama persis dengan yang digunakan di halaman admin
  const storageKey = 'puzzle_level_2';
  const savedData = localStorage.getItem(storageKey);

  if (savedData) {
    try {
      puzzleData = JSON.parse(savedData);
      console.log("Puzzle Level 2 berhasil dimuat dari localStorage!");
    } catch (e) {
      console.error("Gagal parse data puzzle dari localStorage:", e);
      alert("Data puzzle Level 2 rusak. Silakan generate ulang dari halaman admin.");
    }
  } else {
    // Ini terjadi jika admin belum pernah men-generate puzzle untuk Level 1
    alert("Data puzzle untuk Level 2 tidak ditemukan! Silakan generate dari halaman admin terlebih dahulu.");
    // Anda bisa arahkan pengguna kembali ke halaman utama atau pemilihan level
    // window.location.href = '/home/h_start.html'; 
  }
}

// Panggil fungsi ini secara langsung di awal script
loadPuzzleData();

/**
 * [FUNGSI BARU] Menghitung dan mengatur ukuran sel secara dinamis
 * agar pas di dalam kontainer #grid tanpa meluap.
 */
function calculateAndSetCellSize() {
  const gridContainer = document.getElementById('grid');
  if (!gridContainer || !puzzleData) return;

  const numRows = puzzleData.grid.length;
  const numCols = puzzleData.grid[0].length;
  const gap = 2; // Ukuran gap antar sel dalam pixel (sesuai CSS)

  // 1. Dapatkan ukuran kontainer grid yang sebenarnya (setelah padding)
  const gridWidth = gridContainer.clientWidth;
  const gridHeight = gridContainer.clientHeight;

  // 2. Hitung total ruang yang dimakan oleh semua gap
  const totalGapWidth = (numCols - 1) * gap;
  const totalGapHeight = (numRows - 1) * gap;

  // 3. Hitung ukuran sel ideal per dimensi
  const cellWidth = (gridWidth - totalGapWidth) / numCols;
  const cellHeight = (gridHeight - totalGapHeight) / numRows;

  // 4. KUNCI: Ambil ukuran terkecil agar sel bisa menjadi persegi dan pas
  const finalCellSize = Math.floor(Math.min(cellWidth, cellHeight));

  // 5. Terapkan ukuran yang sudah dihitung ke template grid
  // Ini akan menggantikan '1fr' dengan ukuran pixel yang pasti
  gridContainer.style.gridTemplateColumns = `repeat(${numCols}, ${finalCellSize}px)`;
  gridContainer.style.gridTemplateRows = `repeat(${numRows}, ${finalCellSize}px)`;
}


// GANTI FUNGSI LAMA DENGAN VERSI BARU INI
function setupGridTracks() {
  const gridContainer = document.getElementById('grid');
  if (!gridContainer || !puzzleData) return;

  // Dimensi HARUS sesuai dengan data puzzle yang di-import
  const numRows = puzzleData.grid.length;
  const numCols = puzzleData.grid[0].length;

  // KUNCI PERBAIKAN: Gunakan dimensi yang sebenarnya, bukan nilai maksimal.
  gridContainer.style.gridTemplateRows = `repeat(${numRows}, 1fr)`;
  gridContainer.style.gridTemplateColumns = `repeat(${numCols}, 1fr)`;
}


function initializeClues() {
  acrossCluesElement.innerHTML = '';
  downCluesElement.innerHTML = '';

  const createClueItem = (number, direction, text) => {
    const clueDiv = document.createElement('div');
    clueDiv.className = 'clue-item';
    clueDiv.dataset.number = number;
    clueDiv.dataset.direction = direction;
    clueDiv.textContent = `${number}. ${text}`;

    clueDiv.addEventListener('click', () => {
      const startCell = findStartCell(number);
      if (startCell) {
        updateInteractionState(startCell.row, startCell.col, direction);
        const firstInput = document.querySelector(`input[data-row="${startCell.row}"][data-col="${startCell.col}"]`);
        if (firstInput) {
          firstInput.focus();
        }
      }
    });
    return clueDiv;
  };

  Object.keys(puzzleData.clues.across).forEach(number => {
    const clueDiv = createClueItem(number, 'across', puzzleData.clues.across[number]);
    acrossCluesElement.appendChild(clueDiv);
  });

  Object.keys(puzzleData.clues.down).forEach(number => {
    const clueDiv = createClueItem(number, 'down', puzzleData.clues.down[number]);
    downCluesElement.appendChild(clueDiv);
  });
}

// ===== FULLSCREEN FUNCTIONALITY (REVISED) =====
function toggleFullscreen() {
  playClickSound();
  isFullscreen = !document.fullscreenElement;
  if (isFullscreen) {
    // Enter fullscreen
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    } else if (document.documentElement.webkitRequestFullscreen) { // Chrome, Safari, Opera
      document.documentElement.webkitRequestFullscreen();
    }
  } else {
    // Exit fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) { // Chrome, Safari, Opera
      document.webkitExitFullscreen();
    }
  }
}

// GANTI TOTAL FUNGSI handleFullscreenChange ANDA DENGAN VERSI BARU INI

function handleFullscreenChange() {
  createTransitionOverlay(); // Segera tampilkan layar transisi

  // Beri jeda singkat agar animasi fade-in overlay sempat berjalan
  // sebelum browser melakukan pekerjaan berat.
  setTimeout(() => {
    const levelTimer = document.querySelector('.level-timer');
    const controlsPanel = document.querySelector('.controls-panel');
    const gameArea = document.querySelector('.game-area');
    const mainControls = document.getElementById('main-controls');

    if (document.fullscreenElement) {
      // Proses MASUK fullscreen
      document.body.classList.add('fullscreen-mode');
      fullscreenBtn.querySelector('i').className = 'fas fa-compress';
      isFullscreen = true;
      if (levelTimer && controlsPanel) {
        controlsPanel.prepend(levelTimer);
      }
    } else {
      // Proses KELUAR fullscreen
      document.body.classList.remove('fullscreen-mode');
      fullscreenBtn.querySelector('i').className = 'fas fa-expand';
      isFullscreen = false;
      if (levelTimer && gameArea) {
        gameArea.prepend(levelTimer);
      }
      if (mainControls) {
        mainControls.classList.remove('hidden');
      }
    }

    // Hitung ulang ukuran sel setelah semua layout berubah
    calculateAndSetCellSize();

    // Sembunyikan kembali layar transisi setelah semua pekerjaan selesai
    const overlay = document.getElementById('transition-overlay');
    if (overlay) {
      overlay.classList.remove('visible');
      // Hapus elemen dari DOM setelah animasi fade-out selesai
      setTimeout(() => overlay.remove(), 300);
    }

  }, 400); // Jeda 400ms untuk pekerjaan berat
}

// Listen for fullscreen change events
document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

// ===== PAUSE FUNCTIONALITY =====
function createPauseOverlay() {
  const existingOverlay = document.getElementById('pause-overlay');
  if (existingOverlay) return existingOverlay;

  const overlay = document.createElement('div');
  overlay.id = 'pause-overlay';
  overlay.className = 'pause-overlay';

  // Add fullscreen class if in fullscreen mode
  if (isFullscreen) {
    overlay.classList.add('fullscreen');
  }

  const pauseText = document.createElement('div');
  pauseText.className = 'pause-text';
  pauseText.textContent = 'PAUSED';

  overlay.appendChild(pauseText);

  return overlay;
}

function playPauseSound() {
  if (!isSoundMuted) {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 600; // Game-like beep sound
      oscillator.type = 'square';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.log('Audio not supported');
    }
  }
}

function togglePlayPause() {
  playPauseSound();
  isPaused = !isPaused;

  const icon = playPauseBtn.querySelector('i');
  const gridWrapper = document.querySelector('.grid-wrapper');
  // PERBAIKAN: Targetkan panelnya secara langsung, bukan wrapper lagi
  const acrossPanel = document.getElementById('across-panel');
  const downPanel = document.getElementById('down-panel');
  const hintButton = document.querySelector('.hint-btn');

  const createUnifiedOverlay = () => {
    const overlay = document.createElement('div');
    overlay.className = 'unified-pause-overlay';
    const pauseText = document.createElement('div');
    pauseText.className = 'unified-pause-text';
    pauseText.textContent = 'PAUSED';
    overlay.appendChild(pauseText);
    setTimeout(() => overlay.style.opacity = '1', 10);
    return overlay;
  };

  if (isPaused) {
    icon.className = 'fas fa-play';
    clearInterval(timerInterval);
    clearInterval(twinkleInterval);
    hideClueCard();
    cancelActiveHint();

    // Terapkan overlay ke semua target yang benar
    if (gridWrapper) gridWrapper.appendChild(createUnifiedOverlay());
    if (acrossPanel) acrossPanel.appendChild(createUnifiedOverlay()); // Targetkan panel
    if (downPanel) downPanel.appendChild(createUnifiedOverlay());   // Targetkan panel

    // Nonaktifkan interaksi pada elemen lain
    document.querySelectorAll('.clues-panel').forEach(panel => panel.classList.add('paused'));
    document.querySelectorAll('.grid-wrapper input').forEach(input => {
      input.disabled = true;
    });

    // PERBAIKAN BUG HINT: Secara eksplisit menonaktifkan tombol
    if (hintButton) {
      hintButton.classList.add('force-disabled');
    }

  } else { // Saat un-pause
    icon.className = 'fas fa-pause';
    startTimer();
    startTwinkleEffect();

    // Hapus semua overlay
    document.querySelectorAll('.unified-pause-overlay').forEach(overlay => {
      overlay.style.opacity = '0';
      setTimeout(() => overlay.remove(), 300);
    });

    // Aktifkan kembali semua interaksi
    document.querySelectorAll('.clues-panel').forEach(panel => panel.classList.remove('paused'));
    document.querySelectorAll('.grid-wrapper input').forEach(input => {
      input.disabled = false;
    });

    // PERBAIKAN BUG HINT: Aktifkan kembali tombol
    if (hintButton) {
      hintButton.classList.remove('force-disabled');
    }
  }
}





// Di dalam file crosswordLvl1.js

/**
 * [FUNGSI BARU] Membatalkan semua proses dan animasi hint yang sedang berjalan.
 */
function cancelActiveHint() {
  // 1. Hentikan dan sembunyikan popup prediksi (sudah benar)
  const spinnerPopup = document.getElementById('hint-random-predict');
  if (spinnerPopup && spinnerPopup.classList.contains('visible')) {
    const intervalId = parseInt(spinnerPopup.dataset.intervalId);
    if (intervalId) {
      clearInterval(intervalId);
    }
    spinnerPopup.classList.remove('visible');
  }

  // 2. Hapus popup bola lampu kuning (sudah benar)
  const lightbulbPopup = document.getElementById('hint-popup');
  if (lightbulbPopup) {
    lightbulbPopup.remove();
  }

  // 3. Hapus kotak pencarian merah (sudah benar)
  const searchIndicator = document.querySelector('.hint-search-indicator');
  if (searchIndicator) {
    searchIndicator.remove();
  }

  // 4. KUNCI BARU: Batalkan jadwal animasi berikutnya!
  if (hintProcessTimeout) {
    clearTimeout(hintProcessTimeout);
    hintProcessTimeout = null; // Reset variabelnya
  }

  // 5. Batalkan status cooldown hint (sudah benar)
  isHintOnCooldown = false;
  const hintButton = document.querySelector('.hint-btn');
  if (hintButton) {
    hintButton.classList.remove('cooldown');
  }
}




function playFillSound() {
  if (!isSoundMuted) {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800; // Higher pitch for a cute sound
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.log('Audio not supported');
    }
  }
}

function toggleMusic() {
  // Close settings popup if open
  const settingsPopup = document.getElementById('settings-popup');
  if (settingsPopup && settingsPopup.style.display === 'flex') {
    settingsPopup.style.display = 'none';
  }

  // Show music settings popup
  showMusicSettingsPopup();
}


function setupMusicEventListeners() {
  const volumeSlider = document.getElementById('volume-slider');
  const volumeDisplay = document.getElementById('volume-display');
  const muteToggle = document.getElementById('mute-toggle');
  const fileInput = document.getElementById('music-file-input');
  const backBtn = document.getElementById('music-back-btn');
  const doneBtn = document.getElementById('music-done-btn');

  // Volume slider
  volumeSlider.oninput = function () {
    volumeDisplay.textContent = this.value + '%';
    if (currentMusic) {
      currentMusic.volume = this.value / 100;
    }
  };

  // Mute toggle
  muteToggle.onchange = function () {
    if (currentMusic) {
      currentMusic.muted = this.checked;
    }
  };

  // File input
  fileInput.onchange = function (e) {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (20MB = 20 * 1024 * 1024 bytes)
      if (file.size > 20 * 1024 * 1024) {
        alert('File size must be less than 20MB');
        return;
      }

      // Validate file type
      if (!file.type.startsWith('audio/')) {
        alert('Please select a valid audio file');
        return;
      }

      // Update current file name
      document.getElementById('current-file-name').textContent = file.name;

      // Create URL for the file and load it
      const fileURL = URL.createObjectURL(file);
      loadMusic(fileURL, file.name);
    }
  };

  // Back button
  backBtn.onclick = function () {
    closeMusicSettings(false);
  };

  // Done button
  doneBtn.onclick = function () {
    closeMusicSettings(true);
  };
}

function loadMusic(src, fileName = 'default.mp3') {
  // Stop current music if playing
  if (currentMusic) {
    currentMusic.pause();
    currentMusic = null;
  }

  // Load new music
  currentMusic = new Audio(src);
  currentMusic.loop = true;
  currentMusic.volume = musicSettings.volume / 100;
  currentMusic.muted = musicSettings.isMuted;

  // Auto play if not muted
  if (!musicSettings.isMuted) {
    currentMusic.play().catch(err => {
      console.log('Auto-play prevented. User interaction needed.');
    });
  }

  musicSettings.currentFile = fileName;
}

function closeMusicSettings(saveChanges) {
  const popup = document.getElementById('music-settings-popup');

  if (saveChanges) {
    // Save settings
    const volumeSlider = document.getElementById('volume-slider');
    const muteToggle = document.getElementById('mute-toggle');

    musicSettings.volume = parseInt(volumeSlider.value);
    musicSettings.isMuted = muteToggle.checked;

    // Update music icon in control panel
    const musicBtn = document.querySelector('.sound-btn i');
    if (musicSettings.isMuted) {
      musicBtn.className = 'fas fa-volume-mute';
    } else {
      musicBtn.className = 'fas fa-volume-up';
    }

    // Apply settings to current music
    if (currentMusic) {
      currentMusic.volume = musicSettings.volume / 100;
      currentMusic.muted = musicSettings.isMuted;
    }

    // Save to localStorage
    localStorage.setItem('musicSettings', JSON.stringify(musicSettings));
  }

  popup.classList.remove('active');
}



// Stop music when leaving page
function stopMusicOnExit() {
  if (currentMusic) {
    currentMusic.pause();
    currentMusic = null;
  }
}

// ===== PANEL TOGGLES =====
function toggleAcrossPanel() {
  acrossToggle.classList.toggle('active');
  acrossPanel.classList.toggle('hidden');
}

function toggleDownPanel() {
  downToggle.classList.toggle('active');
  downPanel.classList.toggle('hidden');
}

function moveToPrevWord() {
  const numbers = Object.keys(puzzleData.clues[activeDirection])
    .map(Number)
    .sort((a, b) => a - b);

  const currentNumber = findWordNumber(currentFocus.row, currentFocus.col, activeDirection);

  let prevIndex = numbers.indexOf(parseInt(currentNumber)) - 1;
  if (prevIndex < 0) {
    prevIndex = numbers.length - 1;
  }

  highlightClue(numbers[prevIndex].toString(), activeDirection);
}




// ===== HELPER FUNCTIONS =====
function findWordNumber(row, col, direction) {
  for (const number in puzzleData.answers[direction]) {
    const startCell = findStartCell(number);
    if (!startCell) continue;

    const answer = puzzleData.answers[direction][number];
    let r = startCell.row;
    let c = startCell.col;

    for (let i = 0; i < answer.length; i++) {
      if (r === row && c === col) {
        return number;
      }

      if (direction === 'across') {
        c++;
      } else {
        r++;
      }
    }
  }

  return null;
}

function isCellEditable(row, col, direction) {
  // Cari tahu nomor kata yang melewati sel ini PADA ARAH AKTIF.
  const wordNum = findWordNumber(row, col, direction);

  // Jika sel ini bukan bagian dari kata pada arah aktif, maka ia bebas (meski jarang terjadi).
  if (!wordNum) {
    return true;
  }

  // Buat kunci unik untuk kata tersebut (misal: "across-1").
  const wordKey = `${direction}-${wordNum}`;

  // Periksa apakah kunci kata tersebut ada di dalam daftar jawaban yang sudah terkunci.
  if (lockedAnswers.has(wordKey)) {
    // Jika kata pada arah aktif ini sudah terkunci, maka sel ini TIDAK BOLEH diubah.
    return false;
  }

  // Jika tidak ada aturan di atas yang melarang, sel ini boleh diedit.
  return true;
}

function findStartCell(number) {
  for (let row = 0; row < puzzleData.grid.length; row++) {
    for (let col = 0; col < puzzleData.grid[row].length; col++) {
      if (puzzleData.grid[row][col] === parseInt(number)) {
        return { row, col };
      }
    }
  }
  return null;
}


// ===== ANSWER CHECKING WITH LOCKING AND SCORE =====
// UPDATED: Fixed checkAnswers and checkWord functions to properly handle correct answers
function checkAnswers() {
  Object.keys(puzzleData.answers.across).forEach(number => {
    checkWord(number, 'across');
  });
  Object.keys(puzzleData.answers.down).forEach(number => {
    checkWord(number, 'down');
  });

  // Hitung ulang skor dari sumber paling akurat: jumlah kata yang terkunci
  score = lockedAnswers.size;

  updateScoreDisplay();
  checkLevelComplete();
}

// ===== TAMBAHKAN TIGA FUNGSI BARU INI =====

function showFloatingStar(anchorCell) {
  if (isDeveloperMode) {
    return; // Jangan lakukan apa-apa di dev mode
  }
  if (!anchorCell) return;

  const star = document.createElement('div');
  star.className = 'floated-star';
  star.innerHTML = '<i class="fas fa-star"></i>';

  const gridRect = gridElement.getBoundingClientRect();
  const cellRect = anchorCell.getBoundingClientRect();
  const top = cellRect.top - gridRect.top + (cellRect.height / 2);
  const left = cellRect.left - gridRect.left + (cellRect.width / 2);

  star.style.position = 'absolute';
  star.style.top = `${top}px`;
  star.style.left = `${left}px`;

  gridElement.appendChild(star);
  setTimeout(() => {
    star.remove();
  }, 2000);
}

function startTwinkleEffect() {
  if (twinkleInterval) {
    clearInterval(twinkleInterval);
  }
  twinkleInterval = setInterval(() => {
    lockedAnswers.forEach(wordKey => {
      const [direction, number] = wordKey.split('-');
      const answer = puzzleData.answers[direction][number];
      if (!answer) return;

      const startCell = findStartCell(number);
      if (!startCell) return;

      const randomIndex = Math.floor(Math.random() * answer.length);
      let { row, col } = startCell;

      if (direction === 'across') {
        col += randomIndex;
      } else {
        row += randomIndex;
      }

      const anchorInput = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
      if (anchorInput && anchorInput.parentNode) {
        showFloatingStar(anchorInput.parentNode);
      }
    });
  }, 5000);
}

function createPersistentDeveloperStar() {
  if (document.getElementById('persistent-dev-star')) {
    return;
  }
  const star = document.createElement('div');
  star.id = 'persistent-dev-star';
  star.className = 'floated-star developer';
  star.innerHTML = '<i class="fas fa-star"></i>';
  star.style.position = 'absolute';
  star.style.top = '15px';
  star.style.right = '15px';

  gridElement.appendChild(star);
}


/**
 * [BARU] Hanya memeriksa kata (across dan/atau down) yang berhubungan
 * dengan sel yang baru saja diisi oleh pemain.
 */
function checkCurrentWords(input) {
  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);

  // Cek kata 'across' yang melewati sel ini
  const acrossWordNum = findWordNumber(row, col, 'across');
  if (acrossWordNum) {
    checkWord(acrossWordNum, 'across');
  }

  // Cek kata 'down' yang melewati sel ini
  const downWordNum = findWordNumber(row, col, 'down');
  if (downWordNum) {
    checkWord(downWordNum, 'down');
  }

  // Setelah mengecek kata yang relevan, baru kita periksa apakah level selesai.
  checkLevelComplete();
}

// Update score display
function updateScoreDisplay() {
  if (scoreElement) {
    scoreElement.textContent = score;
  }
}

// UPDATED: Modified checkLevelComplete to better detect completion
function checkLevelComplete() {
  const totalWords = Object.keys(puzzleData.answers.across).length +
    Object.keys(puzzleData.answers.down).length;

  // If all words are correct (score equals total words)
  if (score >= totalWords) {
    // All words are complete
    levelCompleteTimeout = setTimeout(() => { // <--- Perhatikan perubahan ini
      showLevelCompletePopup();
      createBalloonEffect();
    }, 500);
  }
}

// Check if all input cells have been filled
function checkAllInputsFilled() {
  const inputs = document.querySelectorAll('.cell input');
  for (const input of inputs) {
    if (!input.value) {
      return false;
    }
  }
  return true;
}

// trial tes 
// ===== LOCALSTORAGE FUNCTIONS =====
function saveCurrentLevelData() {
  const currentLevel = parseInt(document.querySelector('.level-badge').textContent.replace('LvL : ', ''));
  const userData = JSON.parse(localStorage.getItem('gameUserData') || '{}');

  // Initialize if first time
  if (!userData.nickname) {
    userData.nickname = localStorage.getItem('nickname') || 'Anonymous';
    userData.profileImage = localStorage.getItem('selectedProfile') || 'Profile Image/Emoji (1).png';
    userData.levels = {};
  }

  // Save current level data
  userData.levels[`level${currentLevel}`] = {
    completionTime: timer,
    hintsUsed: hintConfig.hintsUsed,
    score: score,
    completedAt: new Date().toISOString()
  };

  localStorage.setItem('gameUserData', JSON.stringify(userData));
}

function getTotalStats() {
  const userData = JSON.parse(localStorage.getItem('gameUserData') || '{}');
  let totalTime = 0;
  let totalHints = 0;

  Object.values(userData.levels || {}).forEach(level => {
    totalTime += level.completionTime || 0;
    totalHints += level.hintsUsed || 0;
  });

  return { totalTime, totalHints };
}







// ===== LEVEL COMPLETE POPUP =====
function showLevelCompletePopup() {
  clearInterval(timerInterval); // Stop the timer
  saveCurrentLevelData();
  const popup = document.getElementById('level-complete-popup');
  const title = document.getElementById('level-complete-title');
  const completionTime = document.getElementById('completion-time');
  const hintsUsed = document.getElementById('hints-used');
  const finalScore = document.getElementById('final-score');


  // Get current level from level-badge
  const levelBadge = document.querySelector('.level-badge');
  const currentLevelText = levelBadge ? levelBadge.textContent.replace('LvL : ', '') : currentLevel;
  currentLevel = parseInt(currentLevelText);


  // Update popup content
  title.textContent = `Level ${currentLevel} Completed!`;

  // Format timer
  const minutes = Math.floor(timer / 60).toString().padStart(2, '0');
  const seconds = (timer % 60).toString().padStart(2, '0');
  completionTime.textContent = `${minutes}:${seconds}`;

  hintsUsed.textContent = `${hintConfig.hintsUsed}/${hintConfig.hintsAvailable}`;
  finalScore.textContent = score;

  // Show popup with animation
  popup.classList.add('active');


  /// Tambahkan di akhir fungsi showLevelCompletePopup(), sebelum setup button handlers
  saveCompletionData();

  // Setup button handlers
  document.getElementById('retry-level').onclick = () => {
    popup.classList.remove('active');
    retryLevel();
  };

  document.getElementById('main-menu').onclick = () => {
    popup.classList.remove('active');
    goToMainMenu();
  };

  document.getElementById('leaderboard-btn').onclick = () => {
    document.getElementById('leaderboard-btn').onclick = saveScoreAndGoToLeaderboard;
  };
  document.getElementById('next-level').onclick = () => {
    popup.classList.remove('active');
    goToNextLevel();
  };

}

function goToNextLevel() {
  // PERTAHANKAN: Baris ini tetap penting untuk menghentikan proses animasi balon
  const balloonContainer = document.getElementById('balloon-container');
  if (balloonContainer) {
    balloonContainer.innerHTML = '';
  }

  // Sisa dari fungsi ini tetap sama
  const nextLevel = currentLevel + 1;
  const popup = document.getElementById('level-complete-popup');
  if (popup) {
    popup.style.display = 'none';
  }

  if (nextLevel > 3) {
    stopMusicOnExit();
    sessionStorage.setItem('fromLevel3', 'true');
    window.location.href = '../../../allboard/lvlallboard/lvlgo/leaderboard3/LeaderBoard.html';
    return;
  }

  // BARIS KUNCI YANG DIKEMBALIKAN: Memanggil fungsi animasi transisi
  showLevelTransitionAnimation(currentLevel, nextLevel);
}


// Ubah fungsi showLevelTransitionAnimation (sekitar baris 1800-1850)

function showLevelTransitionAnimation(fromLevel, toLevel) {
  // ===== BLOK PEMBERSIHAN (Sangat Penting) =====
  // 1. Batalkan timeout yang akan memunculkan balon (mengatasi race condition)
  if (levelCompleteTimeout) {
    clearTimeout(levelCompleteTimeout);
  }

  // 2. Hapus semua elemen balon & bintang yang mungkin masih ada
  const balloonContainer = document.getElementById('balloon-container');
  if (balloonContainer) {
    balloonContainer.innerHTML = '';
  }
  const allStars = document.querySelectorAll('.floated-star');
  allStars.forEach(star => star.remove());
  // ===== AKHIR BLOK PEMBERSIHAN =====


  // Sisa dari kode fungsi ini mengatur layout baru
  const loadingScreen = document.createElement('div');
  loadingScreen.className = 'loading-screen active';

  // PERBAIKAN LAYOUT: .loading-title dan .loading-box sekarang sejajar di dalam .loading-content
  loadingScreen.innerHTML = `
    <div class="crossword-bg" id="transitionCrosswordBg"></div>
    <div class="loading-content">
      <div class="loading-title">KAKIKU</div>
      <div class="loading-box">
        <div class="loading-level-container">
          <div class="loading-level" id="current-level">LvL : ${fromLevel}</div>
        </div>
        <div class="loading-spinner"></div>
        <p class="loading-text">Loading...</p>
      </div>
    </div>
  `;

  document.body.appendChild(loadingScreen);
  generateTransitionCrossword(); // Fungsi ini tetap

  // Logika timing untuk ganti level (tetap sama)
  setTimeout(() => {
    const currentLevelElement = document.getElementById('current-level');
    if (currentLevelElement) {
      currentLevelElement.classList.add('fade-out');
      setTimeout(() => {
        currentLevelElement.textContent = `LvL : ${toLevel}`;
        currentLevelElement.classList.remove('fade-out');
        currentLevelElement.classList.add('fade-in');
      }, 500);
    }
  }, 3000);

  setTimeout(() => {
    loadingScreen.style.opacity = '0';
    loadingScreen.style.transition = 'opacity 1s ease-out';
    setTimeout(() => {
      // Pastikan path ini sesuai dengan struktur folder Anda
      window.location.href = `../../lvl/kakiku_Lvl${toLevel}/crosswordLvl${toLevel}.html`;
    }, 1000);
  }, 7000);
}


// Fungsi baru untuk membuat background teka-teki pada layar transisi
function generateTransitionCrossword() {
  const bg = document.getElementById('transitionCrosswordBg');
  if (!bg) return;

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; // 
  const cols = Math.ceil(window.innerWidth / 35); // 
  const rows = Math.ceil(window.innerHeight / 35); // 

  for (let i = 0; i < cols * rows; i++) { // 
    const cell = document.createElement('div');
    cell.className = 'crossword-cell'; // 
    cell.textContent = chars[Math.floor(Math.random() * chars.length)];
    cell.style.animationDelay = `${Math.random() * 3}s`; // 
    bg.appendChild(cell);
  }
}

// Create balloon effect animation (REQUIREMENT 4)
function createBalloonEffect() {
  const balloonColors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff9900', '#9900ff'];
  const balloonCount = 100; // Number of balloons

  // Clear any existing balloons
  balloonContainer.innerHTML = '';

  // Create balloons
  for (let i = 0; i < balloonCount; i++) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';

    // Random positioning
    const leftPos = Math.random() * 100;
    balloon.style.left = `${leftPos}%`;

    // Random color
    const colorIndex = Math.floor(Math.random() * balloonColors.length);
    balloon.style.backgroundColor = balloonColors[colorIndex];

    // Random size
    const size = 20 + Math.random() * 30;
    balloon.style.width = `${size}px`;
    balloon.style.height = `${size * 1.5}px`;

    // Random animation duration
    const duration = 5 + Math.random() * 10;
    balloon.style.animationDuration = `${duration}s`;

    // Random delay
    const delay = Math.random() * 5;
    balloon.style.animationDelay = `${delay}s`;

    balloonContainer.appendChild(balloon);
  }
}

function retryLevel() {
  // Reset game state
    if (isPaused) {
    togglePlayPause();
  }
  score = 0;
  timer = 0;
  lockedAnswers.clear();
  checkedWords.clear();
  hintedWords.clear();
  if (twinkleInterval) clearInterval(twinkleInterval); // <-- TAMBAHKAN INI
  isDeveloperMode = false; // <-- TAMBAHKAN INI
  const devStar = document.getElementById('persistent-dev-star'); // <-- TAMBAHKAN INI
  if (devStar) devStar.remove(); // <-- TAMBAHKAN INI

  hintConfig.hintsUsed = 0;

  // Reset all inputs
  document.querySelectorAll('input').forEach(input => {
    input.value = '';
    input.readOnly = false;
    input.parentNode.classList.remove('correct', 'wrong', 'locked', 'hint-revealed');
  });

  // Remove hint icons
  document.querySelectorAll('.hint-icon').forEach(icon => icon.remove());

  // Update displays
  updateScoreDisplay();
  updateHintCounter();

  // Restart timer
  startTimer();
  startTwinkleEffect();

  // Clear balloons
  balloonContainer.innerHTML = '';
}



function goToMainMenu() {
  // In a real implementation, redirect to main menu
  if (confirm('Are you sure you want to quit this game?')) {
    window.location.href = '/home/home.html';
  }
}

// ===== CHEAT CODE SYSTEM =====
function handleCheatCode(event) {
  // Track key press
  const key = event.shiftKey ? 'Shift' : event.code;

  // Add key to sequence if not already at the end
  if (cheatKeys.length === 0 && key === 'Shift') {
    cheatKeys.push(key);
  } else if (cheatKeys.length === 1 && key === 'KeyF') {
    cheatKeys.push(key);
  } else if (cheatKeys.length === 2 && key === 'KeyW') {
    cheatKeys.push(key);

    // Complete sequence detected
    if (cheatKeys.join('') === CHEAT_SEQUENCE.join('')) {
      triggerCheatMode();
    }
    cheatKeys = []; // Reset sequence
  } else {
    cheatKeys = []; // Reset on wrong key
  }

  // Reset sequence after 1 second of inactivity
  clearTimeout(window.cheatTimeout);
  window.cheatTimeout = setTimeout(() => {
    cheatKeys = [];
  }, 1000);
}

function triggerCheatMode() {
  // Show developer popup
  isDeveloperMode = true; // <-- TAMBAHKAN INI
  createPersistentDeveloperStar(); // <-- TAMBAHKAN INI

  const developerPopup = document.getElementById('developer-popup');
  developerPopup.classList.add('active');

  // Hide popup after animation and trigger reveal
  setTimeout(() => {
    developerPopup.classList.remove('active');
    // Wait for fade out, then reveal answers
    setTimeout(() => {
      revealAllAnswers();
    }, 500);
  }, 1500);
}

function revealAllAnswers() {
  const allWords = [];

  // Collect all words that need to be revealed
  Object.keys(puzzleData.answers.across).forEach(number => {
    allWords.push({ number, direction: 'across', answer: puzzleData.answers.across[number] });
  });

  Object.keys(puzzleData.answers.down).forEach(number => {
    allWords.push({ number, direction: 'down', answer: puzzleData.answers.down[number] });
  });

  // Create floating words animation with developer style
  allWords.forEach((word, index) => {
    setTimeout(() => {
      createDeveloperFloatingWord(word);
    }, index * 200); // Stagger the animations
  });
}

function createDeveloperFloatingWord(wordData) {
  const startCell = findStartCell(wordData.number);
  if (!startCell) return;

  const gridRect = gridElement.getBoundingClientRect();
  const startCellElement = document.querySelector(`input[data-row="${startCell.row}"][data-col="${startCell.col}"]`);
  const startRect = startCellElement.getBoundingClientRect();

  // Create floating word element with developer style
  const floatingWord = document.createElement('div');
  floatingWord.className = 'developer-floating-word';
  floatingWord.textContent = wordData.answer;
  floatingWord.style.left = (startRect.left - gridRect.left) + 'px';
  floatingWord.style.top = (startRect.top - gridRect.top - 50) + 'px';

  gridElement.appendChild(floatingWord);

  // Animate word with throwing effect before filling the grid
  setTimeout(() => {
    fillWordInGrid(wordData);
    floatingWord.remove();
  }, 2000);
}

function fillWordInGrid(wordData) {
  const startCell = findStartCell(wordData.number);
  if (!startCell) return;

  let { row, col } = startCell;
  const answer = wordData.answer;

  // Fill each letter with a slight delay
  for (let i = 0; i < answer.length; i++) {
    setTimeout(() => {
      const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
      if (input) {
        input.value = answer[i];
        input.parentNode.classList.add('correct');
      }

      if (wordData.direction === 'across') {
        col++;
      } else {
        row++;
      }
    }, i * 100);
  }

  // Check answers after all letters are filled
  setTimeout(() => {
    checkAnswers();
  }, answer.length * 100 + 100);
}

// ===== RESTART WITH CONFIRMATION =====
function showRestartConfirmation() {
  // Dapatkan referensi ke settings popup yang sudah ada
  const settingsPopup = document.getElementById('settings-popup');
  const settingsDisplay = settingsPopup ? settingsPopup.style.display : 'none';

  // Sembunyikan settings popup tanpa menghapusnya
  if (settingsPopup) {
    settingsPopup.style.display = 'none';
  }

  // Gunakan modal dari CSS
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.style.display = 'block';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>Restart Game</h3>
      </div>
      <div class="modal-body">
        <p>Are you sure want to restart this game?</p>
      </div>
      <div class="modal-footer">
        <button id="confirm-yes" class="btn btn-danger">YES</button>
        <button id="confirm-no" class="btn btn-secondary">NO</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('confirm-yes').addEventListener('click', () => {
    modal.remove();
    retryLevel();
  });

  document.getElementById('confirm-no').addEventListener('click', () => {
    modal.remove();
    // Tampilkan kembali settings popup jika sebelumnya ditampilkan
    if (settingsPopup && settingsDisplay === 'flex') {
      settingsPopup.style.display = 'flex';
    }
  });
}

// ===== HINT SYSTEM =====
function calculateAvailableHints() {
  if (puzzleData && puzzleData.clues) {
    const acrossCount = Object.keys(puzzleData.clues.across).length;
    const downCount = Object.keys(puzzleData.clues.down).length;
    hintConfig.hintsAvailable = acrossCount + downCount;
  } else {
    hintConfig.hintsAvailable = 0;
  }
  updateHintCounter();
}
// Ganti kedua fungsi lama dengan versi final ini
function initMusicSystem() {
  // 1. Muat pengaturan dari localStorage (logika dari kedua versi)
  const savedSettings = localStorage.getItem('musicSettings');
  if (savedSettings) {
    musicSettings = JSON.parse(savedSettings);
  }

  // 2. Panggil fungsi untuk memuat & memainkan lagu YANG DISIMPAN (logika dari Versi Baru)
  // Pastikan Anda memiliki fungsi loadAndPlayMusic
  loadAndPlayMusic(musicSettings.src, musicSettings.fileName);

  // 3. Perbarui ikon UI saat game pertama kali dimuat (logika dari Versi Lama)
  const musicBtnIcon = document.querySelector('.sound-btn i');
  if (musicBtnIcon) {
    musicBtnIcon.className = musicSettings.isMuted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
  }
}

function loadAndPlayMusic(src, fileName) {
  if (currentMusic) currentMusic.pause();
  currentMusic = new Audio(src);
  currentMusic.loop = true;
  currentMusic.volume = musicSettings.volume / 100;
  currentMusic.muted = musicSettings.isMuted;
  currentMusic.play().catch(e => console.log("Audio play needs user interaction."));
  musicSettings.src = src;
  musicSettings.fileName = fileName;
}

function stopPreview() {
  if (previewAudio) {
    previewAudio.pause();
    previewAudio = null;
  }
}




function switchMusicView(viewName) {
  document.getElementById('music-main-view').classList.add('hidden');
  document.getElementById('music-library-view').classList.add('hidden');
  document.getElementById('music-upload-view').classList.add('hidden');
  document.getElementById(`music-${viewName}-view`).classList.remove('hidden');

  const title = document.getElementById('music-popup-title');
  if (viewName === 'main') title.textContent = 'Music Settings';
  if (viewName === 'library') title.textContent = 'Music Library';
  if (viewName === 'upload') title.textContent = 'Upload Song';
}



function triggerVolumeAnimation(slider) {
  const bubbleContainer = document.getElementById('volume-bubble-container');
  const note = document.createElement('i');
  const icons = ['fas fa-music', 'fas fa-compact-disc', 'fas fa-sliders-h'];
  const colors = ['#4b6cb7', '#182848', '#ff8c42', '#ff5c5c'];

  note.className = `volume-note ${icons[Math.floor(Math.random() * icons.length)]}`;
  note.style.color = colors[Math.floor(Math.random() * colors.length)];

  const sliderRect = slider.getBoundingClientRect();
  const thumbPosition = (slider.value / slider.max) * slider.offsetWidth;
  note.style.left = `${thumbPosition}px`;

  bubbleContainer.appendChild(note);
  setTimeout(() => { note.remove(); }, 1200);
}

// --- Akhir Blok Musik ---

function updateHintCounter() {
  const hintButton = document.querySelector('.hint-btn');
  let hintCounter = document.querySelector('.hint-counter');

  if (!hintCounter) {
    hintCounter = document.createElement('div');
    hintCounter.className = 'hint-counter';
    hintButton.appendChild(hintCounter);
  }

  // Update number of remaining hints
  const remainingHints = hintConfig.hintsAvailable - hintConfig.hintsUsed;
  hintCounter.textContent = remainingHints;

  // Update button appearance but keep it clickable
  if (remainingHints <= 0) {
    hintButton.classList.add('disabled');
  } else {
    hintButton.classList.remove('disabled');
  }
}

function showGameMessage(type, remainingSeconds = 0) {
  // Hentikan dan hapus pesan & animasi lama jika ada
  if (window.spinnerAnimationId) cancelAnimationFrame(window.spinnerAnimationId);
  const existingMessage = document.querySelector('.no-hint-message');
  if (existingMessage) existingMessage.remove();

  const messageDiv = document.createElement('div');
  messageDiv.className = 'no-hint-message';
  messageDiv.style.backgroundColor = 'rgba(215, 53, 49, 0.9)'; // Warna kontainer merah

  let innerHTML = '';

  switch (type) {
    case 'cooldown':
      // KASUS COOLDOWN: Buat elemen <canvas> dan teks
      innerHTML = `
                <canvas id="cooldown-spinner" width="80" height="80"></canvas>
                <div class="message-text">Hint is on cooldown. Please wait ${remainingSeconds} second(s).</div>
            `;
      break;

    case 'no-hints':
    default:
      // KASUS HINT HABIS: Tampilkan teks saja
      innerHTML = `
                <div class="message-text">Hint not available! You have reached the limit.</div>
            `;
      break;
  }

  messageDiv.innerHTML = innerHTML;
  document.body.appendChild(messageDiv);

  // Jika ini adalah cooldown, mulai animasi pada canvas
  if (type === 'cooldown') {
    startInteractiveSpinner('cooldown-spinner', 1500); // 1.5 detik per putaran
  }

  // Hapus pesan setelah 3.5 detik
  setTimeout(() => {
    if (window.spinnerAnimationId) cancelAnimationFrame(window.spinnerAnimationId);
    if (messageDiv.parentNode) messageDiv.remove();
  }, 3500);
}


/**
 * [FINAL] Pemicu utama untuk proses hint.
 * - Memiliki pengecekan cooldown di awal.
 * - Memulai cooldown langsung saat di-klik.
 * - TIDAK lagi memotong jatah hint di sini.
 */
function giveHint() {
  playClickSound();
  
  // 1. Cek jika hint sedang cooldown
  if (isHintOnCooldown) {
    const remainingMs = hintCooldownEndTime - Date.now();
    const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
    showGameMessage('cooldown', remainingSeconds);
    return;
  }

  // 2. Cek jika hint sudah habis
  const remainingHints = hintConfig.hintsAvailable - hintConfig.hintsUsed;
  if (remainingHints <= 0) {
    showGameMessage('no-hints');
    return;
  }

  // 3. Langsung mulai cooldown untuk mencegah klik ganda
  isHintOnCooldown = true;
  document.querySelector('.hint-btn').classList.add('cooldown');

  // 4. Tampilkan popup predictor dengan animasi teks "mencari"
  const spinnerPopup = document.getElementById('hint-random-predict');
  const spinnerText = document.getElementById('hint-spinner-text');

  if (spinnerPopup && spinnerText) {
    spinnerPopup.classList.add('visible');
    const outcomes = ["Analyzing possibilities...", "Calculating odds...", "Predicting outcome...", "Almost there..."];

    const spinInterval = setInterval(() => {
      spinnerText.innerHTML = `<h4>${outcomes[Math.floor(Math.random() * outcomes.length)]}</h4>`;
    }, 150);

    spinnerPopup.dataset.intervalId = spinInterval;
  }

  // 5. Jalankan animasi bola lampu (yang akan memanggil performHintSearch)
  showHintPopup();
}


/**
 * [FINAL] Logika utama untuk menjalankan hint.
 * - Menjalankan animasi kotak pencarian.
 * - Memilih soal dan membuka satu huruf.
 * - Memotong jatah hint HANYA JIKA berhasil.
 */
function performHintSearch() {
  const unfilledCells = getUnfilledCells();
  if (unfilledCells.length === 0) {
    const spinnerPopup = document.getElementById('hint-random-predict');
    if (spinnerPopup) spinnerPopup.classList.remove('visible');
    isHintOnCooldown = false;
    document.querySelector('.hint-btn').classList.remove('cooldown');
    return;
  }

  const searchIndicator = document.createElement('div');
  searchIndicator.className = 'hint-search-indicator';
  gridElement.appendChild(searchIndicator);

  let searchSteps = 0;
  const maxSearchSteps = 8;
  const searchDelay = 300;

  const moveInterval = setInterval(() => {
    const randomCell = unfilledCells[Math.floor(Math.random() * unfilledCells.length)];
    const cellRect = randomCell.getBoundingClientRect();
    const gridRect = gridElement.getBoundingClientRect();

    searchIndicator.style.top = (cellRect.top - gridRect.top) + 'px';
    searchIndicator.style.left = (cellRect.left - gridRect.left) + 'px';
    searchIndicator.style.width = cellRect.width + 'px';
    searchIndicator.style.height = cellRect.height + 'px';
    searchSteps++;

    if (searchSteps >= maxSearchSteps) {
      clearInterval(moveInterval);
      searchIndicator.remove();

      const eligibleWords = [];
      ['across', 'down'].forEach(direction => {
        Object.keys(puzzleData.clues[direction]).forEach(number => {
          const wordKey = `${direction}-${number}`;
          if (!isWordComplete(number, direction) && !hintedWords.has(wordKey)) {
            eligibleWords.push({ number, direction });
          }
        });
      });

      const spinnerPopup = document.getElementById('hint-random-predict');
      const spinnerText = document.getElementById('hint-spinner-text');
      clearInterval(parseInt(spinnerPopup.dataset.intervalId));

      if (eligibleWords.length === 0) {
        if (spinnerText) spinnerText.innerHTML = `<h4>No More Hints</h4><p>All questions hinted or completed.</p>`;
      } else {
        const wordToHint = eligibleWords[Math.floor(Math.random() * eligibleWords.length)];
        const { number, direction } = wordToHint;
        const answer = puzzleData.answers[direction][number];
        const startCell = findStartCell(number);
        let revealedChar = '';

        if (startCell) {
          for (let i = 0; i < answer.length; i++) {
            const row = startCell.row + (direction === 'down' ? i : 0);
            const col = startCell.col + (direction === 'across' ? i : 0);
            const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
            if (input && !input.value) {
              revealedChar = answer[i];
              input.value = revealedChar;
              input.parentNode.classList.add('hint-revealed');
              checkCurrentWords(input);
              break;
            }
          }
        }

        hintedWords.add(`${direction}-${number}`);

        if (spinnerText) {
          if (revealedChar) {
            spinnerText.innerHTML = `<h4>${number} ${direction.toUpperCase()}</h4><p>One letter revealed: "${revealedChar}"</p>`;
            
            // ---> INILAH TITIK PEMOTONGAN HINT YANG BENAR <---
            hintConfig.hintsUsed++;
            updateHintCounter();

          } else {
            spinnerText.innerHTML = `<h4>${number} ${direction.toUpperCase()}</h4><p>No empty cells to reveal.</p>`;
          }
        }
      }

      if (spinnerPopup) {
        const popupDuration = 3500;
        const finalCooldown = 1000;
        hintCooldownEndTime = Date.now() + popupDuration + finalCooldown;

        setTimeout(() => {
          spinnerPopup.classList.remove('visible');
          setTimeout(() => {
            isHintOnCooldown = false;
            document.querySelector('.hint-btn').classList.remove('cooldown');
          }, finalCooldown);
        }, popupDuration);
      }
    }
  }, searchDelay);
}

// Ganti total fungsi ini di crosswordLvl1.js

function showHintPopup() {
  // Check if hints are available (but still show popup even if disabled)
  const remainingHints = hintConfig.hintsAvailable - hintConfig.hintsUsed;
  if (remainingHints <= 0) {
    showGameMessage();
    return;
  }

  // Create popup element if it doesn't exist
  let popup = document.getElementById('hint-popup');
  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'hint-popup';
    popup.className = 'hint-popup';

    const icon = document.createElement('i');
    icon.className = 'fas fa-lightbulb';
    popup.appendChild(icon);

    document.body.appendChild(popup);
  }

  // Show and animate popup using CSS classes
  popup.style.display = 'flex';
  popup.classList.add('hint-popup-animate');

  // ---> PERBAIKAN KUNCI ADA DI BARIS INI <---
  // Kita simpan ID dari setTimeout ke variabel global kita.
  hintProcessTimeout = setTimeout(() => {
    popup.style.display = 'none';
    popup.classList.remove('hint-popup-animate');
    performHintSearch();
  }, 1500);
}

function getUnfilledCells() {
  const allInputs = document.querySelectorAll('.cell input');
  return Array.from(allInputs).filter(input => !input.value && !input.parentNode.classList.contains('correct'));
}

function getUnfilledWords() {
  const unfilledWords = {
    across: [],
    down: []
  };

  // Check across words
  Object.keys(puzzleData.answers.across).forEach(number => {
    if (!isWordComplete(number, 'across')) {
      unfilledWords.across.push(number);
    }
  });

  // Check down words
  Object.keys(puzzleData.answers.down).forEach(number => {
    if (!isWordComplete(number, 'down')) {
      unfilledWords.down.push(number);
    }
  });

  return unfilledWords;
}

function isWordComplete(number, direction) {
  const answer = puzzleData.answers[direction][number];
  const startCell = findStartCell(number);
  if (!startCell) return true; // Skip if start cell not found

  let { row, col } = startCell;

  for (let i = 0; i < answer.length; i++) {
    const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
    if (!input || !input.value) {
      return false; // Word is incomplete
    }

    // Move to next cell based on direction
    if (direction === 'across') {
      col++;
    } else {
      row++;
    }
  }

  return true; // Word is complete
}
// Tambahkan satu baris di awal fungsi ini
function showConfirmationDialog(title, message, onConfirm) {
    playClickSound();

    // ---> KUNCI PERBAIKAN: Selalu sembunyikan menu settings terlebih dahulu <---
    const settingsPopup = document.getElementById('settings-popup');
    if (settingsPopup) {
        settingsPopup.style.display = 'none';
    }

    // Sisa dari fungsi ini tetap sama...
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3>${title}</h3></div>
            <div class="modal-body"><p>${message}</p></div>
            <div class="modal-footer">
                <button id="confirm-yes" class="btn btn-danger">YES</button>
                <button id="confirm-no" class="btn btn-secondary">NO</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    modal.querySelector('#confirm-yes').addEventListener('click', () => {
        onConfirm();
        closeModal();
    });
    modal.querySelector('#confirm-no').addEventListener('click', closeModal);
}

function setupHintButton() {
  const hintButton = document.querySelector('.hint-btn');

  // Hapus event listener lama untuk mencegah penumpukan/duplikasi
  const newButton = hintButton.cloneNode(true);
  hintButton.parentNode.replaceChild(newButton, hintButton);

  // Tambahkan event listener utama untuk klik kiri yang memanggil fungsi hint
  newButton.addEventListener('click', giveHint);

  // Mekanisme klik kanan telah dihapus dari sini.

  // Inisialisasi penghitung jumlah hint saat permainan dimulai
  calculateAvailableHints();
}


function updateLevel(newLevel) {
  currentLevel = newLevel;
  hintConfig.currentLevel = newLevel;
  calculateAvailableHints();
}

// Ganti fungsi resetPuzzle menjadi seperti ini
function resetPuzzle() {
  playClickSound();
  showConfirmationDialog(
    'Restart Game',                             // Judul
    'Are you sure want to restart this game?',  // Pesan
    () => { retryLevel(); }                     // Aksi jika "YES"
  );
}
// ===== TIMER FUNCTIONS =====
function startTimer() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timer++;
    updateTimerDisplay();
  }, 1000);
}

function updateTimerDisplay() {
  const minutes = Math.floor(timer / 60).toString().padStart(2, '0');
  const seconds = (timer % 60).toString().padStart(2, '0');
  timerElement.textContent = `${minutes}:${seconds}`;
}

// Di crosswordLvl1.js

/**
 * [FUNGSI BARU] Menampilkan halaman tutorial di dalam sebuah pop-up iframe.
 */
function showTutorialAsPopup() {
  playClickSound();

  // === SOLUSI DIMULAI DI SINI ===
  // 1. Jeda permainan jika sedang berjalan saat tutorial dibuka
  if (!isPaused) {
    togglePlayPause();
  }
  // ===============================

  // Hapus pop-up lama jika ada untuk mencegah duplikasi
  const existingPopup = document.getElementById('tutorial-popup');
  if (existingPopup) {
    existingPopup.remove();
  }

  // Buat overlay
  const overlay = document.createElement('div');
  overlay.id = 'tutorial-popup';
  overlay.className = 'tutorial-popup-overlay';

  // Buat bingkai untuk iframe
  const frame = document.createElement('div');
  frame.className = 'tutorial-popup-frame';

  // Buat iframe yang akan memuat halaman tutorial
  const iframe = document.createElement('iframe');
  iframe.src = '../../tutorial/contoh.html?escape=disabled'; // Path ini sudah benar

  // Buat tombol tutup 'X'
  const closeBtn = document.createElement('span');
  closeBtn.className = 'tutorial-popup-close-btn';
  closeBtn.innerHTML = '&times;'; // Simbol 'X'

  // Fungsi untuk menutup pop-up
  const closePopup = () => {
    playClickSound();
    overlay.remove();

    // === SOLUSI DILANJUTKAN DI SINI ===
    // 2. Lanjutkan kembali permainan saat tutorial ditutup
    if (isPaused) {
      togglePlayPause();
    }
    // ==================================
  };

  closeBtn.addEventListener('click', closePopup);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closePopup();
    }
  });

  // Susun elemen-elemennya
  frame.appendChild(iframe);
  overlay.appendChild(frame);
  overlay.appendChild(closeBtn);

  // Tambahkan pop-up ke body
  document.body.appendChild(overlay);
}



// Ganti dengan versi yang lebih bersih ini
// Ganti fungsi showSettingsPopup Anda dengan versi lengkap di bawah ini

function showSettingsPopup() {
  playClickSound();

  // Secara otomatis pause game jika belum di-pause saat menu settings dibuka
  if (!isPaused) {
    togglePlayPause();
  }

  let settingsPopup = document.getElementById('settings-popup');

  // Buat elemen pop-up hanya jika belum pernah dibuat sebelumnya
  if (!settingsPopup) {
    settingsPopup = document.createElement('div');
    settingsPopup.id = 'settings-popup';
    settingsPopup.className = 'settings-popup';

    // innerHTML dengan urutan dan teks tombol yang sudah diperbaiki
    settingsPopup.innerHTML = `
            <div class="settings-content">
                <h2>Settings</h2>
                <button class="settings-popup-btn" id="restart-btn-settings">RESTART GAME</button>
                <button class="settings-popup-btn" id="music-btn-settings">MUSIC SETTINGS</button>
                <button class="settings-popup-btn" id="howto-btn-settings">HOW TO PLAY</button>
                <button class="settings-popup-btn" id="quit-btn-settings">QUIT GAME</button>
                <button class="settings-popup-btn" id="resume-btn-settings">RESUME</button>
            </div>
        `;
    document.body.appendChild(settingsPopup);

    // --- Event Listener yang Sudah Diperbaiki Ditempatkan di Sini ---

    // Listener untuk tombol Restart
    document.getElementById('restart-btn-settings').addEventListener('click', () => resetPuzzle());

    // Listener untuk tombol Music Settings
    document.getElementById('music-btn-settings').addEventListener('click', () => {
      // Sembunyikan pop-up settings SEBELUM membuka pop-up musik
      settingsPopup.style.display = 'none';
      showMusicSettingsPopup();
    });

    // Listener untuk tombol How To Play

    document.getElementById('howto-btn-settings').onclick = () => {
      // Sembunyikan menu settings terlebih dahulu
      document.getElementById('settings-popup').style.display = 'none';

      // Panggil fungsi untuk menampilkan tutorial dalam pop-up
      showTutorialAsPopup();
    };

    // Listener untuk tombol Quit Game
    document.getElementById('quit-btn-settings').addEventListener('click', () => {
      // Panggil fungsi konfirmasi generik yang akan menangani semuanya
      showConfirmationDialog(
        'Quit Game',
        'Are you want to exit this game?',
        () => { window.location.href = '/home/home.html'; }
      );
    });

    // Listener untuk tombol Resume
    document.getElementById('resume-btn-settings').addEventListener('click', () => {
      settingsPopup.style.display = 'none';
      // Jika game sedang di-pause, lanjutkan kembali
      if (isPaused) {
        togglePlayPause();
      }
    });
  }

  // Tampilkan pop-up settings
  settingsPopup.style.display = 'flex';
}
// ===== GANTI DENGAN VERSI BARU INI =====
function showHowToPlay() {
  // Baris ini akan membuka 'tutorial.html' di sebuah tab baru.
  window.open('/tutorial/contoh.html', '_blank');
}

// ===== LEADERBOARD SYSTEM =====
function saveCompletionData() {
  const nickname = localStorage.getItem('nickname') || 'Anonymous';
  const selectedProfile = localStorage.getItem('selectedProfile') || 'Profile Image/Emoji (1).png';

  // Get current level from level-badge
  const levelBadge = document.querySelector('.level-badge');
  const currentLevelText = levelBadge ? levelBadge.textContent.replace('LvL : ', '') : currentLevel;
  const levelNum = parseInt(currentLevelText);

  // Prepare level data
  const levelData = {
    level: levelNum,
    time: timer,
    hints: hintConfig.hintsUsed,
    completedAt: new Date().toISOString()
  };

  // Get existing player data or create new
  let playerData = JSON.parse(localStorage.getItem('playerData')) || {
    nickname: nickname,
    profile: selectedProfile,
    levels: {},
    totalTime: 0,
    totalHints: 0
  };

  // Update level data
  playerData.levels[levelNum] = levelData;

  // Recalculate totals
  playerData.totalTime = 0;
  playerData.totalHints = 0;
  Object.values(playerData.levels).forEach(level => {
    playerData.totalTime += level.time;
    playerData.totalHints += level.hints;
  });

  // Save back to localStorage
  localStorage.setItem('playerData', JSON.stringify(playerData));
}

function showLeaderboard() {
  // Redirect to leaderboard page
  window.location.href = '../../allboard/lvlallboard/lvlgo/leaderboard2/LeaderBoard.html';
}

// ===== TAMBAHKAN FUNGSI BARU INI =====
function startHeaderAnimation() {
  const kakikuText = document.querySelector('.kakiku-style');
  const copyrightText = document.querySelector('.copyright-style');

  // Pastikan kedua elemen ada sebelum memulai interval
  if (!kakikuText || !copyrightText) {
    return;
  }

  // Atur interval untuk bergantian setiap 3 detik
  setInterval(() => {
    kakikuText.classList.toggle('hidden');
    copyrightText.classList.toggle('hidden');
  }, 3000);
}


// ==========================================================
// ===== BLOK FUNGSI INTERAKSI, NAVIGASI, & ZOOM (FINAL) =====
// ==========================================================

// --- FUNGSI INISIALISASI ---
// ===== INPUT, NAVIGATION, AND ZOOM LOGIC (REVISED) =====

/**
 * Creates the grid and attaches the correct, minimal event listeners.
 */
function initializeGrid() {
  gridElement.innerHTML = '';
  for (let row = 0; row < puzzleData.grid.length; row++) {
    for (let col = 0; col < puzzleData.grid[row].length; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (!puzzleData.cellFilled[row][col]) {
        cell.classList.add('empty-cell');
      } else {
        const input = document.createElement('input');
        input.maxLength = 1;
        input.dataset.row = row;
        input.dataset.col = col;

        // Attach ONLY these two listeners to the input cells
        input.addEventListener('input', handleInput);
        input.addEventListener('keydown', handleKeydown);
        input.addEventListener('click', handleCellClick);
        input.addEventListener('focus', handleFocus);

        cell.appendChild(input);
        const cellValue = puzzleData.grid[row][col];
        if (cellValue !== '') {
          const numberSpan = document.createElement('span');
          numberSpan.className = 'cell-number';
          numberSpan.textContent = cellValue;
          cell.appendChild(numberSpan);
        }
      }
      gridElement.appendChild(cell);
    }
  }
}

/**
 * Handles what happens right after a character is typed into a cell.
 * This is where the main "skip to next empty cell" logic lives.
 */
function handleInput(event) {
  const input = event.target;

  // If the input is empty (e.g., from a backspace), we don't need to navigate forward.
  if (!input.value) {
    checkAnswers();
    return;
  }

  // Standardize to uppercase and play a sound.
  input.value = input.value.toUpperCase();
  playFillSound();

  // --- The Automatic Skip Logic ---
  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);
  const wordNumber = findWordNumber(row, col, activeDirection);

  if (wordNumber) {
    const answer = puzzleData.answers[activeDirection][wordNumber];
    const startCell = findStartCell(wordNumber);
    const currentIndex = (activeDirection === 'across') ? (col - startCell.col) : (row - startCell.row);

    // Only move if we are not on the last letter of the word.
    if (currentIndex < answer.length - 1) {
      // Start looking from the very next cell.
      for (let i = currentIndex + 1; i < answer.length; i++) {
        const nextRow = startCell.row + (activeDirection === 'down' ? i : 0);
        const nextCol = startCell.col + (activeDirection === 'across' ? i : 0);
        const nextInput = document.querySelector(`input[data-row="${nextRow}"][data-col="${nextCol}"]`);

        // This is the condition you wanted:
        // Move focus IF the next cell is NOT locked AND IS empty.
        if (nextInput && !nextInput.readOnly && !nextInput.value) {
          nextInput.focus();
          break; // Important: Stop after finding the first valid cell.
        }
      }
    }
  }

  // Always check the board state after an input.
  checkAnswers();
}

// crosswordLvl1.js

// Ganti keseluruhan fungsi handleKeydown dengan versi final ini
function handleKeydown(event) {
  const input = event.target;
  const key = event.key;
  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);

  // Bagian 1: Logika untuk tombol panah dan spasi (Navigasi)
  // Logika ini tidak diubah karena navigasi harus selalu bebas.
  if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', ' '].includes(key)) {
    event.preventDefault();
    if (key === 'ArrowRight') moveFocus(row, col + 1);
    if (key === 'ArrowLeft') moveFocus(row, col - 1);
    if (key === 'ArrowDown') moveFocus(row + 1, col);
    if (key === 'ArrowUp') moveFocus(row - 1, col);
    if (key === ' ') {
      activeDirection = activeDirection === 'across' ? 'down' : 'across';
      // Panggil updateInteractionState untuk memperbarui highlight dan kartu soal
      updateInteractionState(row, col, activeDirection);
    }
    return;
  }

  // Bagian 2: Logika untuk tombol Backspace
  if (key === 'Backspace') {
    // Gunakan fungsi penjaga! Cegah penghapusan jika kata di arah ini terkunci.
    if (!isCellEditable(row, col, activeDirection)) {
      event.preventDefault();
      input.parentNode.classList.add('shake-locked');
      setTimeout(() => { input.parentNode.classList.remove('shake-locked'); }, 400);
      return;
    }
    // Jika sel kosong, baru mundur. Jika ada isinya, biarkan default browser menghapus isinya.
    if (input.value === '') {
      event.preventDefault();
      const prevCell = findPrevCell(row, col, activeDirection);
      if (prevCell) {
        prevCell.focus();
      }
    }
    return; // Hentikan eksekusi setelah menangani backspace
  }

  // Bagian 3: Logika untuk pengetikan karakter (A-Z, 0-9)
  if (key.length === 1 && /^[a-zA-Z0-9]$/.test(key)) {
    event.preventDefault();

    // Gunakan fungsi penjaga! Blokir input jika kata di arah ini terkunci.
    if (!isCellEditable(row, col, activeDirection)) {
      input.parentNode.classList.add('shake-locked');
      setTimeout(() => { input.parentNode.classList.remove('shake-locked'); }, 400);
      return;
    }

    // Jika lolos dari penjaga, lanjutkan proses seperti biasa.
    input.value = key.toUpperCase();
    playFillSound();
    checkCurrentWords(input);
    moveToNextAvailableCell(input);
  }
}

/**
 * [BARU/HELPER] Fungsi untuk mencari sel sebelumnya dalam satu kata.
 */
function findPrevCell(row, col, direction) {
  if (direction === 'across') {
    col--;
  } else {
    row--;
  }

  // Terus mundur jika sel berikutnya tidak valid atau kosong
  while (row >= 0 && col >= 0) {
    const prevInput = document.querySelector(`input[data-row="<span class="math-inline">\{row\}"\]\[data\-col\="</span>{col}"]`);
    if (prevInput) return prevInput;

    if (direction === 'across') {
      col--;
    } else {
      row--;
    }
  }
  return null;
}

function isCharInCellCorrect(input) {
  if (!input.value) return false; // Sel kosong tidak bisa dinilai benar

  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);
  const char = input.value.toUpperCase();

  // Cek jawaban 'across'
  const acrossWordNum = findWordNumber(row, col, 'across');
  if (acrossWordNum) {
    const acrossAnswer = puzzleData.answers.across[acrossWordNum];
    const acrossStartIndex = findStartCell(acrossWordNum).col;
    if (acrossAnswer[col - acrossStartIndex] === char) return true;
  }

  // Cek jawaban 'down'
  const downWordNum = findWordNumber(row, col, 'down');
  if (downWordNum) {
    const downAnswer = puzzleData.answers.down[downWordNum];
    const downStartIndex = findStartCell(downWordNum).row;
    if (downAnswer[row - downStartIndex] === char) return true;
  }

  return false;
}

/**
 * [BARU] Mencari dan fokus ke sel kosong berikutnya di dalam kata yang aktif.
 */
function findAndFocusNextEmptyCellInWord(currentInput) {
  const row = parseInt(currentInput.dataset.row);
  const col = parseInt(currentInput.dataset.col);
  const wordNumber = findWordNumber(row, col, activeDirection);

  if (wordNumber) {
    const answer = puzzleData.answers[activeDirection][wordNumber];
    const startCell = findStartCell(wordNumber);
    if (!startCell) return;

    const currentIndex = (activeDirection === 'across') ? (col - startCell.col) : (row - startCell.row);

    for (let i = currentIndex + 1; i < answer.length; i++) {
      const nextRow = startCell.row + (activeDirection === 'down' ? i : 0);
      const nextCol = startCell.col + (activeDirection === 'across' ? i : 0);
      const nextInput = document.querySelector(`input[data-row="${nextRow}"][data-col="${nextCol}"]`);

      if (nextInput && nextInput.value === '') {
        nextInput.focus();
        return;
      }
    }
  }
}
// crosswordLvl1.js

/**
 * [DIPERBARUI] Menangani klik pada sel. Kini ia mengatur flag untuk mencegah
 * panggilan ganda ke updateInteractionState.
 */
function handleCellClick(event) {
  event.stopPropagation();
  const input = event.target.closest('.cell')?.querySelector('input');
  if (!input) return;

  // KUNCI PERBAIKAN: Blokir handleFocus untuk sesaat
  blockFocusHandler = true;

  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);

  // Panggil "otak" untuk memperbarui UI
  updateInteractionState(row, col);

  // Setelah jeda singkat, izinkan kembali handleFocus berjalan normal.
  // Ini memberi cukup waktu bagi event 'focus' untuk selesai tanpa memicu apa pun.
  setTimeout(() => {
    blockFocusHandler = false;
  }, 50);
}

/**
 * [DIPERBARUI] Menangani saat sel menerima fokus.
 * Kini ia tidak akan berjalan jika dipicu oleh klik langsung.
 */
function handleFocus(event) {
  // KUNCI PERBAIKAN: Jika flag sedang aktif (karena handleCellClick),
  // hentikan eksekusi fungsi ini.
  if (blockFocusHandler) {
    return;
  }

  const input = event.target;
  const row = parseInt(input.dataset.row);
  const col = parseInt(input.dataset.col);

  // Panggil "otak" utama untuk menyinkronkan UI (ini penting untuk navigasi keyboard).
  updateInteractionState(row, col);
}


function moveToNextAvailableCell(currentInput) {
  const row = parseInt(currentInput.dataset.row);
  const col = parseInt(currentInput.dataset.col);
  const wordNumber = findWordNumber(row, col, activeDirection);

  if (!wordNumber) return;

  const answer = puzzleData.answers[activeDirection][wordNumber];
  const startCell = findStartCell(wordNumber);
  const currentIndex = (activeDirection === 'across') ? (col - startCell.col) : (row - startCell.row);

  // Mulai pencarian dari sel setelah sel saat ini
  for (let i = currentIndex + 1; i < answer.length; i++) {
    const nextRow = startCell.row + (activeDirection === 'down' ? i : 0);
    const nextCol = startCell.col + (activeDirection === 'across' ? i : 0);
    const nextInput = document.querySelector(`input[data-row="${nextRow}"][data-col="${nextCol}"]`);

    if (nextInput) {
      // Jika sel berikutnya SUDAH BENAR isinya, lanjutkan loop (SKIP).
      if (isCharInCellCorrect(nextInput)) {
        continue;
      } else {
        // Jika sel berikutnya kosong atau salah, ini target kita.
        nextInput.focus();
        return; // Berhenti setelah menemukan target.
      }
    }
  }
}
/**
 * Moves focus with arrow keys, attempting to skip locked cells.
 */
function moveFocus(row, col) {
  // Check grid boundaries
  if (row < 0 || row >= puzzleData.grid.length || col < 0 || col >= puzzleData.grid[row].length || !puzzleData.cellFilled[row][col]) {
    return false;
  }
  const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
  if (input) {
    input.focus();
    return true;
  }
  return false;
}

// GANTI FUNGSI INI DI crosswordLvl1.js
async function updateInteractionState(row, col, forcedDirection = null) {
  // Langkah 1: Tentukan Arah Aktif (Logika ini tetap sama)
  const isReclick = currentFocus && currentFocus.row === row && currentFocus.col === col;

  if (forcedDirection) {
    activeDirection = forcedDirection;
  } else if (isReclick) {
    activeDirection = (activeDirection === 'down') ? 'down' : 'across';
  } else {
    activeDirection = findWordNumber(row, col, 'across') ? 'across' : 'down';
  }

  currentFocus = { row, col };
  const activeWordNumber = findWordNumber(row, col, activeDirection);

  // Langkah 2: Bersihkan Efek Visual Sebelumnya DAN TUNGGU
  await clearPreviousUIState();

  if (!activeWordNumber) return; // Keluar jika klik di luar kata

  // Langkah 3: Tampilkan UI Baru (HANYA SETELAH langkah 2 selesai)
  applyGridHighlights(activeWordNumber, activeDirection);
  updateCluePanelHighlight(activeWordNumber, activeDirection);
  enterZoomMode(activeWordNumber, activeDirection);
  showClueCard(activeWordNumber, activeDirection); // Menggunakan mesin kartu baru kita
}

function checkWord(number, direction) {
  const answer = puzzleData.answers[direction][number];
  const startCell = findStartCell(number);
  if (!startCell) return false;

  let { row, col } = startCell;
  let userAnswer = '';
  const cellsForWord = [];

  for (let i = 0; i < answer.length; i++) {
    const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
    if (input) {
      userAnswer += input.value.toUpperCase();
      cellsForWord.push(input);
    }
    if (direction === 'across') col++;
    else row++;
  }

  const isCorrect = userAnswer.length === answer.length && userAnswer === answer;
  const wordKey = `${direction}-${number}`;

  if (isCorrect) {
    cellsForWord.forEach(input => {
      const cell = input.parentNode;
      cell.classList.remove('wrong', 'hint-revealed');
      cell.classList.add('locked', 'correct');
    });

    if (!lockedAnswers.has(wordKey)) {
      lockedAnswers.add(wordKey);
      score = lockedAnswers.size;
      const anchorCell = cellsForWord[cellsForWord.length - 1].parentNode;
      showFloatingStar(anchorCell);

      // =====↓↓↓ TAMBAHKAN BLOK KODE INI ↓↓↓=====
      const scoreStar = document.querySelector('.score-badge i');
      if (scoreStar) {
        // Tambahkan kelas animasi
        scoreStar.classList.add('star-animate');

        // Hapus kelas animasi setelah 1 detik agar bisa dipicu lagi
        setTimeout(() => {
          scoreStar.classList.remove('star-animate');
        }, 1000);
      }
      // =====↑↑↑ AKHIR DARI BLOK TAMBAHAN ↑↑↑=====



      const remainingHints = hintConfig.hintsAvailable - hintConfig.hintsUsed;
      if (remainingHints > 0 && !hintedWords.has(wordKey)) {
        hintConfig.hintsUsed++;
        hintedWords.add(wordKey);
        updateHintCounter();
      }
    }
  } else {
    cellsForWord.forEach(input => {
      if (!input.parentNode.classList.contains('locked')) {
        input.parentNode.classList.remove('correct');
        if (userAnswer.length === answer.length) {
          input.parentNode.classList.add('wrong');
        } else {
          input.parentNode.classList.remove('wrong');
        }
      }
    });

    if (userAnswer.length === answer.length) {
      clearWrongLetters(number, direction);
    }
  }

  updateScoreDisplay();
  checkLevelComplete();
  return isCorrect;
}

function clearWrongLetters(number, direction) {
  const startCell = findStartCell(number);
  const answer = puzzleData.answers[direction][number];
  if (!startCell || !answer) return;

  let { row, col } = startCell;

  for (let i = 0; i < answer.length; i++) {
    const input = document.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
    const expected = answer[i].toUpperCase();

    if (input && input.value.toUpperCase() !== expected) {
      input.value = ''; // clear wrong letter
    }

    if (direction === 'across') col++;
    else row++;
  }
}


// GANTI FUNGSI INI DI crosswordLvl1.js
async function clearPreviousUIState() {
  // Hapus highlight dari semua sel di grid
  document.querySelectorAll('.cell input.highlight, .cell input.highlight-main').forEach(input => {
    input.classList.remove('highlight', 'highlight-main');
  });
  // Hapus highlight dari panel petunjuk
  document.querySelectorAll('.clue-item.active').forEach(item => item.classList.remove('active'));

  // Tunggu sampai animasi zoom yang lama BENAR-BENAR selesai
  await exitZoomMode();
}


function applyGridHighlights(wordNumber, direction) {
  const answer = puzzleData.answers[direction][wordNumber];
  const startCell = findStartCell(wordNumber);
  if (!startCell) return;

  for (let i = 0; i < answer.length; i++) {
    const r = startCell.row + (direction === 'down' ? i : 0);
    const c = startCell.col + (direction === 'across' ? i : 0);
    const input = document.querySelector(`input[data-row="${r}"][data-col="${c}"]`);
    if (input) input.classList.add('highlight');
  }

  const mainInput = document.querySelector(`input[data-row="${currentFocus.row}"][data-col="${currentFocus.col}"]`);
  if (mainInput) mainInput.classList.add('highlight-main');
}

/**
 * [BARU] Memperbarui highlight pada panel daftar petunjuk.
 */
function updateCluePanelHighlight(wordNumber, direction) {
  const clueElement = document.querySelector(`.clue-item[data-number="${wordNumber}"][data-direction="${direction}"]`);
  if (clueElement) {
    clueElement.classList.add('active');
    clueElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function showZoomIndicator(startCell, length, direction) {
  const indicator = document.createElement('div');
  indicator.id = 'zoom-indicator';
  indicator.className = 'zoomed-word-indicator';

  const firstCellElement = document.querySelector(`input[data-row="<span class="math-inline">\{startCell\.row\}"\]\[data\-col\="</span>{startCell.col}"]`).parentNode;
  const gridRect = gridElement.getBoundingClientRect();
  const firstCellRect = firstCellElement.getBoundingClientRect();

  indicator.style.top = `${firstCellRect.top - gridRect.top}px`;
  indicator.style.left = `${firstCellRect.left - gridRect.left}px`;

  if (direction === 'across') {
    const endCellCol = startCell.col + length - 1;
    const lastCellElement = document.querySelector(`input[data-row="<span class="math-inline">\{startCell\.row\}"\]\[data\-col\="</span>{endCellCol}"]`).parentNode;
    const lastCellRect = lastCellElement.getBoundingClientRect();
    indicator.style.width = `${lastCellRect.right - firstCellRect.left}px`;
    indicator.style.height = `${firstCellRect.height}px`;
  } else {
    const endCellRow = startCell.row + length - 1;
    const lastCellElement = document.querySelector(`input[data-row="<span class="math-inline">\{endCellRow\}"\]\[data\-col\="</span>{startCell.col}"]`).parentNode;
    const lastCellRect = lastCellElement.getBoundingClientRect();
    indicator.style.width = `${firstCellRect.width}px`;
    indicator.style.height = `${lastCellRect.bottom - firstCellRect.top}px`;
  }
  gridElement.appendChild(indicator);
}

function clearZoom() {
  clearZoomOverlay();
  // Baris hideClueCard() sudah dihapus, ini akan menghentikan bug.
}

function clearZoomOverlay() {
  const overlay = document.getElementById('zoom-clone-overlay');
  if (overlay) {
    overlay.remove();
  }
  if (zoomIndicator) {
    zoomIndicator.remove();
    zoomIndicator = null;
  }
}

// Di file crosswordLvl1.js

function enterZoomMode(wordNumber, direction) {
  if (document.getElementById('zoom-overlay')) return;

  const answer = puzzleData.answers[direction][wordNumber];
  const startCell = findStartCell(wordNumber);
  if (!startCell) return;

  const CLONED_CELL_SIZE = 35;
  const CLONED_CELL_GAP = 8;

  const overlay = document.createElement('div');
  overlay.id = 'zoom-overlay';

  const contentWrapper = document.createElement('div');
  contentWrapper.className = 'zoom-content-wrapper';

  const externalNumber = document.createElement('div');
  externalNumber.className = 'zoom-clue-number';
  externalNumber.textContent = wordNumber;

  const holder = document.createElement('div');
  holder.id = 'cloned-word-holder';
  holder.style.flexDirection = (direction === 'down') ? 'column' : 'row';

  if (direction === 'across') {
    contentWrapper.style.flexDirection = 'row';
    contentWrapper.style.gap = '20px';
  } else {
    contentWrapper.style.flexDirection = 'column';
    contentWrapper.style.gap = '15px';
  }

  contentWrapper.appendChild(externalNumber);
  contentWrapper.appendChild(holder);

  const boundaryBox = document.querySelector('.grid-wrapper');
  if (!boundaryBox) return;
  const boundaryRect = boundaryBox.getBoundingClientRect();

  let initialHolderWidth, initialHolderHeight;
  const wordLength = answer.length;

  if (direction === 'across') {
    initialHolderWidth = (wordLength * CLONED_CELL_SIZE) + ((wordLength - 1) * CLONED_CELL_GAP);
    initialHolderHeight = CLONED_CELL_SIZE;
  } else {
    initialHolderWidth = CLONED_CELL_SIZE;
    initialHolderHeight = (wordLength * CLONED_CELL_SIZE) + ((wordLength - 1) * CLONED_CELL_GAP);
  }

  const safePadding = 40;
  const maxAllowedWidth = boundaryRect.width - safePadding;
  const maxAllowedHeight = boundaryRect.height - safePadding;
  const scaleX = initialHolderWidth > maxAllowedWidth ? maxAllowedWidth / initialHolderWidth : 1;
  const scaleY = initialHolderHeight > maxAllowedHeight ? maxAllowedHeight / initialHolderHeight : 1;
  const finalScale = Math.min(scaleX, scaleY);

  contentWrapper.style.transform = `scale(${finalScale})`;
  overlay.appendChild(contentWrapper);
  boundaryBox.appendChild(overlay);

  const clonedInputs = [];
  for (let i = 0; i < wordLength; i++) {
    const r = startCell.row + (direction === 'down' ? i : 0);
    const c = startCell.col + (direction === 'across' ? i : 0);
    const originalInput = document.querySelector(`input[data-row="${r}"][data-col="${c}"]`);

    if (originalInput) {
      const originalCell = originalInput.parentNode;
      const clonedCell = originalCell.cloneNode(true);

      if (i === 0) {
        const internalNumber = clonedCell.querySelector('.cell-number');
        if (internalNumber) {
          internalNumber.style.display = 'none';
        }
      }

      const clonedInput = clonedCell.querySelector('input');
      clonedInput.value = originalInput.value;
      clonedCell.style.width = `${CLONED_CELL_SIZE}px`;
      clonedCell.style.height = `${CLONED_CELL_SIZE}px`;
      clonedInput.style.fontSize = '18px';
      clonedCell.style.opacity = 0;
      clonedCell.animate([
        { opacity: 0, transform: 'translateY(15px) scale(0.9)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ], {
        duration: 400,
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        delay: i * 50,
        fill: 'forwards'
      });

      clonedInput.addEventListener('keydown', (e) => handleZoomKeyDown(e, clonedInputs, i));
      
      // --- PERUBAHAN UTAMA ADA DI DALAM EVENT LISTENER INI ---
      clonedInput.addEventListener('input', () => {
        // Logika lama yang sudah ada (tetap dipertahankan)
        originalInput.value = clonedInput.value.toUpperCase();
        checkCurrentWords(originalInput);

        // --- LOGIKA BARU UNTUK PINDAH OTOMATIS ---
        // Jika user mengetik sesuatu (bukan menghapus) dan ini bukan kotak terakhir
        if (clonedInput.value && i < clonedInputs.length - 1) {
          // Pindahkan fokus ke kotak berikutnya
          clonedInputs[i + 1].focus();
        }
        // --- AKHIR DARI LOGIKA BARU ---

        // Logika lama untuk cek jawaban dan animasi (tetap dipertahankan)
        const userAnswer = clonedInputs.map(inp => inp.value).join('');
        if (userAnswer.length === answer.length) {
          if (userAnswer.toUpperCase() === answer) {
            const celebratoryKeyframes = [
              { transform: contentWrapper.style.transform, opacity: 1, offset: 0 },
              { transform: `${contentWrapper.style.transform} scale(1.05)`, opacity: 1, offset: 0.3 },
              { transform: `${contentWrapper.style.transform} scale(0.5) rotate(10deg)`, opacity: 0, offset: 1 }
            ];
            const animation = contentWrapper.animate(celebratoryKeyframes, { duration: 600, easing: 'ease-in-out' });
            animation.finished.then(() => exitZoomMode());
          } else {
            contentWrapper.animate([
              { transform: `scale(${finalScale}) translateX(0px)` },
              { transform: `scale(${finalScale}) translateX(-10px)` },
              { transform: `scale(${finalScale}) translateX(10px)` },
              { transform: `scale(${finalScale}) translateX(-10px)` },
              { transform: `scale(${finalScale}) translateX(0px)` }
            ], { duration: 500, easing: 'ease-in-out' });
          }
        }
      });
      holder.appendChild(clonedCell);
      clonedInputs.push(clonedInput);
    }
  }

  const firstEditable = clonedInputs.find(input => !input.readOnly);
  if (firstEditable) firstEditable.focus();

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) exitZoomMode();
  });
}


/**
 * [BARU] Fungsi pembantu untuk menangani navigasi keyboard di dalam mode zoom.
 */
function handleZoomKeyDown(event, clonedInputs, index) {
  const key = event.key;
  const currentInput = clonedInputs[index];

  // Navigasi Maju (ArrowRight/ArrowDown)
  if ((key === 'ArrowRight' || key === 'ArrowDown') && index < clonedInputs.length - 1) {
    event.preventDefault();
    clonedInputs[index + 1].focus();
  }
  // Navigasi Mundur (ArrowLeft/ArrowUp)
  else if ((key === 'ArrowLeft' || key === 'ArrowUp') && index > 0) {
    event.preventDefault();
    clonedInputs[index - 1].focus();
  }
  // Navigasi dengan Backspace
  else if (key === 'Backspace' && currentInput.value === '' && index > 0) {
    event.preventDefault();
    clonedInputs[index - 1].focus();
  }
}

// GANTI TOTAL FUNGSI exitZoomMode ANDA DENGAN VERSI BARU INI
function exitZoomMode() {
  return new Promise(resolve => {
    const overlay = document.getElementById('zoom-overlay');
    if (!overlay) {
      resolve();
      return;
    }

    // KUNCI ANIMASI KELUAR (UMUM): Animasi 'jatuh' yang lebih halus
    const holder = document.getElementById('cloned-word-holder');
    if (holder) {
      holder.animate([
        { transform: holder.style.transform, opacity: 1 },
        { transform: `${holder.style.transform} translateY(20px) scale(0.8)`, opacity: 0 }
      ], { duration: 300, easing: 'ease-in' });
    }

    // Animasi memudar untuk latar belakang
    const outAnimation = overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in' });

    outAnimation.finished.then(() => {
      overlay.remove();
      resolve();
    });
  });
}
function handleCloseButtonClick(e) {
  e.stopPropagation(); // Mencegah drag terpicu

  // Logika "Disable Fitur" 
  const now = new Date().getTime();
  closeBtnClicks.push(now);

  // Hanya simpan klik dalam 3 detik terakhir
  closeBtnClicks = closeBtnClicks.filter(time => (now - time) < 3000);

  if (closeBtnClicks.length >= 4) {
    if (confirm("Are you sure you want to disable this feature card? It will not turn on again until the next level.")) {
      isClueCardDisabled = true; // 
    }
    closeBtnClicks = []; // Reset counter
  }

  hideClueCard(); // Tutup kartu dengan animasi flip 
}



// FUNGSI UNTUK DRAG-AND-DROP 
function makeElementDraggable(elmnt) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  const header = elmnt.querySelector(".clue-card-header");

  if (header) {
    // Jika ada header, drag dari header
    header.onmousedown = dragMouseDown;
  } else {
    // Jika tidak, drag dari mana saja di elemen
    elmnt.onmousedown = dragMouseDown;
  }

  function dragMouseDown(e) {
    e = e || window.event;
    e.preventDefault();
    // Dapatkan posisi kursor awal
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    // Panggil fungsi saat kursor bergerak
    document.onmousemove = elementDrag;
    elmnt.classList.add('dragging'); // Tambah transparansi 
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    // Hitung posisi kursor baru
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    // Atur posisi elemen baru
    elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
    elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
  }

  function closeDragElement() {
    // Berhenti menggeser saat tombol mouse dilepas
    document.onmouseup = null;
    document.onmousemove = null;
    elmnt.classList.remove('dragging'); // Hapus transparansi
  }
}

async function saveScoreAndGoToLeaderboard() {
  // --- 1. Gather Final Game Data from the game's variables ---
  const nickname = localStorage.getItem('nickname') || 'Anonymous';
  const profileImage = localStorage.getItem('selectedProfile') || 'Profile Image/Emoji (1).png';

  // Get the final time and hints directly from the game's state
  const finalTime = timer;
  const finalHints = hintConfig.hintsUsed;

  const playerData = {
    nickname: nickname,
    profileImage: profileImage,
    totalTime: finalTime,
    totalHints: finalHints
  };

  try {
    // --- 2. Send Data to the Server ---
    // This fetch call sends the player's data to the Node.js server.
    const response = await fetch('http://localhost:3000/api/save-score', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(playerData)
    });

    if (!response.ok) {
      // This part was crucial for debugging; it helped us find the 404 error.
      const errorData = await response.json();
      throw new Error(errorData.message || 'Server responded with an error');
    }

    console.log('Score saved successfully via the API!');

    // --- 3. Redirect to the Leaderboard page ---
    // Only redirect AFTER the data has been successfully saved.
    window.location.href = '/allboard/lvlallboard/lvlgo/leaderboard2/LeaderBoard.html';

  } catch (error) {
    console.error('CRITICAL ERROR saving score:', error);
    alert('Could not save your score due to an error, but you will still be taken to the leaderboard.');
    // Redirect anyway so the user isn't stuck.
    window.location.href = '/allboard/lvlallboard/lvlgo/leaderboard2/LeaderBoard.html';
  }
}

// ===== INITIALIZE GAME =====
function initGame() {

  setupGridTracks();      // Lalu atur track di dalamnya
  initializeGrid();
  initializeClues();
  calculateAndSetCellSize();
  initMusicSystem();
  // Initialize background music
  startTwinkleEffect();
  startHeaderAnimation();
  // Start timer
  startTimer();
  generateCrosswordBackground();
  // Set default active direction
  activeDirection = 'across';

  // Show both panels by default
  acrossToggle.classList.add('active');
  downToggle.classList.add('active');

  // Setup hint system
  calculateAvailableHints();
  setupHintButton();

  // Initialize score display
  updateScoreDisplay();




  // Event listeners for buttons
  resetButton.addEventListener('click', resetPuzzle);
  fullscreenBtn.addEventListener('click', toggleFullscreen);
  playPauseBtn.addEventListener('click', togglePlayPause);
  musicBtn.addEventListener('click', toggleMusic);
  musicBtn.addEventListener('click', showMusicSettingsPopup); // Pastikan event listener benar
  acrossToggle.addEventListener('click', toggleAcrossPanel);
  downToggle.addEventListener('click', toggleDownPanel);

  // *** TAMBAHKAN BLOK INI UNTUK FUNGSI TOMBOL HAMBURGER ***
  // Ganti event listener lama dengan yang ini
  hamburgerMenu.addEventListener('click', () => {
    const controlsPanel = document.querySelector('.controls-panel');

    // Sembunyikan atau tampilkan 6 tombol utama
    mainControls.classList.toggle('hidden');

    // Cek kondisi SETELAH tombol disembunyikan/ditampilkan
    if (mainControls.classList.contains('hidden')) {
      // JIKA tombol tersembunyi, geser sisanya ke tengah
      controlsPanel.style.justifyContent = 'center';
    } else {
      // JIKA tombol tampil, kembalikan posisinya ke atas
      controlsPanel.style.justifyContent = 'flex-start';
    }
  });


  const settingsBtn = document.querySelector('.settings-btn');
  if (settingsBtn) {
    settingsBtn.addEventListener('click', showSettingsPopup);
  }

  // Event listeners for direction toggles
  acrossToggle.addEventListener('click', toggleAcrossPanel);
  downToggle.addEventListener('click', toggleDownPanel);

  // Prevent page scrolling with arrow keys and space
  window.addEventListener('keydown', function (e) {
    if ([32, 37, 38, 39, 40].indexOf(e.keyCode) > -1) {
      e.preventDefault();
    }
  }, false);

  // Disable browser zoom using mousewheel
  document.addEventListener('wheel', function (e) {
    if (e.ctrlKey) {
      e.preventDefault();
    }
  }, { passive: false });

  // Add click event listener to clear zoom when clicking outside the grid
  document.addEventListener('click', (event) => {
    // Get the zoom overlay if it exists
    const zoomOverlay = document.getElementById('zoom-clone-overlay');
    // Check if the click happened inside the zoom overlay
    const isClickInsideZoom = zoomOverlay ? zoomOverlay.contains(event.target) : false;

    // If the click is inside the zoom feature, let its own handlers manage it. Do nothing here.
    if (isClickInsideZoom) {
      return;
    }

    const isClickInsideGrid = gridElement.contains(event.target);
    const isClickInsideClues = document.querySelector('.clues-area').contains(event.target);

    // If the click is outside all main interactive game areas, clear the zoom
    if (!isClickInsideGrid && !isClickInsideClues) {
      clearZoom();
    }
  });

  // Add cheat code listener
  document.addEventListener('keydown', handleCheatCode);
}
// Listener untuk mengatur ulang ukuran grid saat window di-resize


window.addEventListener('beforeunload', stopMusicOnExit);

window.addEventListener('resize', calculateAndSetCellSize);

// Initialize the game when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function () {
  initGame();
});
