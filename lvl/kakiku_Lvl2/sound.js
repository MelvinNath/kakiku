function playClickSound() {
  if (!isSoundMuted) {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 900; // Nada lebih tinggi untuk suara "klik"
      oscillator.type = 'triangle'; // Tipe gelombang yang berbeda untuk variasi

      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.log('Audio not supported');
    }
  }
}


// GANTIKAN KEDUA FUNGSI LAMA DENGAN FUNGSI GABUNGAN INI
function showMusicSettingsPopup() {
  playClickSound(); // Diambil dari versi kedua untuk memberikan respons audio saat tombol diklik.

  const popup = document.getElementById('music-settings-popup');
  if (!popup) return;

  // Logika-logika penting dari versi pertama yang lebih kompleks
  stopPreview(); // Menghentikan preview lagu saat popup dibuka.
  tempMusicSettings = { ...musicSettings }; // Membuat salinan pengaturan sementara.
  switchMusicView('main'); // Memastikan tampilan popup kembali ke menu utama.

  // Mencegah event listener ditambahkan berulang kali (sangat penting).
  if (!popup.dataset.listenerAttached) {
    setupMusicPopupEventListeners();
    popup.dataset.listenerAttached = 'true';
  }

  // Memperbarui semua elemen UI di dalam popup secara terorganisir.
  updateMusicPopupUI(); 
  
  // Menampilkan popup.
  popup.classList.add('active');
}

// crosswordLvl1.js

function setupMusicPopupEventListeners() {
  // Helper untuk memastikan elemen ada sebelum menambahkan listener
  const safeAddListener = (id, event, handler) => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener(event, handler);
    } else {
      console.error(`Error: Element with ID '${id}' not found.`);
    }
  };

  // Tombol Pilihan View
  safeAddListener('library-choice-btn', 'click', () => switchMusicView('library'));
  safeAddListener('upload-choice-btn', 'click', () => switchMusicView('upload'));

  // Tombol Aksi (Back & Done)
  safeAddListener('music-back-btn', 'click', () => {
    stopPreview();
    const mainView = document.getElementById('music-main-view');
    if (mainView && !mainView.classList.contains('hidden')) {
      document.getElementById('music-settings-popup').classList.remove('active');
      
      // LOGIKA BARU: Mainkan kembali musik latar jika popup ditutup tanpa menyimpan
      if (currentMusic && !currentMusic.muted) {
          currentMusic.play().catch(e => console.log("Gagal melanjutkan musik secara otomatis."));
      }

    } else {
      switchMusicView('main');
    }
  });

  safeAddListener('music-done-btn', 'click', () => {
    stopPreview();
    musicSettings = { ...tempMusicSettings };
    loadAndPlayMusic(musicSettings.src, musicSettings.fileName);
    localStorage.setItem('musicSettings', JSON.stringify(musicSettings));
    document.getElementById('music-settings-popup').classList.remove('active');
  });

  // Kontrol Universal
  const volumeSlider = document.getElementById('volume-slider');
  const muteToggle = document.getElementById('mute-toggle');
  const fileInput = document.getElementById('music-file-input');

  if (volumeSlider) {
    volumeSlider.addEventListener('input', () => {
      tempMusicSettings.volume = volumeSlider.value;
      if (currentMusic) currentMusic.volume = tempMusicSettings.volume / 100;
      if (previewAudio) previewAudio.volume = tempMusicSettings.volume / 100;
      triggerVolumeAnimation(volumeSlider);
    });
  }

  if (muteToggle) {
    muteToggle.addEventListener('change', () => {
      tempMusicSettings.isMuted = muteToggle.checked;
      if (currentMusic) currentMusic.muted = tempMusicSettings.isMuted;
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 20 * 1024 * 1024) {
        alert('File size must not exceed 20MB!');
        return;
      }
      const fileURL = URL.createObjectURL(file);
      tempMusicSettings.src = fileURL;
      tempMusicSettings.fileName = file.name;
      updateMusicPopupUI();
      switchMusicView('main');
    });
  }
}


// crosswordLvl1.js

function updateMusicPopupUI() {
  document.getElementById('volume-slider').value = tempMusicSettings.volume;
  document.getElementById('mute-toggle').checked = tempMusicSettings.isMuted;
  document.getElementById('current-file-name').textContent = tempMusicSettings.fileName;

  const songListContainer = document.getElementById('system-song-list');
  songListContainer.innerHTML = '';
  systemSongs.forEach(song => {
    const item = document.createElement('div');
    item.className = 'song-item';
    item.textContent = song.name;
    if (tempMusicSettings.src === song.path) item.classList.add('selected');
    
    item.addEventListener('click', () => {
      // Logika Preview Lagu
      stopPreview();

      // LOGIKA BARU: Hentikan musik latar utama saat preview dimulai
      if (currentMusic) {
        currentMusic.pause();
      }
      
      tempMusicSettings.src = song.path;
      tempMusicSettings.fileName = song.name;
      previewAudio = new Audio(song.path);
      previewAudio.volume = tempMusicSettings.volume / 100;
      previewAudio.play();
      setTimeout(() => { stopPreview(); }, 12000); // Hentikan setelah 12 detik

      updateMusicPopupUI();
    });
    songListContainer.appendChild(item);
  });
}