const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const resultText = document.getElementById('result');
const tickSound = document.getElementById('tickSound');

const sectors = [
    { label: "ПРИЗ 1", color: "#ff4655" },
    { label: "X2 ОЧКИ", color: "#111" },
    { label: "ПРИЗ 2", color: "#ffb01f" },
    { label: "ПУСТО", color: "#111" },
    { label: "СУПЕР", color: "#00eeff" },
    { label: "БОНУС", color: "#111" },
    { label: "ПРИЗ 3", color: "#90e100" },
    { label: "ШАНС", color: "#111" }
];

const numSectors = sectors.length;
const arc = Math.PI * 2 / numSectors;
let ang = 0; // Текущий угол поворота
let spinArcStart = 0;
let spinTime = 0;
let spinTimeTotal = 0;

// Отрисовка колеса
function drawWheel() {
    ctx.clearRect(0, 0, 500, 500);
    const radius = 250;
    const centerX = 250;
    const centerY = 250;

    sectors.forEach((sector, i) => {
        const angle = ang + i * arc;
        ctx.fillStyle = sector.color;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, angle, angle + arc, false);
        ctx.lineTo(centerX, centerY);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.stroke();

        // Текст
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(angle + arc / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "white";
        ctx.font = 'bold 18px Arial';
        ctx.fillText(sector.label, radius - 20, 10);
        ctx.restore();
    });
}

function rotateWheel() {
    spinTime += 30;
    if (spinTime >= spinTimeTotal) {
        stopRotateWheel();
        return;
    }
    const spinAngle = spinArcStart - easeOut(spinTime, 0, spinArcStart, spinTimeTotal);
    ang += (spinAngle * Math.PI / 180);
    
    // Проигрывание звука при прохождении сектора
    if (Math.floor(ang / arc) !== Math.floor((ang - spinAngle * Math.PI / 180) / arc)) {
        playTick();
    }

    drawWheel();
    requestAnimationFrame(rotateWheel);
}

function playTick() {
    tickSound.currentTime = 0;
    tickSound.play().catch(() => {}); // Игнорим ошибку, если автоплей заблокирован
}

function stopRotateWheel() {
    const degrees = ang * 180 / Math.PI + 90;
    const arcd = arc * 180 / Math.PI;
    const index = Math.floor((360 - degrees % 360) / arcd);
    const result = sectors[(index + numSectors) % numSectors].label;
    resultText.innerText = "ВЫПАЛО: " + result;
    spinBtn.disabled = false;
}

function easeOut(t, b, c, d) {
    const ts = (t /= d) * t;
    const tc = ts * t;
    return b + c * (tc + -3 * ts + 3 * t);
}

spinBtn.addEventListener('click', () => {
    spinArcStart = Math.random() * 10 + 10;
    spinTime = 0;
    spinTimeTotal = Math.random() * 3000 + 4000; // 4-7 секунд кручения
    spinBtn.disabled = true;
    resultText.innerText = "Крутим...";
    rotateWheel();
});

drawWheel();
