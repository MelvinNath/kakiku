/**
 * file: animation.js
 * deskripsi: Versi yang telah ditingkatkan dengan logika penempatan kartu petunjuk yang dinamis.
 */

// ... (kode startInteractiveSpinner dan makeElementDraggable tetap sama) ...

function startInteractiveSpinner(canvasId, duration) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const outerRadius = size * 0.45;
    const innerRadius = size * 0.3;
    const lineWidth = 6;
    const numDashes = 36;

    let startTime = null;

    if (window.spinnerAnimationId) {
        cancelAnimationFrame(window.spinnerAnimationId);
    }

    function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsedTime = timestamp - startTime;
        let progress = (elapsedTime % duration) / duration;

        ctx.clearRect(0, 0, size, size);

        for (let i = 0; i < numDashes; i++) {
            const angle = (2 * Math.PI / numDashes) * i - (Math.PI / 2);
            const isActive = (i / numDashes) <= progress;

            ctx.beginPath();
            ctx.moveTo(
                center + Math.cos(angle) * (innerRadius - 4),
                center + Math.sin(angle) * (innerRadius - 4)
            );
            ctx.lineTo(
                center + Math.cos(angle) * (innerRadius + 4),
                center + Math.sin(angle) * (innerRadius + 4)
            );
            
            ctx.strokeStyle = isActive ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(center, center, outerRadius, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        const hue = (elapsedTime / 20) % 360;
        ctx.beginPath();
        ctx.arc(
            center, 
            center, 
            outerRadius, 
            -Math.PI / 2, 
            (progress * 2 * Math.PI) - (Math.PI / 2)
        );
        ctx.strokeStyle = `hsl(${hue}, 90%, 60%)`;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
        
        window.spinnerAnimationId = requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}

function makeElementDraggable(elmnt) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    const header = elmnt.querySelector(".clue-card-header");

    const dragMouseDown = (e) => {
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
        elmnt.classList.add('dragging');
    };

    if (header) {
        header.onmousedown = dragMouseDown;
    } else {
        elmnt.onmousedown = dragMouseDown;
    }

    const elementDrag = (e) => {
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
        elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
    };

    const closeDragElement = () => {
        document.onmouseup = null;
        document.onmousemove = null;
        elmnt.classList.remove('dragging');
    };
}

function repositionClueCard(cardElement, direction) {
    cardElement.style.visibility = 'hidden';
    const acrossPanel = document.getElementById('across-panel');
    const downPanel = document.getElementById('down-panel');
    const downToggle = document.getElementById('down-toggle');

    if (!acrossPanel || !downPanel || !downToggle) {
        cardElement.style.visibility = 'visible';
        return;
    }

    const isAcrossPanelVisible = acrossPanel.offsetParent !== null;
    const isDownPanelVisible = downPanel.offsetParent !== null;
    let targetPanel;
    let positionCalculated = false;

    if (direction === 'across' && isAcrossPanelVisible) {
        targetPanel = acrossPanel;
    } else if (direction === 'down' && isDownPanelVisible) {
        targetPanel = downPanel;
    }

    if (targetPanel) {
        const cardRect = cardElement.getBoundingClientRect();
        const panelRect = targetPanel.getBoundingClientRect();
        const topPos = panelRect.top + (panelRect.height / 2) - (cardRect.height / 2);
        const leftPos = panelRect.left + (panelRect.width / 2) - (cardRect.width / 2);
        cardElement.style.top = `${topPos}px`;
        cardElement.style.left = `${leftPos}px`;
        positionCalculated = true;
    }

    if (!positionCalculated) {
        const cardRect = cardElement.getBoundingClientRect();
        const toggleRect = downToggle.getBoundingClientRect();
        const topPos = toggleRect.bottom + 15;
        const leftPos = toggleRect.left + (toggleRect.width / 2) - (cardRect.width / 2);
        cardElement.style.top = `${topPos}px`;
        cardElement.style.left = `${leftPos}px`;
    }
    cardElement.style.visibility = 'visible';
}

function showClueCard(number, direction) {
    const clueData = puzzleData.clues[direction]?.[number];
    if (!clueData) {
        hideClueCard(); 
        return;
    }

    const titleText = `${number} ${direction.toUpperCase()}`;
    const clueText = clueData;
    const card = document.getElementById('clue-card');

    if (!card) {
        // Jika kartu belum ada, buat baru
        const newCard = document.createElement('div');
        newCard.id = 'clue-card';
        newCard.dataset.direction = direction;
        newCard.innerHTML = `
            <div class="clue-card-header">
                <h4>${titleText}</h4>
                <span class="clue-card-close-btn">&times;</span>
            </div>
            <div class="clue-card-body">${clueText}</div>
        `;
        document.body.appendChild(newCard);
        newCard.querySelector('.clue-card-close-btn').addEventListener('click', hideClueCard);
        makeElementDraggable(newCard);
        repositionClueCard(newCard, direction);
        newCard.classList.add('card-flip-in'); // Gunakan class animasi dari card.css
        return;
    }

    // Jika kartu sudah ada, putuskan tindakannya
    const currentDirection = card.dataset.direction;

    if (currentDirection === direction) {
        // Arah sama: hanya update konten
        card.querySelector('h4').textContent = titleText;
        card.querySelector('.clue-card-body').textContent = clueText;
        repositionClueCard(card, direction);
        card.classList.add('content-updated'); // Efek "pop"
        setTimeout(() => card.classList.remove('content-updated'), 200); // Hapus class animasi setelah selesai
    } else {
        // Arah beda: lakukan transisi tutup-buka
        card.dataset.direction = direction;
        card.classList.remove('card-flip-in');
        card.classList.add('card-flip-out');
        
        setTimeout(() => {
            card.querySelector('h4').textContent = titleText;
            card.querySelector('.clue-card-body').textContent = clueText;
            repositionClueCard(card, direction);
            card.classList.remove('card-flip-out');
            card.classList.add('card-flip-in');
        }, 400); // Sesuaikan dengan durasi animasi di CSS (0.4s)
    }
}

function hideClueCard() {
    const card = document.getElementById('clue-card');
    if (card) {
        card.classList.remove('card-flip-in');
        card.classList.add('card-flip-out');
        setTimeout(() => {
            card.remove();
        }, 400); // Sesuaikan dengan durasi animasi CSS
    }
}

// GANTI FUNGSI LAMA DENGAN VERSI INI
function generateCrosswordBackground() {
    const bg = document.getElementById('bodyCrosswordBg'); // <-- Targetkan ID baru di body
    if (!bg) return;
    bg.innerHTML = '';

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const cellSize = 35; 

    const columns = Math.ceil(window.innerWidth / cellSize);
    const rows = Math.ceil(window.innerHeight / cellSize);

    for (let i = 0; i < columns * rows; i++) {
        const cell = document.createElement('div');
        cell.className = 'crossword-cell-bg';
        cell.textContent = chars[Math.floor(Math.random() * chars.length)];
        cell.style.animationDelay = `${Math.random() * 5}s`;
        bg.appendChild(cell);
    }
}


// TAMBAHKAN FUNGSI BARU INI DI crosswordLvl1.js

function createTransitionOverlay() {
    // Hapus overlay lama jika ada untuk mencegah duplikasi
    const existingOverlay = document.getElementById('transition-overlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }

    const overlay = document.createElement('div');
    overlay.id = 'transition-overlay';
    overlay.className = 'transition-overlay';

    const spinner = document.createElement('div');
    spinner.className = 'transition-spinner';

    overlay.appendChild(spinner);
    document.body.appendChild(overlay);

    // Beri sedikit waktu agar elemen dibuat sebelum memulai transisi fade-in
    setTimeout(() => {
        overlay.classList.add('visible');
    }, 10);
}