// Base de dados de tecnologias
const techDatabase = {
    easy: [
        { name: 'JavaScript', category: 'linguagens' },
        { name: 'Python', category: 'linguagens' },
        { name: 'React', category: 'frameworks' },
        { name: 'Vue.js', category: 'frameworks' },
        { name: 'MySQL', category: 'relacional' },
        { name: 'PostgreSQL', category: 'relacional' },
        { name: 'MongoDB', category: 'naoRelacional' },
        { name: 'Redis', category: 'naoRelacional' }
    ],
    medium: [
        { name: 'JavaScript', category: 'linguagens' },
        { name: 'Python', category: 'linguagens' },
        { name: 'Java', category: 'linguagens' },
        { name: 'C#', category: 'linguagens' },
        { name: 'PHP', category: 'linguagens' },
        { name: 'React', category: 'frameworks' },
        { name: 'Angular', category: 'frameworks' },
        { name: 'Vue.js', category: 'frameworks' },
        { name: 'Django', category: 'frameworks' },
        { name: 'MySQL', category: 'relacional' },
        { name: 'PostgreSQL', category: 'relacional' },
        { name: 'SQLite', category: 'relacional' },
        { name: 'MongoDB', category: 'naoRelacional' },
        { name: 'Redis', category: 'naoRelacional' },
        { name: 'Cassandra', category: 'naoRelacional' }
    ],
    hard: [
        { name: 'JavaScript', category: 'linguagens' },
        { name: 'TypeScript', category: 'linguagens' },
        { name: 'Python', category: 'linguagens' },
        { name: 'Java', category: 'linguagens' },
        { name: 'C#', category: 'linguagens' },
        { name: 'PHP', category: 'linguagens' },
        { name: 'Ruby', category: 'linguagens' },
        { name: 'Go', category: 'linguagens' },
        { name: 'Rust', category: 'linguagens' },
        { name: 'Kotlin', category: 'linguagens' },
        { name: 'React', category: 'frameworks' },
        { name: 'Angular', category: 'frameworks' },
        { name: 'Vue.js', category: 'frameworks' },
        { name: 'Django', category: 'frameworks' },
        { name: 'Flask', category: 'frameworks' },
        { name: 'Spring Boot', category: 'frameworks' },
        { name: 'Laravel', category: 'frameworks' },
        { name: 'Express.js', category: 'frameworks' },
        { name: 'MySQL', category: 'relacional' },
        { name: 'PostgreSQL', category: 'relacional' },
        { name: 'Oracle', category: 'relacional' },
        { name: 'SQL Server', category: 'relacional' },
        { name: 'MariaDB', category: 'relacional' },
        { name: 'MongoDB', category: 'naoRelacional' },
        { name: 'Redis', category: 'naoRelacional' },
        { name: 'Cassandra', category: 'naoRelacional' },
        { name: 'CouchDB', category: 'naoRelacional' },
        { name: 'Neo4j', category: 'naoRelacional' }
    ]
};

// Estado do jogo
let gameState = {
    score: 100,
    level: '',
    totalItems: 0,
    correctCount: 0,
    draggedItem: null
};

// Criar estrelas de fundo
function createStars() {
    const starsContainer = document.getElementById('stars');
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.width = Math.random() * 3 + 'px';
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 3 + 's';
        starsContainer.appendChild(star);
    }
}

// Tocar som de feedback
function playSound(type) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    if (type === 'correct') {
        osc.frequency.value = 880;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.stop(ctx.currentTime + 0.2);
    } else {
        osc.frequency.value = 150;
        osc.type = 'square';
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.stop(ctx.currentTime + 0.3);
    }
    
    osc.start();
}

// Criar partícula de feedback visual
function createParticle(x, y, text) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.textContent = text;
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 1000);
}

// Iniciar jogo com nível escolhido
function initGame(level) {
    gameState.level = level;
    gameState.score = 100;
    gameState.correctCount = 0;
    
    const techs = [...techDatabase[level]];
    gameState.totalItems = techs.length;
    
    // Embaralhar tecnologias
    techs.sort(() => Math.random() - 0.5);
    
    // Mostrar tela de jogo
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameScreen').classList.add('active');
    
    // Atualizar displays
    updateDisplay();
    
    // Limpar categorias
    document.querySelectorAll('.category-items').forEach(el => el.innerHTML = '');
    
    // Criar chips de tecnologias
    const container = document.getElementById('techItems');
    container.innerHTML = '';
    
    techs.forEach(tech => {
        const chip = document.createElement('div');
        chip.className = 'tech-chip';
        chip.draggable = true;
        chip.textContent = tech.name;
        chip.dataset.name = tech.name;
        chip.dataset.category = tech.category;
        
        chip.addEventListener('dragstart', handleDragStart);
        chip.addEventListener('dragend', handleDragEnd);
        
        container.appendChild(chip);
    });
    
    // Configurar zonas de drop
    document.querySelectorAll('.category-box').forEach(box => {
        box.addEventListener('dragover', handleDragOver);
        box.addEventListener('drop', handleDrop);
        box.addEventListener('dragleave', handleDragLeave);
    });
}

// Atualizar displays de pontuação e itens restantes
function updateDisplay() {
    document.getElementById('scoreDisplay').textContent = gameState.score;
    const remaining = gameState.totalItems - gameState.correctCount;
    document.getElementById('remainingDisplay').textContent = remaining;
}

// Eventos de drag and drop
function handleDragStart(e) {
    gameState.draggedItem = e.target;
    e.target.classList.add('dragging');
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    const box = e.currentTarget;
    box.classList.remove('drag-over');
    
    if (!gameState.draggedItem) return;
    
    const itemCategory = gameState.draggedItem.dataset.category;
    const boxCategory = box.dataset.category;
    const itemName = gameState.draggedItem.dataset.name;
    
    // Verificar se já foi dropado nesta categoria
    const existing = box.querySelectorAll('.dropped-tech');
    for (let el of existing) {
        if (el.textContent === itemName) return;
    }
    
    // Adicionar à categoria
    const dropped = document.createElement('div');
    dropped.className = 'dropped-tech';
    dropped.textContent = itemName;
    box.querySelector('.category-items').appendChild(dropped);
    
    // Remover chip da área de itens
    gameState.draggedItem.remove();
    
    // Verificar se a resposta está correta
    const rect = box.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    if (itemCategory === boxCategory) {
        // Acerto
        box.classList.add('flash-correct');
        playSound('correct');
        createParticle(x, y, '✓');
        gameState.correctCount++;
        setTimeout(() => box.classList.remove('flash-correct'), 500);
    } else {
        // Erro
        box.classList.add('flash-wrong');
        playSound('error');
        createParticle(x, y, '✗');
        gameState.score = Math.max(0, gameState.score - 5);
        setTimeout(() => box.classList.remove('flash-wrong'), 500);
    }
    
    updateDisplay();
    gameState.draggedItem = null;
    
    // Verificar se o jogo terminou
    if (document.querySelectorAll('.tech-chip').length === 0) {
        setTimeout(() => finishGame(), 800);
    }
}

// Finalizar jogo e mostrar resultado
function finishGame() {
    const percentage = Math.round((gameState.correctCount / gameState.totalItems) * 100);
    
    let message = '';
    let icon = 'success';
    
    if (percentage === 100) {
        message = '🏆 PERFEITO! Você é um mestre!';
        icon = 'success';
    } else if (percentage >= 80) {
        message = '🌟 Excelente trabalho!';
        icon = 'success';
    } else if (percentage >= 60) {
        message = '👍 Bom desempenho!';
        icon = 'info';
    } else {
        message = '💪 Continue praticando!';
        icon = 'warning';
    }
    
    Swal.fire({
        title: 'Parabéns!',
        html: `<div style="font-size: 1.2em;">
            <p><strong>${message}</strong></p>
            <p style="margin-top: 20px;">Você completou o desafio com <strong>${gameState.score}</strong> pontos!</p>
            <p>Acertos: <strong>${gameState.correctCount}/${gameState.totalItems}</strong> (${percentage}%)</p>
        </div>`,
        icon: icon,
        confirmButtonText: '🎮 Jogar Novamente',
        confirmButtonColor: '#00f5ff',
        background: '#1a1a2e',
        color: '#fff'
    }).then(() => {
        restartGame();
    });
}

// Reiniciar jogo
function restartGame() {
    document.getElementById('gameScreen').classList.remove('active');
    document.getElementById('startScreen').classList.remove('hidden');
}

// Inicializar quando a página carregar
window.addEventListener('DOMContentLoaded', () => {
    createStars();
});