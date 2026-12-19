document.addEventListener('DOMContentLoaded', function() {
    function initializeExperience() {
        const overlay = document.getElementById('audio-unlock-overlay');
        if (overlay) overlay.classList.add('hidden');
        
        initializeCrosswordBackground();
        setupTypingAnimation();
        setupPlayButton();
        setupZoomPrevention();
    }
    document.body.addEventListener('click', initializeExperience, { once: true });
});

function setupZoomPrevention() {
    document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
    document.addEventListener('keydown', (e) => { if (e.ctrlKey && (e.key === '+' || e.key === '-')) e.preventDefault(); });
}

function initializeCrosswordBackground() {
    const crosswordBg = document.getElementById('crosswordBg');
    if (!crosswordBg) return;

    crosswordBg.innerHTML = '';
    
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const cellSize = 35;
    const columns = Math.ceil(screenWidth / cellSize);
    const rows = Math.ceil(screenHeight / cellSize);
    const totalCells = columns * rows;
    
    for (let i = 0; i < totalCells; i++) {
        const cell = document.createElement('div');
        cell.className = 'crossword-cell';
        cell.style.setProperty('--i', i);
        crosswordBg.appendChild(cell);
    }

    setTimeout(() => {
        const cells = document.querySelectorAll('.crossword-cell');
        const activeCellCount = Math.floor(cells.length * 0.1);
        const indexes = Array.from({ length: cells.length }, (_, i) => i);
        
        for (let i = indexes.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
        }

        for (let i = 0; i < activeCellCount; i++) {
            cells[indexes[i]].classList.add('active');
        }
    }, 1000);
}

function setupTypingAnimation() {
    const titleEl = document.querySelector('.game-title');
    const modeEl = document.querySelector('.game-mode');
    const subtitleEl = document.querySelector('.game-subtitle');
    if (!titleEl || !modeEl || !subtitleEl) return;

    const mainText = "KAKIKU";
    const modeText = "Normal Mode";
    const typeSound = new Audio('/audio/keyboard-slow.mp3');
    const completeSound = new Audio('/audio/intro.mp3');
    let typingInterval, animationCycleTimeout;

    function typeWriter(element, text, sound, callback) {
        let i = 0;
        element.innerHTML = '';
        typingInterval = setInterval(() => {
            if (i < text.length) {
                element.innerHTML = text.substring(0, i + 1) + '<span class="cursor">|</span>';
                if (sound) sound.play().catch(e => {});
                i++;
            } else {
                clearInterval(typingInterval);
                element.innerHTML = text;
                if (callback) callback();
            }
        }, 250);
    }

    function runAnimationCycle() {
        clearInterval(typingInterval);
        clearTimeout(animationCycleTimeout);

        // Reset semua elemen ke kondisi awal
        titleEl.innerHTML = '';
        modeEl.innerHTML = '';
        subtitleEl.style.opacity = '0'; // Pastikan subtitle selalu tersembunyi di awal

        // Mulai animasi mengetik "KAKIKU"
        typeWriter(titleEl, mainText, typeSound, () => {
            titleEl.classList.add('glow');
            
            // Lanjutkan mengetik "Normal Mode"
            typeWriter(modeEl, modeText, typeSound, () => {
                // Setelah SEMUA selesai diketik:
                typeSound.pause();
                typeSound.currentTime = 0;
                completeSound.play().catch(e => {});
                
                // --- PERUBAHAN UTAMA: MUNCULKAN SUBTITLE ---
                subtitleEl.style.opacity = '1';

                // Atur siklus berikutnya
                animationCycleTimeout = setTimeout(runAnimationCycle, 6000);
            });
        });
    }

    runAnimationCycle();
    window.addEventListener('focus', runAnimationCycle);
    window.addEventListener('blur', () => {
        clearInterval(typingInterval);
        clearTimeout(animationCycleTimeout);
    });
}

function setupPlayButton() {
    const startScreen = document.querySelector('.start-screen');
    // Ambil semua elemen yang bisa memulai game
    const triggerElements = document.querySelectorAll('.play-btn-link, .start-text-link');

    const clickHandler = function(event) {
        event.preventDefault();
        const destination = this.href;
        const clickSound = new Audio('/audio/click-sound.mp3.mp3');
        clickSound.play();
        if (startScreen) startScreen.classList.add('hide');
        createRippleEffect(event);
        setTimeout(() => { window.location.href = destination; }, 800);
    };

    triggerElements.forEach(el => el.addEventListener('click', clickHandler));
}

function createRippleEffect(e) {
    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    setTimeout(() => { ripple.remove(); }, 1000);
}