// Menunggu seluruh halaman HTML dimuat sebelum menjalankan script



document.addEventListener('DOMContentLoaded', function () {

    // === BAGIAN 1: DEFINISI CLASS & FUNGSI HELPER ===

    /**
     * Class utama untuk men-generate layout teka-teki silang.
     * Mengandung semua logika penempatan, validasi, dan kerandoman.
     */
    class CrosswordGenerator {
        constructor(words, options = {}) {
            this.words = this.cleanWords(words);
            this.grid = this.createEmptyGrid(options.rows || 300, options.cols || 300);
            this.placed_words = [];
            this.starting_points = new Set();
        }

        createsFourWayIntersection(r, c) {
            const checks = [
                [[-1, 0], [-1, -1], [0, -1]], // Cek sudut kiri atas
                [[-1, 0], [-1, 1], [0, 1]],   // Cek sudut kanan atas
                [[1, 0], [1, -1], [0, -1]],   // Cek sudut kiri bawah
                [[1, 0], [1, 1], [0, 1]]     // Cek sudut kanan bawah
            ];
            for (const check of checks) {
                const [p1, p2, p3] = check;
                const cell1 = this.grid[r + p1[0]]?.[c + p1[1]];
                const cell2 = this.grid[r + p2[0]]?.[c + p2[1]];
                const cell3 = this.grid[r + p3[0]]?.[c + p3[1]];
                if (cell1 && cell2 && cell3) return true;
            }
            return false;
        }


        // Tambahkan fungsi baru ini di dalam class CrosswordGenerator

        /**
         * [FUNGSI BARU] Mencari posisi acak di area kosong untuk kata baru (Plan B).
         * Ini digunakan untuk membuat "pulau" baru jika tidak ada intersection.
         */
        findRandomEmptySpotForWord(word) {
            // Kita batasi jumlah percobaan agar tidak terjadi infinite loop
            const MAX_ATTEMPTS = 200;

            for (let i = 0; i < MAX_ATTEMPTS; i++) {
                // Pilih arah secara acak
                const direction = Math.random() < 0.5 ? 'across' : 'down';

                // Pilih koordinat acak di area tengah grid (bukan di seluruh 10000x10000)
                // agar kluster tetap cenderung berkumpul di tengah.
                const r = Math.floor(this.grid.length / 2 - 100 + Math.random() * 200);
                const c = Math.floor(this.grid[0].length / 2 - 100 + Math.random() * 200);

                // Periksa apakah kata bisa ditempatkan di posisi acak ini
                if (this.canPlaceWord(word, r, c, direction)) {
                    // Jika bisa, langsung kembalikan posisi ini dan hentikan pencarian
                    return { row: r, col: c, direction: direction };
                }
            }

            // Jika setelah banyak percobaan masih gagal, kembalikan null
            return null;
        }

        canPlaceWord(word, row, col, direction) {
            // 1. Pengecekan dasar: jangan mulai di luar grid
            if (row < 0 || col < 0) {
                return false;
            }

            // 2. Pengecekan di setiap sel yang akan ditempati kata
            for (let i = 0; i < word.length; i++) {
                const r = row + (direction === 'down' ? i : 0);
                const c = col + (direction === 'across' ? i : 0);

                // 2a. Cek apakah kata keluar dari batas grid
                if (r >= this.grid.length || c >= this.grid[0].length) {
                    return false;
                }

                const gridChar = this.grid[r][c];
                const wordChar = word[i];
                const isIntersection = (gridChar === wordChar);

                // 2b. Cek tabrakan huruf: sel sudah diisi huruf lain yang berbeda
                if (gridChar !== null && !isIntersection) {
                    return false;
                }

                // Jika sel ini bukan titik persimpangan, lakukan validasi sentuhan
                if (!isIntersection) {
                    // 2c. Panggil fungsi Anti 4-Arah yang sudah ada
                    if (this.createsFourWayIntersection(r, c)) {
                        return false;
                    }

                    // 2d. Cek sentuhan paralel (yang paling penting)
                    if (direction === 'across') {
                        // Sel tidak boleh bersentuhan dengan huruf di atas atau bawahnya
                        if (this.grid[r - 1]?.[c] !== null || this.grid[r + 1]?.[c] !== null) {
                            return false;
                        }
                    } else { // direction === 'down'
                        // Sel tidak boleh bersentuhan dengan huruf di kiri atau kanannya
                        if (this.grid[r]?.[c - 1] !== null || this.grid[r]?.[c + 1] !== null) {
                            return false;
                        }
                    }

                }
            }

            // 3. Pengecekan di ujung-ujung kata untuk mencegah kata menyambung
            if (direction === 'across') {
                // Cek sel sebelum huruf pertama
                if (this.grid[row]?.[col - 1] !== null) return false;
                // Cek sel setelah huruf terakhir
                if (this.grid[row]?.[col + word.length] !== null) return false;
            } else { // direction === 'down'
                // Cek sel sebelum huruf pertama
                if (this.grid[row - 1]?.[col] !== null) return false;
                // Cek sel setelah huruf terakhir
                if (this.grid[row + word.length]?.[col] !== null) return false;
            }

            // Jika semua validasi lolos, kata ini boleh ditempatkan
            return true;
        }
        generate() {
            this.sortWords();

            // 1. Tempatkan kata terpanjang sebagai permulaan
            this.placeWord(this.words[0], Math.floor(this.grid.length / 2), Math.floor(this.grid[0].length / 2), 'across');

            // 2. Siapkan antrian kata yang akan ditempatkan
            let wordsToPlace = this.words.slice(1);
            wordsToPlace.sort(() => 0.5 - Math.random()); // Acak urutan awal

            // 3. Implementasi mekanisme "coba lagi"
            let placedThisRound = true;
            while (wordsToPlace.length > 0 && placedThisRound) {
                placedThisRound = false;
                let failedWords = []; // Tampung kata yang gagal di putaran ini

                for (const word of wordsToPlace) {
                    const bestPosition = this.findBestPosition(word);
                    if (bestPosition) {
                        this.placeWord(word, bestPosition.row, bestPosition.col, bestPosition.direction);
                        placedThisRound = true; // Tandai bahwa ada kemajuan
                    } else {
                        failedWords.push(word); // Masukkan ke daftar gagal
                    }
                }

                // Siapkan untuk putaran berikutnya dengan kata-kata yang gagal
                wordsToPlace = failedWords;

                // Pencegahan infinite loop: jika tidak ada kata yg bisa ditempatkan di seluruh putaran, hentikan.
                if (!placedThisRound) {
                    console.warn("Could not place the following words:", wordsToPlace);
                }
            }

            return { grid: this.grid, words_placed: this.placed_words };
        }

        cleanWords(words) { return words.map(word => word.toUpperCase().trim().replace(/ /g, '')).filter(word => word.length > 1); }
        createEmptyGrid(rows, cols) { return Array.from({ length: rows }, () => Array(cols).fill(null)); }
        sortWords() { this.words.sort((a, b) => b.length - a.length); }


        placeWord(word, row, col, direction) {
            for (let i = 0; i < word.length; i++) {
                if (direction === 'across') { this.grid[row][col + i] = word[i]; }
                else { this.grid[row + i][col] = word[i]; }
            }
            this.placed_words.push({ word, row, col, direction });
            // BARIS BARU: Daftarkan koordinat awal ini sebagai "sudah terpakai".
            this.starting_points.add(`${row},${col}`);
        }


        // Ganti total fungsi findBestPosition Anda dengan ini

        findBestPosition(word) {
            let bestPosition = null;
            let maxIntersections = -1;

            // --- Bagian A: Logika Lama (Mencari Intersection) ---
            for (let i = 0; i < this.placed_words.length; i++) {
                const placed = this.placed_words[i];
                for (let j = 0; j < word.length; j++) {
                    const char = word[j];
                    const intersectionIndex = placed.word.indexOf(char);

                    if (intersectionIndex !== -1) {
                        let newRow, newCol;
                        const newDirection = placed.direction === 'across' ? 'down' : 'across';

                        if (placed.direction === 'across') {
                            newRow = placed.row - j;
                            newCol = placed.col + intersectionIndex;
                        } else {
                            newRow = placed.row + intersectionIndex;
                            newCol = placed.col - j;
                        }

                        // ===== PENAMBAHAN KONDISI VALIDASI DI SINI =====
                        // Cek apakah koordinat awal ini sudah dipakai oleh kata lain.
                        // Jika sudah, langsung lompati (continue) ke iterasi berikutnya.
                        if (this.starting_points.has(`${newRow},${newCol}`)) {
                            continue;
                        }
                        // ===============================================

                        if (this.canPlaceWord(word, newRow, newCol, newDirection)) {
                            let currentIntersections = this.countIntersections(word, newRow, newCol, newDirection);
                            if (currentIntersections > maxIntersections) {
                                maxIntersections = currentIntersections;
                                bestPosition = { row: newRow, col: newCol, direction: newDirection };
                            }
                        }
                    }
                }
            }

            // --- Bagian B: Logika Baru (Plan B) ---
            // (Tidak ada perubahan di bagian ini)
            // if (bestPosition === null) {
            //     bestPosition = this.findRandomEmptySpotForWord(word);
            // }

            return bestPosition;
        }
        countIntersections(word, row, col, direction) { let intersections = 0; for (let i = 0; i < word.length; i++) { let r = row, c = col; if (direction === 'across') { c += i; } else { r += i; } if (this.grid[r] && this.grid[r][c] === word[i]) { intersections++; } } return intersections; }
    }

    /**
     * Memangkas grid besar menjadi seukuran kontennya.
     */
    function trimGrid(grid) {
        let minRow = Infinity, maxRow = -1, minCol = Infinity, maxCol = -1;
        grid.forEach((row, r) => { row.forEach((cell, c) => { if (cell !== null) { minRow = Math.min(minRow, r); maxRow = Math.max(maxRow, r); minCol = Math.min(minCol, c); maxCol = Math.max(maxCol, c); } }); });
        if (minRow === Infinity) return { trimmedGrid: [[]], offset: { row: 0, col: 0 } };
        const newHeight = maxRow - minRow + 1;
        const newWidth = maxCol - minCol + 1;
        const trimmedGrid = Array.from({ length: newHeight }, () => Array(newWidth).fill(null));
        for (let r = 0; r < newHeight; r++) { for (let c = 0; c < newWidth; c++) { trimmedGrid[r][c] = grid[r + minRow][c + minCol]; } }
        return { trimmedGrid, offset: { row: minRow, col: minCol } };
    }

    /**
     * Mengubah hasil generator mentah menjadi format puzzleData yang siap pakai.
     */
    function adaptasiGeneratorOutput(generatorResult, allQuestions, offset) {
        const { words_placed } = generatorResult;
        const trimmedLetterGrid = generatorResult.grid;
        const numRows = trimmedLetterGrid.length;
        const numCols = trimmedLetterGrid.length > 0 ? trimmedLetterGrid[0].length : 0;
        const finalPuzzleData = { grid: Array.from({ length: numRows }, () => Array(numCols).fill('')), cellFilled: Array.from({ length: numRows }, () => Array(numCols).fill(false)), answers: { across: {}, down: {} }, clues: { across: {}, down: {} } };
        let clueCounter = 1;
        const startingPositions = {};
        words_placed.forEach(wordInfo => {
            const { word, row, col, direction } = wordInfo;
            const newRow = row - offset.row;
            const newCol = col - offset.col;
            const questionData = allQuestions.find(q => q.answer.toUpperCase().trim().replace(/ /g, '') === word);
            const clue = questionData ? questionData.question : "Clue not found";
            const posKey = `${newRow},${newCol}`;
            let clueNumber = startingPositions[posKey];
            if (!clueNumber) { clueNumber = clueCounter++; startingPositions[posKey] = clueNumber; }
            finalPuzzleData.grid[newRow][newCol] = clueNumber;
            finalPuzzleData.answers[direction][clueNumber] = word;
            finalPuzzleData.clues[direction][clueNumber] = clue;
            for (let i = 0; i < word.length; i++) { if (direction === 'across') { finalPuzzleData.cellFilled[newRow][newCol + i] = true; } else { finalPuzzleData.cellFilled[newRow + i][newCol] = true; } }
        });
        return finalPuzzleData;
    }

    /**
     * Fungsi untuk memformat JSON agar lebih rapi.
     */
    function formatPuzzleDataForDisplay(data) {
        if (!data) return "No data to display.";
        let output = '{\n';
        output += '  "grid": [\n';
        output += data.grid.map(row => `    ${JSON.stringify(row)}`).join(',\n');
        output += '\n  ],\n';
        output += '  "cellFilled": [\n';
        output += data.cellFilled.map(row => `    ${JSON.stringify(row)}`).join(',\n');
        output += '\n  ],\n';
        output += '  "answers": ' + JSON.stringify(data.answers, null, 4).replace(/\n/g, '\n  ') + ',\n';
        output += '  "clues": ' + JSON.stringify(data.clues, null, 4).replace(/\n/g, '\n  ');
        output += '\n}';
        return output;
    }


    // === BAGIAN 2: LOGIKA HALAMAN & EVENT LISTENERS ===

    let generatedPuzzleData = null; // State untuk menyimpan hasil generate
    let currentTargetKey = 'puzzle_level_1';

    // Referensi elemen-elemen dari DOM
    const generateButton = document.getElementById('generate-button');
    const saveButton = document.getElementById('save-button');
    const fileInput = document.getElementById('csv-file-input');
    const visualGridContainer = document.getElementById('visual-grid');
    const rawOutputPre = document.getElementById('raw-output');
    const toggleButton = document.getElementById('toggle-raw-output-btn');
    const feedbackOverlay = document.getElementById('feedback-overlay');
    const feedbackPopup = document.getElementById('feedback-popup');
    const feedbackText = document.getElementById('feedback-text');
    const feedbackSpinner = document.getElementById('feedback-spinner');

    const levelSelector = document.getElementById('level-selector');
    const currentTargetDisplay = document.getElementById('current-target-display');


    // === TAMBAHKAN FUNGSI-FUNGSI BARU INI ===

    /**
     * Me-reset tampilan UI ke kondisi awal.
     * Ini dipanggil saat target level diubah atau saat generate baru dimulai.
     */
    function resetGeneratorState() {
        generatedPuzzleData = null;
        saveButton.disabled = true;
        visualGridContainer.innerHTML = '';
        rawOutputPre.textContent = '';
        rawOutputPre.classList.add('hidden');
        toggleButton.classList.remove('active');
    }

    /**
     * Dijalankan setiap kali user mengubah pilihan di dropdown level.
     */
    function handleLevelChange() {
        const selectedValue = levelSelector.value;
        const selectedText = levelSelector.options[levelSelector.selectedIndex].text;

        // Tentukan storage key berdasarkan pilihan
        if (selectedValue === 'normal') {
            currentTargetKey = 'puzzle_normal';
        } else {
            currentTargetKey = `puzzle_level_${selectedValue}`;
        }

        // Perbarui teks display untuk memberi feedback ke user
        currentTargetDisplay.innerHTML = `Currently targeting: <strong>${selectedText}</strong>`;

        // "Refresh" halaman dengan me-reset semua output yang ada
        resetGeneratorState();

        console.log(`Target changed. The localStorage key is now: ${currentTargetKey}`);
        alert(`The generator is now set to target:  ${selectedText}. All previous results have been cleared.`);
    }

    // Pasang event listener ke elemen dropdown baru
    levelSelector.addEventListener('change', handleLevelChange);





    /**
   * Fungsi untuk animasi spinner loading.
   */
    function startInteractiveSpinner(canvasId, duration) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const size = canvas.width;
        const center = size / 2;
        const outerRadius = size * 0.45;
        let startTime = null;
        if (window.spinnerAnimationId) cancelAnimationFrame(window.spinnerAnimationId);
        function animate(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = ((timestamp - startTime) % duration) / duration;
            ctx.clearRect(0, 0, size, size);
            ctx.beginPath();
            ctx.arc(center, center, outerRadius, 0, 2 * Math.PI);
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.lineWidth = 6;
            ctx.stroke();
            const hue = (timestamp / 20) % 360;
            ctx.beginPath();
            ctx.arc(center, center, outerRadius, -Math.PI / 2, (progress * 2 * Math.PI) - (Math.PI / 2));
            ctx.strokeStyle = `hsl(${hue}, 90%, 60%)`;
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.stroke();
            window.spinnerAnimationId = requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
    }



    // Fungsi helper untuk menampilkan dan menyembunyikan popup
    function showLoadingPopup(duration) {
        return new Promise(resolve => {
            feedbackPopup.className = 'loading-state';
            feedbackText.textContent = 'Processing...';
            feedbackSpinner.style.display = 'block';
            startInteractiveSpinner('feedback-spinner', 1500);
            feedbackOverlay.classList.add('visible');
            setTimeout(() => {
                feedbackOverlay.classList.remove('visible');
                resolve();
            }, duration);
        });
    }

    function showSuccessPopup(message) {
        if (window.spinnerAnimationId) cancelAnimationFrame(window.spinnerAnimationId);
        feedbackPopup.className = 'success-state';
        feedbackText.textContent = message;
        feedbackSpinner.style.display = 'none';
        feedbackOverlay.classList.add('visible');
        setTimeout(() => {
            feedbackOverlay.classList.remove('visible');
        }, 3000); // Popup sukses akan hilang setelah 3 detik (sesuai animasi CSS)
    }

    // Event listener untuk tombol toggle terminal data mentah
    toggleButton.addEventListener('click', () => {
        rawOutputPre.classList.toggle('hidden');
        toggleButton.classList.toggle('active');
    });

    // Event listener untuk tombol GENERATE
    generateButton.addEventListener('click', async () => {
        const file = fileInput.files[0];
        if (!file) { return alert('Please select a CSV file first!'); }

        resetGeneratorState();

        // Sisa dari kode untuk parsing dan proses generate tetap sama.
        const results = await new Promise((resolve, reject) => {
            Papa.parse(file, { header: true, complete: resolve, error: reject });
        }).catch(err => {
            alert("Error parsing CSV file: " + err.message);
            return null;
        });

        if (!results) return;

        const allQuestions = results.data.filter(row => row.answer && row.question);
        const words = allQuestions.map(row => row.answer);
        if (words.length === 0) { return alert('No valid words found in the CSV file.'); }
        if (words.length > 50) { return alert('Error: Maximum of 50 words is allowed.'); }

        let loadingDuration = 1000;
        if (words.length >= 50) { loadingDuration = 3000; }
        else if (words.length >= 30) { loadingDuration = 2000; }

        await showLoadingPopup(loadingDuration);

        try {
            const generator = new CrosswordGenerator(words);
            const rawResult = generator.generate();
            const { trimmedGrid, offset } = trimGrid(rawResult.grid);
            rawResult.grid = trimmedGrid;
            generatedPuzzleData = adaptasiGeneratorOutput(rawResult, allQuestions, offset);
            displayVisualGrid(trimmedGrid);
            displayRawOutput(generatedPuzzleData);
            saveButton.disabled = false;
            showSuccessPopup('Crossword successfully generated!');
        } catch (error) {
            console.error("Generator Error:", error);
            showSuccessPopup(`Generation failed: ${error.message}`);
        }
    });
    // Versi BARU - Dinamis sesuai pilihan dropdown
    // Versi BARU - Dinamis sesuai pilihan dropdown
    saveButton.addEventListener('click', async () => {
        if (!generatedPuzzleData) { return alert("No puzzle data to save. Please generate a puzzle first."); }

        await showLoadingPopup(1000);

        // ---> PERUBAHAN 1: Menggunakan variabel `currentTargetKey` yang dinamis <---
        // Nilai ini didapat dari dropdown yang dipilih oleh admin.
        const storageKey = currentTargetKey;

        localStorage.setItem(storageKey, JSON.stringify(generatedPuzzleData));

        // ---> PERUBAHAN 2: Memberikan feedback/pesan yang lebih spesifik <---
        // Kita ambil teks dari opsi yang sedang dipilih di dropdown (misal: "Crossword Level 2")
        const selectedText = levelSelector.options[levelSelector.selectedIndex].text;
        showSuccessPopup(`Successfully saved for ${selectedText}!`); // Pesan ini akan menampilkan nama levelnya

        saveButton.disabled = true;
    });

    // Fungsi untuk menampilkan hasil visual
    function displayVisualGrid(grid) {
        visualGridContainer.innerHTML = '';
        if (!grid || grid.length === 0 || grid[0].length === 0) return;
        visualGridContainer.style.gridTemplateColumns = `repeat(${grid[0].length}, 30px)`;
        grid.forEach(row => { row.forEach(cellContent => { const cell = document.createElement('div'); cell.className = 'grid-cell'; if (cellContent) { cell.textContent = cellContent; cell.classList.add('filled'); } visualGridContainer.appendChild(cell); }); });
    }

    // Fungsi untuk menampilkan hasil data mentah
    function displayRawOutput(data) {
        rawOutputPre.textContent = formatPuzzleDataForDisplay(data);
    }

    // Fungsi untuk membuat background animasi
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

    generateCrosswordBackground();
});

