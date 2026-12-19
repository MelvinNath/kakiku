// --- UTILITY FUNCTION ---
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// --- RENDERING FUNCTION ---
function createPlayerCard(player, rank) {
    const rankClass = rank <= 3 ? `rank-${rank}` : '';
    const crownIcon = rank === 1 ? '<i class="fas fa-crown crown"></i>' : '';
    const profileImage = player.profileImage || 'Profile Image/Emoji (1).png';

    return `
        <div class="player-card ${rankClass}">
            <div class="player-info">
                <div class="rank-badge">
                    ${crownIcon}
                    ${rank}
                </div>
                <img src="${profileImage}" alt="Profile" class="profile-image" onerror="this.src='/profiProfile Image/Emoji (1).png'">
                <div class="player-details">
                    <h3>${player.nickname}</h3>
                    <div class="player-stats">
                        <div class="stat-item">
                            <i class="fas fa-clock"></i>
                            <span>Total: ${formatTime(player.totalTime)}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-lightbulb"></i>
                            <span>${player.totalHints} hints</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="performance-stats">
                <div class="total-time">${formatTime(player.totalTime)}</div>
                <div class="total-hints">
                    <i class="fas fa-lightbulb"></i> ${player.totalHints} hints used
                </div>
            </div>
        </div>
    `;
}

// --- LEADERBOARD LOADING ---
async function loadLeaderboard() {
    const leaderboardContainer = document.getElementById('leaderboard');
    try {
        // Fetch data from the Node.js API endpoint
        const response = await fetch('/api/leaderboard');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const players = await response.json();

        // Generate leaderboard HTML from the fetched data
        let leaderboardHTML = '';
        if (players.length === 0) {
            leaderboardHTML = '<p style="text-align: center;">No players on the leaderboard yet. Be the first!</p>';
        } else {
            players.forEach((player, index) => {
                leaderboardHTML += createPlayerCard(player, index + 1);
            });
        }
        leaderboardContainer.innerHTML = leaderboardHTML;

    } catch (error) {
        console.error("Could not fetch leaderboard data:", error);
        leaderboardContainer.innerHTML = '<p style="text-align: center; color: #ffdddd;">Could not load leaderboard. Please try again later.</p>';
    }
}

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', function () {
    // You can add other init functions like createFloatingParticles() here
    loadLeaderboard(); // Load data from the database when the page is ready
});


function goHome() {
    window.location.href = '/home/home.html';
}
