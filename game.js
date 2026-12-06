
"use strict";

// ============================================================
// G0971 - GEYSER POLARISCOPE
// Complete updated 2D HTML5 Canvas game
// ============================================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;
const $ = id => document.getElementById(id);

const screens = {
    start: $("startScreen"),
    instructions: $("instructionsScreen"),
    pause: $("pauseScreen"),
    result: $("resultScreen")
};

const ui = {
    level: $("levelDisplay"),
    objective: $("objectiveDisplay"),
    score: $("scoreDisplay"),
    bridges: $("bridgeDisplay"),
    position: $("positionDisplay"),
    friction: $("frictionDisplay"),
    pressure: $("pressureDisplay"),
    pressurePanel: $("pressurePanel"),
    footerObjective: $("footerObjective"),
    toast: $("toast"),
    resultEyebrow: $("resultEyebrow"),
    resultTitle: $("resultTitle"),
    resultDescription: $("resultDescription"),
    resultScore: $("resultScore"),
    bonus: $("bonusText"),
    continueButton: $("continueButton")
};

const keys = Object.create(null);

let gameState = "menu";
let level = 1;
let score = 0;
let levelScore = 0;
let lastTime = 0;
let elapsed = 0;
let toastTimer = 0;
let eruptionTimer = 0;
let pressure = 0;
let eruptionActive = false;
let eruptionWarning = false;
let steamParticles = [];
let activeRig = null;
let roomStates = ["HIGH", "HIGH"];
let completedTargets = 0;
let levelBonus = 0;
let levelTimeBonus = 0;
let exitButtonHovered = false;

// LEVEL COUNTDOWN TIMER
let levelTimeRemaining = 0;
let lastTimerWarning = 0;
let timer30WarningShown = false;
let timer10WarningShown = false;

// ============================================================
// PLAYER
// ============================================================

const player = {
    x: 115,
    y: 490,
    radius: 13,
    vx: 0,
    vy: 0,
    maxSpeed: 3.5,
    direction: 1,
    moving: false
};

// ============================================================
// LEVEL DATA
// ============================================================

const levelData = {
    1: {
        title: "STARTER BASIN",
        objective: "Reveal the stress lines in the bridge",
        targetCount: 1,

        targets: [
            {
                id: 1,
                name: "NORTH BRIDGE",
                x: 340,
                y: 285,
                targetAngle: 90,
                angle: 0,
                requiredFriction: "HIGH",
                room: 0,
                completed: false,
                bridge: { x: 455, y: 270, w: 190, h: 48 }
            }
        ],

        obstacles: [
            { x: 0, y: 0, w: 1000, h: 18 },
            { x: 0, y: 582, w: 1000, h: 18 },
            { x: 0, y: 0, w: 18, h: 600 },
            { x: 982, y: 0, w: 18, h: 600 },
            { x: 220, y: 95, w: 115, h: 32 },
            { x: 570, y: 95, w: 125, h: 32 },
            { x: 735, y: 440, w: 125, h: 34 },
            { x: 190, y: 430, w: 100, h: 32 },
            { x: 470, y: 450, w: 80, h: 35 }
        ],

        vents: [
            { x: 145, y: 160, r: 27, phase: 0 },
            { x: 500, y: 135, r: 31, phase: 1.8 },
            { x: 850, y: 170, r: 30, phase: 3 },
            { x: 120, y: 370, r: 24, phase: 4 },
            { x: 760, y: 355, r: 29, phase: 5 }
        ],

        pools: [
            { x: 45, y: 45, w: 120, h: 75 },
            { x: 770, y: 55, w: 165, h: 82 },
            { x: 45, y: 485, w: 105, h: 70 },
            { x: 850, y: 480, w: 105, h: 75 }
        ]
    },

    2: {
        title: "SPLIT-LANE BASIN",
        objective: "Activate both bridges using the correct angles and friction states",
        targetCount: 2,

        targets: [
            {
                id: 1,
                name: "WEST BRIDGE",
                x: 280,
                y: 205,
                targetAngle: 45,
                angle: 0,
                requiredFriction: "ZERO",
                room: 0,
                completed: false,
                bridge: { x: 385, y: 185, w: 160, h: 45 }
            },
            {
                id: 2,
                name: "EAST BRIDGE",
                x: 720,
                y: 405,
                targetAngle: 135,
                angle: 0,
                requiredFriction: "HIGH",
                room: 1,
                completed: false,
                bridge: { x: 555, y: 385, w: 160, h: 45 }
            }
        ],

        obstacles: [
            { x: 0, y: 0, w: 1000, h: 18 },
            { x: 0, y: 582, w: 1000, h: 18 },
            { x: 0, y: 0, w: 18, h: 600 },
            { x: 982, y: 0, w: 18, h: 600 },
            { x: 115, y: 80, w: 100, h: 32 },
            { x: 365, y: 75, w: 120, h: 32 },
            { x: 620, y: 75, w: 125, h: 32 },
            { x: 810, y: 125, w: 100, h: 32 },
            { x: 110, y: 460, w: 115, h: 34 },
            { x: 360, y: 475, w: 105, h: 32 },
            { x: 620, y: 480, w: 100, h: 32 },
            { x: 820, y: 465, w: 100, h: 34 },
            { x: 475, y: 270, w: 48, h: 55 }
        ],

        vents: [
            { x: 115, y: 175, r: 28, phase: 0 },
            { x: 470, y: 145, r: 29, phase: 2 },
            { x: 870, y: 180, r: 34, phase: 4 },
            { x: 160, y: 390, r: 30, phase: 1 },
            { x: 505, y: 465, r: 31, phase: 3 },
            { x: 855, y: 360, r: 34, phase: 5 }
        ],

        pools: [
            { x: 35, y: 35, w: 115, h: 70 },
            { x: 785, y: 40, w: 165, h: 78 },
            { x: 35, y: 490, w: 105, h: 65 },
            { x: 855, y: 485, w: 100, h: 70 }
        ]
    }
};

let currentLevel = null;

// ============================================================
// UTILITIES
// ============================================================

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
}

function normalizeAngle(angle) {
    return ((angle % 360) + 360) % 360;
}

function angleDifference(a, b) {
    const diff = Math.abs(normalizeAngle(a) - normalizeAngle(b));
    return Math.min(diff, 360 - diff);
}

function showToast(message, duration = 2400) {
    ui.toast.textContent = message;
    ui.toast.classList.remove("hidden");
    toastTimer = duration;
}

function hideToast() {
    ui.toast.classList.add("hidden");
}

function setScreen(name) {
    Object.values(screens).forEach(screen => {
        if (screen) screen.classList.add("hidden");
    });

    if (name && screens[name]) {
        screens[name].classList.remove("hidden");
    }
}

function getCurrentRoom() {
    return player.x < W / 2 ? 0 : 1;
}

function getRoomName(roomIndex) {
    return roomIndex === 0 ? "WEST ROOM" : "EAST ROOM";
}

function getNextTarget() {
    if (!currentLevel) return null;

    return currentLevel.targets.find(target => !target.completed) || null;
}

function getNearestRig(maxDistance = 105) {
    if (!currentLevel) return null;

    let nearest = null;
    let nearestDistance = maxDistance;

    currentLevel.targets.forEach(target => {
        if (target.completed) return;

        const d = distance(player.x, player.y, target.x, target.y);

        if (d < nearestDistance) {
            nearestDistance = d;
            nearest = target;
        }
    });

    return nearest;
}

// ============================================================
// GAME INITIALIZATION
// ============================================================

function loadLevel(levelNumber) {
    level = levelNumber;
    currentLevel = JSON.parse(JSON.stringify(levelData[levelNumber]));

    activeRig = null;
    completedTargets = 0;
    elapsed = 0;
    pressure = 0;
    eruptionTimer = 0;
    eruptionActive = false;
    eruptionWarning = false;
    steamParticles = [];
    roomStates = ["HIGH", "HIGH"];
    levelScore = 0;
    levelBonus = 0;
    levelTimeBonus = 0;

    // LEVEL TIME LIMIT
    levelTimeRemaining = levelNumber === 1 ? 90000 : 120000;
    lastTimerWarning = 0;
    timer30WarningShown = false;
    timer10WarningShown = false;

    player.x = 115;
    player.y = level === 1 ? 490 : 520;
    player.vx = 0;
    player.vy = 0;
    player.moving = false;

    Object.keys(keys).forEach(key => keys[key] = false);

    gameState = "playing";
    setScreen(null);
    hideToast();
    updateHUD();

    if (level === 1) {
        showToast(
            "LEVEL 1: Find the North Bridge polariscope. Required angle: 90°. Time limit: 90 seconds!",
            4000
        );
    } else {
        showToast(
            "LEVEL 2: West Bridge = 45° + ZERO friction. East Bridge = 135° + HIGH friction. Time limit: 120 seconds!",
            5000
        );
    }
}

function startNewGame() {
    score = 0;
    loadLevel(1);
}

function restartCurrentLevel() {
    score = Math.max(0, score - levelScore);
    loadLevel(level);
}

function returnToMenu() {
    gameState = "menu";
    activeRig = null;
    Object.keys(keys).forEach(key => keys[key] = false);
    setScreen("start");
    hideToast();
}

function requestExitToMenu() {
    if (gameState !== "playing" && gameState !== "paused") return;

    const confirmed = window.confirm(
        "Exit to the main menu? Your current level progress will be lost."
    );

    if (confirmed) {
        returnToMenu();
    }
}

// ============================================================
// TIME BONUS CALCULATION
// ============================================================

function calculateTimeBonus() {
    const totalLevelTime = level === 1 ? 90000 : 120000;

    const remainingPercentage =
        (levelTimeRemaining / totalLevelTime) * 100;

    if (remainingPercentage >= 70) {
        return 1000;
    }

    if (remainingPercentage >= 40) {
        return 700;
    }

    if (remainingPercentage >= 10) {
        return 400;
    }

    return 200;
}

// ============================================================
// LEVEL COMPLETION
// ============================================================

function completeLevel() {
    if (gameState !== "playing") return;

    gameState = "levelComplete";
    activeRig = null;
    player.vx = 0;
    player.vy = 0;

    // EXISTING LEVEL COMPLETION BONUS
    levelBonus = level === 1 ? 500 : 1000;

    // NEW TIME PERFORMANCE BONUS
    levelTimeBonus = calculateTimeBonus();

    // ADD BOTH BONUSES TO THE TOTAL SCORE
    score += levelBonus + levelTimeBonus;

    // INCLUDE BOTH BONUSES IN LEVEL SCORE
    // SO RESTARTING THE LEVEL REMOVES THEM
    levelScore += levelBonus + levelTimeBonus;

    ui.resultEyebrow.textContent =
        level === 1 ? "STARTER BASIN REPORT" : "GEOTHERMAL RESEARCH REPORT";

    ui.resultTitle.textContent =
        level === 1 ? "Level 1 Complete!" : "Expedition Complete!";

    ui.resultDescription.textContent =
        level === 1
            ? "The North Bridge is activated. You are ready for the split-lane challenge."
            : "Both bridges are activated. You successfully completed the geothermal expedition!";

    ui.resultScore.textContent = score.toLocaleString();

    // SHOW COMPLETION BONUS AND TIME BONUS
    ui.bonus.textContent =
        `+${levelBonus} completion bonus | +${levelTimeBonus} time bonus`;

    ui.continueButton.textContent =
        level === 1 ? "CONTINUE TO LEVEL 2" : "PLAY AGAIN";

    setScreen("result");
}

function finishGame(reason) {
    if (gameState !== "playing") return;

    gameState = "gameOver";
    activeRig = null;
    player.vx = 0;
    player.vy = 0;

    ui.resultEyebrow.textContent = "EXPEDITION INTERRUPTED";
    ui.resultTitle.textContent = "Research Halted";
    ui.resultDescription.textContent = reason;
    ui.resultScore.textContent = score.toLocaleString();
    ui.bonus.textContent = "Your current level progress was not completed.";

    ui.continueButton.textContent = "TRY AGAIN";
    setScreen("result");
}

// ============================================================
// POLARISCOPE OPERATION
// ============================================================

function beginRigOperation(target) {
    if (!target || target.completed) return;

    if (eruptionActive) {
        showToast(
            "ERUPTION ACTIVE! Polariscope operation is locked. Wait until the eruption ends.",
            2500
        );
        return;
    }

    activeRig = target;
    player.vx = 0;
    player.vy = 0;

    Object.keys(keys).forEach(key => keys[key] = false);

    showToast(
        `${target.name}: Required angle ${target.targetAngle}°. Required friction: ${target.requiredFriction}.`,
        3500
    );

    updateHUD();
}

function stopRigOperation() {
    if (!activeRig) return;

    activeRig = null;
    Object.keys(keys).forEach(key => keys[key] = false);

    showToast("Polariscope operation closed. You can move again.");
    updateHUD();
}

function rotateFilter(direction) {
    if (!activeRig || gameState !== "playing") return;

    if (eruptionActive) {
        showToast("ERUPTION ACTIVE! Angle adjustment is temporarily locked.");
        return;
    }

    activeRig.angle = normalizeAngle(activeRig.angle + direction * 5);

    updateHUD();
}

function confirmAlignment() {
    if (!activeRig || gameState !== "playing") return;

    if (eruptionActive) {
        showToast("ERUPTION ACTIVE! Alignment confirmation is temporarily locked.");
        return;
    }

    const target = activeRig;

    const difference = angleDifference(
        target.angle,
        target.targetAngle
    );

    const currentFriction = roomStates[target.room];

    if (currentFriction !== target.requiredFriction) {
        showToast(
            `${getRoomName(target.room)} needs ${target.requiredFriction} friction. Press SPACE to change it.`,
            3200
        );
        return;
    }

    if (difference > 2) {
        showToast(
            `Incorrect angle! Required: ${target.targetAngle}°. Current: ${Math.round(target.angle)}°. Difference: ${Math.round(difference)}°.`,
            3000
        );
        return;
    }

    target.completed = true;
    completedTargets++;

    const points = level === 1 ? 500 : 650;

    score += points;
    levelScore += points;

    activeRig = null;

    Object.keys(keys).forEach(key => keys[key] = false);

    showToast(
        `${target.name} activated! +${points} points.`,
        3000
    );

    updateHUD();

    if (completedTargets >= currentLevel.targetCount) {
        setTimeout(() => {
            if (gameState === "playing") completeLevel();
        }, 1200);
    } else {
        const nextTarget = getNextTarget();

        if (nextTarget) {
            setTimeout(() => {
                if (gameState === "playing") {
                    showToast(
                        `Next objective: Go to ${nextTarget.name}. Required angle: ${nextTarget.targetAngle}°. Required friction: ${nextTarget.requiredFriction}.`,
                        4200
                    );
                }
            }, 900);
        }
    }
}

function interact() {
    if (gameState !== "playing") return;

    if (eruptionActive) {
        showToast(
            "ERUPTION ACTIVE! Wait for the geyser to settle before operating a rig.",
            2500
        );
        return;
    }

    if (activeRig) {
        confirmAlignment();
        return;
    }

    const nearest = getNearestRig(110);

    if (nearest) {
        beginRigOperation(nearest);
    } else {
        const nextTarget = getNextTarget();

        if (nextTarget) {
            showToast(
                `Find ${nextTarget.name}. Move closer to the polariscope marked PRESS E.`,
                2800
            );
        }
    }
}

// ============================================================
// FRICTION SWITCHING
// ============================================================

function switchFriction() {
    if (gameState !== "playing") return;

    if (level !== 2) {
        showToast("Friction switching is introduced in Level 2.");
        return;
    }

    if (eruptionActive) {
        showToast(
            "ERUPTION ACTIVE! Friction controls are temporarily locked.",
            2500
        );
        return;
    }

    const room = activeRig ? activeRig.room : getCurrentRoom();

    roomStates[room] =
        roomStates[room] === "HIGH" ? "ZERO" : "HIGH";

    if (!activeRig) {
        player.vx *= 0.5;
        player.vy *= 0.5;
    }

    showToast(
        `${getRoomName(room)} friction changed to ${roomStates[room]}.`,
        2500
    );

    updateHUD();
}

// ============================================================
// KEYBOARD INPUT
// ============================================================

function handleKeyDown(event) {
    const key = event.key.toLowerCase();

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
            .includes(key)
    ) {
        event.preventDefault();
    }

    if (key === "p" && !event.repeat) {
        if (gameState === "playing") {
            gameState = "paused";
            setScreen("pause");
            return;
        }

        if (gameState === "paused") {
            gameState = "playing";
            setScreen(null);
            return;
        }
    }

    if (key === "escape" && !event.repeat) {
        if (gameState === "playing" && activeRig) {
            stopRigOperation();
            return;
        }

        if (gameState === "playing" || gameState === "paused") {
            requestExitToMenu();
            return;
        }
    }

    if (gameState !== "playing") return;

    if (key === "e" && !event.repeat) {
        interact();
        return;
    }

    if (key === " " && !event.repeat) {
        switchFriction();
        return;
    }

    if (activeRig) {
        if (key === "a" || key === "arrowleft") {
            rotateFilter(-1);
            return;
        }

        if (key === "d" || key === "arrowright") {
            rotateFilter(1);
            return;
        }

        return;
    }

    keys[key] = true;
}

function handleKeyUp(event) {
    keys[event.key.toLowerCase()] = false;
}

// ============================================================
// MOUSE INPUT
// ============================================================

function handleCanvasClick(event) {
    if (gameState !== "playing") return;

    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) * W / rect.width;
    const y = (event.clientY - rect.top) * H / rect.height;

    if (x >= 850 && x <= 980 && y >= 12 && y <= 49) {
        requestExitToMenu();
        return;
    }

    if (eruptionActive) {
        showToast(
            "ERUPTION ACTIVE! Rig controls are temporarily unavailable.",
            2200
        );
        return;
    }

    if (activeRig) {
        if (distance(x, y, activeRig.x, activeRig.y - 18) < 75) {
            rotateFilter(x < activeRig.x ? -1 : 1);
        }
        return;
    }

    let nearest = null;
    let nearestDistance = 115;

    currentLevel.targets.forEach(target => {
        if (target.completed) return;

        const d = distance(x, y, target.x, target.y);

        if (d < nearestDistance) {
            nearest = target;
            nearestDistance = d;
        }
    });

    if (
        nearest &&
        distance(player.x, player.y, nearest.x, nearest.y) < 125
    ) {
        beginRigOperation(nearest);
    } else if (nearest) {
        showToast("Move closer to the highlighted polariscope first.");
    }
}

// ============================================================
// COLLISION
// ============================================================

function circleRectCollision(cx, cy, radius, rect) {
    const nearestX = clamp(cx, rect.x, rect.x + rect.w);
    const nearestY = clamp(cy, rect.y, rect.y + rect.h);

    return distance(cx, cy, nearestX, nearestY) < radius;
}

function canMoveTo(x, y) {
    if (x < 34 || x > W - 34 || y < 35 || y > H - 35) {
        return false;
    }

    for (const obstacle of currentLevel.obstacles) {
        if (circleRectCollision(x, y, player.radius, obstacle)) {
            return false;
        }
    }

    if (
        level === 2 &&
        eruptionActive &&
        x > 486 &&
        x < 514 &&
        y > 105 &&
        y < 495
    ) {
        return false;
    }

    return true;
}

// ============================================================
// PLAYER MOVEMENT
// ============================================================

function updatePlayer(delta) {
    if (activeRig) {
        player.vx = 0;
        player.vy = 0;
        player.moving = false;
        return;
    }

    const up = keys.w || keys.arrowup;
    const down = keys.s || keys.arrowdown;
    const left = keys.a || keys.arrowleft;
    const right = keys.d || keys.arrowright;

    let dx = 0;
    let dy = 0;

    if (up) dy--;
    if (down) dy++;
    if (left) dx--;
    if (right) dx++;

    const magnitude = Math.hypot(dx, dy);
    const room = getCurrentRoom();

    const zeroFriction =
        level === 2 && roomStates[room] === "ZERO";

    if (magnitude > 0) {
        dx /= magnitude;
        dy /= magnitude;

        const acceleration = zeroFriction ? 0.22 : 0.34;

        player.vx += dx * acceleration * delta / 16.67;
        player.vy += dy * acceleration * delta / 16.67;

        player.moving = true;

        if (dx !== 0) {
            player.direction = dx > 0 ? 1 : -1;
        }
    } else {
        const damping = zeroFriction ? 0.985 : 0.78;
        const factor = Math.pow(damping, delta / 16.67);

        player.vx *= factor;
        player.vy *= factor;

        player.moving =
            Math.abs(player.vx) + Math.abs(player.vy) > 0.15;
    }

    const speed = Math.hypot(player.vx, player.vy);

    if (speed > player.maxSpeed) {
        player.vx = player.vx / speed * player.maxSpeed;
        player.vy = player.vy / speed * player.maxSpeed;
    }

    const scale = delta / 16.67;
    const nextX = player.x + player.vx * scale;
    const nextY = player.y + player.vy * scale;

    if (canMoveTo(nextX, player.y)) {
        player.x = nextX;
    } else {
        player.vx = 0;
    }

    if (canMoveTo(player.x, nextY)) {
        player.y = nextY;
    } else {
        player.vy = 0;
    }

    player.x = clamp(player.x, 34, W - 34);
    player.y = clamp(player.y, 35, H - 35);
}

// ============================================================
// ERUPTION PRESSURE SYSTEM
// ============================================================

function updatePressure(delta) {
    if (level !== 2 || gameState !== "playing") {
        pressure = 0;
        eruptionActive = false;
        eruptionWarning = false;
        return;
    }

    const wasEruptionActive = eruptionActive;

    eruptionTimer += delta;

    const cycle = 24000;
    const phase = eruptionTimer % cycle;

    if (phase < 12500) {
        pressure = phase / 12500 * 55;
        eruptionWarning = false;
        eruptionActive = false;
    } else if (phase < 17500) {
        pressure = 55 + (phase - 12500) / 5000 * 35;
        eruptionWarning = true;
        eruptionActive = false;
    } else if (phase < 20500) {
        pressure = 90 + (phase - 17500) / 3000 * 10;
        eruptionWarning = false;
        eruptionActive = true;
    } else {
        pressure = 100 - (phase - 20500) / 3500 * 100;
        eruptionWarning = false;
        eruptionActive = false;
    }

    if (eruptionActive && !wasEruptionActive) {
        if (activeRig) {
            const interruptedRig = activeRig.name;

            activeRig = null;

            Object.keys(keys).forEach(key => keys[key] = false);

            showToast(
                `ERUPTION! ${interruptedRig} operation suspended. Move to safety. Rig controls and friction switching are locked until the eruption ends.`,
                4200
            );
        } else {
            showToast(
                "ERUPTION ACTIVE! Stay clear of red zones. Rig controls and friction switching are locked.",
                3500
            );
        }
    }

    if (eruptionActive) {
        for (const vent of currentLevel.vents) {
            const d = distance(
                player.x,
                player.y,
                vent.x,
                vent.y
            );

            if (d < vent.r + 18) {
                finishGame(
                    "You entered an active geyser danger zone during an eruption. Watch the warning zones and move away before the eruption begins."
                );
                return;
            }
        }
    }

    if (wasEruptionActive && !eruptionActive) {
        showToast(
            "The eruption has ended! Polariscope and friction controls are available again.",
            3500
        );
    }
}

// ============================================================
// STEAM PARTICLES
// ============================================================

function addSteamParticle(vent) {
    steamParticles.push({
        x: vent.x + (Math.random() - 0.5) * 16,
        y: vent.y - 7,
        size: 5 + Math.random() * 8,
        alpha: 0.35 + Math.random() * 0.25,
        speed: 0.35 + Math.random() * 0.75,
        drift: (Math.random() - 0.5) * 0.5
    });

    if (steamParticles.length > 180) {
        steamParticles.shift();
    }
}

function updateParticles(delta) {
    const scale = delta / 16.67;

    currentLevel.vents.forEach(vent => {
        if (Math.random() < 0.06 * scale) {
            addSteamParticle(vent);
        }
    });

    steamParticles.forEach(particle => {
        particle.y -= particle.speed * scale;
        particle.x += particle.drift * scale;
        particle.alpha -= 0.0025 * scale;
        particle.size += 0.025 * scale;
    });

    steamParticles = steamParticles.filter(
        particle => particle.alpha > 0 && particle.size < 34
    );
}

// ============================================================
// BACKGROUND
// ============================================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);

    gradient.addColorStop(0, "#244c49");
    gradient.addColorStop(0.52, "#315c4d");
    gradient.addColorStop(1, "#1c3c38");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#a5c2a0";

    for (let i = 0; i < 160; i++) {
        const x = (i * 137) % W;
        const y = (i * 83) % H;

        ctx.beginPath();
        ctx.arc(x, y, 1.5 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();

    ctx.fillStyle = "#58715a";
    ctx.fillRect(24, 245, 952, 95);
    ctx.fillRect(225, 20, 62, 560);
    ctx.fillRect(700, 20, 58, 560);

    if (level === 2) {
        ctx.fillStyle = "#62745b";
        ctx.fillRect(28, 165, 945, 48);
        ctx.fillRect(28, 380, 945, 48);

        ctx.save();
        ctx.strokeStyle = "#a2c6a3";
        ctx.globalAlpha = 0.38;
        ctx.setLineDash([9, 8]);
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(500, 25);
        ctx.lineTo(500, 575);
        ctx.stroke();

        ctx.restore();

        drawRoomLabels();
    }
}

function drawRoomLabels() {
    ctx.save();

    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "#d8e9cb";
    ctx.globalAlpha = 0.85;

    ctx.fillText("WEST ROOM", 250, 48);
    ctx.fillText("EAST ROOM", 750, 48);

    ctx.font = "bold 11px Arial";
    ctx.fillStyle = roomStates[0] === "HIGH" ? "#8af0b1" : "#f6cf80";
    ctx.fillText(`FRICTION: ${roomStates[0]}`, 250, 66);

    ctx.fillStyle = roomStates[1] === "HIGH" ? "#8af0b1" : "#f6cf80";
    ctx.fillText(`FRICTION: ${roomStates[1]}`, 750, 66);

    ctx.restore();
}

// ============================================================
// WATER POOLS
// ============================================================

function drawPools() {
    currentLevel.pools.forEach((pool, index) => {
        ctx.save();

        ctx.fillStyle = "#102e32";
        ctx.beginPath();
        ctx.ellipse(
            pool.x + pool.w / 2,
            pool.y + pool.h / 2,
            pool.w / 2,
            pool.h / 2,
            0, 0, Math.PI * 2
        );
        ctx.fill();

        const water = ctx.createRadialGradient(
            pool.x + pool.w / 2,
            pool.y + pool.h / 2,
            3,
            pool.x + pool.w / 2,
            pool.y + pool.h / 2,
            pool.w / 2
        );

        water.addColorStop(0, "#72d2c0");
        water.addColorStop(1, "#267a78");

        ctx.fillStyle = water;
        ctx.beginPath();
        ctx.ellipse(
            pool.x + pool.w / 2,
            pool.y + pool.h / 2,
            pool.w / 2 - 7,
            pool.h / 2 - 7,
            0, 0, Math.PI * 2
        );
        ctx.fill();

        ctx.strokeStyle = "#a0f0d9";
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.5;

        const ripple = (elapsed * 0.018 + index * 11) % 18;

        ctx.beginPath();
        ctx.ellipse(
            pool.x + pool.w / 2,
            pool.y + pool.h / 2,
            12 + ripple,
            6 + ripple * 0.4,
            0, 0, Math.PI * 2
        );
        ctx.stroke();

        ctx.restore();
    });
}

// ============================================================
// GEYSER VENTS AND DANGER ZONES
// ============================================================

function drawVents() {
    currentLevel.vents.forEach(vent => {
        const pulse = Math.sin(elapsed * 0.004 + vent.phase) * 2;

        ctx.save();

        if (level === 2 && eruptionWarning) {
            ctx.fillStyle = "#ffb45f";
            ctx.globalAlpha = 0.13;
            ctx.beginPath();
            ctx.arc(vent.x, vent.y, vent.r + 35, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 0.75;
            ctx.strokeStyle = "#ffc477";
            ctx.setLineDash([5, 5]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(vent.x, vent.y, vent.r + 35, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        if (eruptionActive) {
            ctx.fillStyle = "#ff6048";
            ctx.globalAlpha = 0.22;
            ctx.beginPath();
            ctx.arc(vent.x, vent.y, vent.r + 18, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 0.85;
            ctx.strokeStyle = "#ff765d";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(vent.x, vent.y, vent.r + 18, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.globalAlpha = 1;

        ctx.fillStyle = "#293f35";
        ctx.beginPath();
        ctx.ellipse(
            vent.x,
            vent.y,
            vent.r + 4,
            vent.r * 0.58,
            0, 0, Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#101f20";
        ctx.beginPath();
        ctx.ellipse(
            vent.x,
            vent.y - 3,
            vent.r * 0.7,
            vent.r * 0.36,
            0, 0, Math.PI * 2
        );
        ctx.fill();

        ctx.strokeStyle = eruptionActive ? "#ff9a5d" : "#e3a467";
        ctx.lineWidth = eruptionActive ? 5 : 3;
        ctx.globalAlpha = 0.85;

        ctx.beginPath();
        ctx.ellipse(
            vent.x,
            vent.y + 2,
            vent.r * 0.68 + pulse,
            vent.r * 0.32,
            0, 0, Math.PI
        );
        ctx.stroke();

        ctx.restore();
    });
}

function drawParticles() {
    steamParticles.forEach(particle => {
        ctx.save();

        ctx.globalAlpha = Math.max(0, particle.alpha);
        ctx.fillStyle = "#e5f4e9";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#d5f2e8";

        ctx.beginPath();
        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.restore();
    });
}

// ============================================================
// OBSTACLES
// ============================================================

function drawObstacles() {
    currentLevel.obstacles.forEach((obstacle, index) => {
        if (index < 4) return;

        ctx.save();

        ctx.fillStyle = "#40584a";
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.w,
            obstacle.h
        );

        ctx.strokeStyle = "#8aa17a";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            obstacle.x,
            obstacle.y,
            obstacle.w,
            obstacle.h
        );

        ctx.fillStyle = "#b1bb8c";
        ctx.globalAlpha = 0.18;
        ctx.fillRect(
            obstacle.x + 5,
            obstacle.y + 5,
            obstacle.w - 10,
            5
        );

        ctx.restore();
    });
}

// ============================================================
// BRIDGES
// ============================================================

function drawBridge(target) {
    const bridge = target.bridge;
    const done = target.completed;

    ctx.save();

    ctx.fillStyle = done ? "#397c70" : "#17444c";
    ctx.fillRect(bridge.x, bridge.y, bridge.w, bridge.h);

    ctx.fillStyle = done ? "#78e7c5" : "#62c7d0";
    ctx.globalAlpha = done ? 0.2 : 0.12;
    ctx.fillRect(
        bridge.x + 4,
        bridge.y + 4,
        bridge.w - 8,
        bridge.h - 8
    );

    ctx.globalAlpha = 1;
    ctx.strokeStyle = done ? "#a4f2cf" : "#8ce4e7";
    ctx.lineWidth = 2;
    ctx.strokeRect(bridge.x, bridge.y, bridge.w, bridge.h);

    ctx.strokeStyle = done ? "#eaffb5" : "#6fabb4";
    ctx.globalAlpha = done ? 1 : 0.5;
    ctx.lineWidth = done ? 3 : 1.5;

    ctx.beginPath();
    ctx.moveTo(bridge.x + 12, bridge.y + 9);
    ctx.lineTo(bridge.x + bridge.w * 0.34, bridge.y + bridge.h - 9);
    ctx.lineTo(bridge.x + bridge.w * 0.55, bridge.y + 9);
    ctx.lineTo(bridge.x + bridge.w * 0.78, bridge.y + bridge.h - 9);
    ctx.lineTo(bridge.x + bridge.w - 12, bridge.y + 10);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = done ? "#d8ffe8" : "#d2f0e8";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        done ? "STRESS LINES REVEALED" : target.name,
        bridge.x + bridge.w / 2,
        bridge.y - 8
    );

    if (done) {
        ctx.fillStyle = "#caffda";
        ctx.font = "bold 18px Arial";
        ctx.fillText("✓", bridge.x + bridge.w / 2, bridge.y + 31);
    }

    ctx.restore();
}

// ============================================================
// POLARISCOPE RIG
// ============================================================

function drawRig(target) {
    const operating = activeRig && activeRig.id === target.id;
    const pulse = Math.sin(elapsed * 0.005) * 3;

    ctx.save();

    ctx.fillStyle = "#243d3d";
    ctx.beginPath();
    ctx.ellipse(target.x, target.y + 18, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a0a99a";
    ctx.fillRect(target.x - 7, target.y - 1, 14, 23);

    ctx.fillStyle = "#536b64";
    ctx.fillRect(target.x - 21, target.y - 14, 42, 17);

    ctx.fillStyle = "#d0d5b2";
    ctx.beginPath();
    ctx.arc(target.x, target.y - 18, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = operating ? "#8effe1" : "#5a9690";
    ctx.lineWidth = operating ? 4 : 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(target.x, target.y - 18);
    ctx.rotate(target.angle * Math.PI / 180);

    ctx.fillStyle = "#276c76";
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-18, -5, 36, 10);
    ctx.fillRect(-5, -18, 10, 36);

    ctx.strokeStyle = "#d7fff0";
    ctx.lineWidth = 2;
    ctx.strokeRect(-18, -5, 36, 10);
    ctx.strokeRect(-5, -18, 10, 36);

    ctx.restore();

    ctx.fillStyle = "#b5f4e6";
    ctx.beginPath();
    ctx.arc(target.x, target.y - 18, 5, 0, Math.PI * 2);
    ctx.fill();

    if (operating) {
        ctx.strokeStyle = "#8fffe0";
        ctx.globalAlpha = 0.6 + Math.sin(elapsed * 0.009) * 0.2;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(
            target.x,
            target.y - 18,
            34 + pulse,
            0,
            Math.PI * 2
        );
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = "#e0fff4";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            `${Math.round(target.angle)}°`,
            target.x,
            target.y - 52
        );
    } else if (!target.completed) {
        ctx.fillStyle = "#e1f3d5";
        ctx.font = "bold 9px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PRESS E", target.x, target.y - 51);
    }

    if (target.completed) {
        ctx.fillStyle = "#b7ffce";
        ctx.font = "bold 19px Arial";
        ctx.textAlign = "center";
        ctx.fillText("✓", target.x, target.y - 48);
    }

    ctx.restore();
}

// ============================================================
// PLAYER DRAWING
// ============================================================

function drawPlayer() {
    const x = player.x;
    const y = player.y;

    const bob = player.moving
        ? Math.sin(elapsed * 0.018) * 2
        : 0;

    ctx.save();

    ctx.fillStyle = "#10201d";
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(x, y + 14, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;

    ctx.fillStyle = "#263e50";
    ctx.fillRect(x - 9, y + 5 + bob, 7, 13);
    ctx.fillRect(x + 2, y + 5 - bob, 7, 13);

    ctx.fillStyle = "#16262d";
    ctx.fillRect(x - 11, y + 16 + bob, 10, 5);
    ctx.fillRect(x + 1, y + 16 - bob, 10, 5);

    ctx.fillStyle = "#e4a34f";
    ctx.fillRect(x - 12, y - 12, 24, 21);

    ctx.fillStyle = "#f3d18e";
    ctx.fillRect(x - 4, y - 8, 8, 11);

    ctx.fillStyle = "#dce6d6";
    ctx.fillRect(x - 16, y - 8, 5, 13);
    ctx.fillRect(x + 11, y - 8, 5, 13);

    ctx.fillStyle = "#d9ad83";
    ctx.beginPath();
    ctx.arc(x, y - 19, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e9f2dd";
    ctx.beginPath();
    ctx.arc(x, y - 21, 10, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#4ca6a5";
    ctx.fillRect(x - 8, y - 22, 16, 4);

    ctx.fillStyle = "#163c43";
    ctx.fillRect(
        x + player.direction * 3,
        y - 20,
        3,
        3
    );

    ctx.restore();
}

// ============================================================
// ERUPTION BARRIER
// ============================================================

function drawEruptionBarrier() {
    if (level !== 2 || !eruptionActive) return;

    ctx.save();

    ctx.fillStyle = "#ff7f4d";
    ctx.globalAlpha = 0.2 + Math.sin(elapsed * 0.02) * 0.06;
    ctx.fillRect(486, 105, 28, 390);

    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = "#ffb078";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]);

    ctx.beginPath();
    ctx.moveTo(500, 105);
    ctx.lineTo(500, 495);
    ctx.stroke();

    ctx.setLineDash([]);

    ctx.fillStyle = "#ffe0bd";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "center";
    ctx.fillText("ERUPTION - ROUTE CLOSED", 500, 95);

    ctx.restore();
}

// ============================================================
// PRESSURE BAR
// ============================================================

function drawPressureBar() {
    if (level !== 2) return;

    ctx.save();

    const x = 785;
    const y = 545;
    const width = 155;

    ctx.fillStyle = "#142b2c";
    ctx.fillRect(x, y, width, 9);

    ctx.fillStyle =
        pressure >= 90 ? "#ff765d" :
        pressure >= 55 ? "#e9bb64" :
        "#75d9ac";

    ctx.fillRect(x, y, width * pressure / 100, 9);

    ctx.strokeStyle = "#b4d0c3";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, width, 9);

    ctx.fillStyle = "#e7f5e9";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "left";
    ctx.fillText("GEYSER PRESSURE", x, y - 7);

    ctx.restore();
}

// ============================================================
// LEVEL COUNTDOWN DISPLAY
// ============================================================

function drawTimerDisplay() {
    if (gameState !== "playing") return;

    const seconds = Math.ceil(levelTimeRemaining / 1000);
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    const timeText =
        `${minutes}:${String(remaining).padStart(2, "0")}`;

    const critical = seconds <= 10;
    const warning = seconds <= 30;

    ctx.save();

    ctx.fillStyle = "rgba(7, 32, 32, 0.94)";
    ctx.fillRect(18, 15, 155, 48);

    ctx.strokeStyle = critical
        ? "#ff5148"
        : warning
            ? "#ffbd63"
            : "#a0e8c0";

    ctx.lineWidth = critical ? 3 : 2;
    ctx.strokeRect(18, 15, 155, 48);

    ctx.textAlign = "center";

    ctx.font = "bold 10px Arial";
    ctx.fillStyle = "#dffff0";
    ctx.fillText("TIME REMAINING", 95, 30);

    ctx.font = "bold 22px Arial";
    ctx.fillStyle = critical
        ? "#ff5148"
        : warning
            ? "#ffbd63"
            : "#ffffff";

    ctx.fillText(timeText, 95, 53);

    ctx.restore();
}

// ============================================================
// OBJECTIVE PANEL
// ============================================================

function drawObjectivePanel() {
    if (!currentLevel || gameState !== "playing") return;

    const target = activeRig || getNextTarget();

    if (!target) return;

    const x = 18;
    const y = 510;
    const width = 480;
    const height = 76;

    ctx.save();

    ctx.fillStyle = "rgba(7, 32, 32, 0.92)";
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = "#9ac9ad";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, width, height);

    ctx.textAlign = "left";
    ctx.fillStyle = "#dffff0";
    ctx.font = "bold 12px Arial";
    ctx.fillText(
        `OBJECTIVE: ${target.name}`,
        x + 12,
        y + 18
    );

    ctx.font = "11px Arial";
    ctx.fillStyle = "#f4e3ad";
    ctx.fillText(
        `Required angle: ${target.targetAngle}°`,
        x + 12,
        y + 39
    );

    ctx.fillStyle = "#d7f4e3";
    ctx.fillText(
        `Current angle: ${Math.round(target.angle)}°`,
        x + 170,
        y + 39
    );

    ctx.fillStyle = "#a8f0ca";
    ctx.fillText(
        `Required friction: ${target.requiredFriction}`,
        x + 12,
        y + 59
    );

    if (activeRig) {
        ctx.fillStyle = "#ffffff";
        ctx.fillText(
            "A/D: ROTATE   SPACE: FRICTION   E: CONFIRM   ESC: EXIT RIG",
            x + 240,
            y + 59
        );
    } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillText(
            "Find the polariscope marked PRESS E",
            x + 240,
            y + 59
        );
    }

    ctx.restore();
}

// ============================================================
// EXIT BUTTON
// ============================================================

function drawExitButton() {
    if (gameState !== "playing") return;

    ctx.save();

    ctx.fillStyle = "#812f32";
    ctx.fillRect(850, 12, 130, 36);

    ctx.strokeStyle = "#ffb5a7";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(850, 12, 130, 36);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("EXIT TO MENU", 915, 35);

    ctx.restore();
}

// ============================================================
// PRESSURE WARNING MESSAGE
// ============================================================

function drawPressureWarning() {
    if (level !== 2 || gameState !== "playing") return;

    if (!eruptionWarning && !eruptionActive) return;

    ctx.save();

    ctx.fillStyle = eruptionActive
        ? "rgba(115, 28, 20, 0.92)"
        : "rgba(105, 72, 24, 0.92)";

    ctx.fillRect(300, 58, 400, 34);

    ctx.strokeStyle = eruptionActive ? "#ff8b73" : "#ffd17d";
    ctx.lineWidth = 2;
    ctx.strokeRect(300, 58, 400, 34);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        eruptionActive
            ? "ERUPTION ACTIVE! STAY AWAY FROM RED ZONES!"
            : "GEYSER WARNING! MOVE AWAY FROM ORANGE ZONES!",
        500,
        80
    );

    ctx.restore();
}

// ============================================================
// GAME SCENE
// ============================================================

function drawScene() {
    if (!currentLevel) return;

    ctx.clearRect(0, 0, W, H);

    drawBackground();
    drawPools();
    drawVents();
    drawObstacles();
    drawEruptionBarrier();

    currentLevel.targets.forEach(target => {
        drawBridge(target);
        drawRig(target);
    });

    drawParticles();
    drawPlayer();
    drawPressureBar();
    drawTimerDisplay();
    drawObjectivePanel();
    drawPressureWarning();
    drawExitButton();

    ctx.save();

    ctx.strokeStyle = "#a0c8b0";
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    ctx.restore();

    if (activeRig && gameState === "playing") {
        ctx.save();

        ctx.fillStyle = "#0a292e";
        ctx.globalAlpha = 0.92;
        ctx.fillRect(300, 12, 400, 38);

        ctx.globalAlpha = 1;
        ctx.fillStyle = "#dffff3";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "A / LEFT: ANTICLOCKWISE     D / RIGHT: CLOCKWISE",
            500,
            28
        );

        ctx.fillText(
            "SPACE: CHANGE FRICTION     E: CONFIRM",
            500,
            42
        );

        ctx.restore();
    }
}

// ============================================================
// HUD
// ============================================================

function updateHUD() {
    if (!currentLevel) return;

    ui.level.textContent = `${level} · ${currentLevel.title}`;

    if (activeRig) {
        ui.objective.textContent = `Align ${activeRig.name}`;
    } else {
        const nextTarget = getNextTarget();
        ui.objective.textContent = nextTarget
            ? `Next: ${nextTarget.name}`
            : currentLevel.objective;
    }

    ui.score.textContent = score.toLocaleString();

    ui.bridges.textContent =
        `${completedTargets} / ${currentLevel.targetCount}`;

    ui.position.textContent =
        `POSITION: ${Math.round(player.x)}, ${Math.round(player.y)}`;

    const room = activeRig ? activeRig.room : getCurrentRoom();

    ui.friction.textContent =
        level === 1 ? "HIGH · STARTER" : roomStates[room];

    if (level === 1) {
        ui.pressure.textContent = "STABLE";
        ui.pressurePanel.className = "pressure-status";
    } else if (eruptionActive) {
        ui.pressure.textContent = "ERUPTION · CONTROLS LOCKED";
        ui.pressurePanel.className = "pressure-status danger";
    } else if (eruptionWarning) {
        ui.pressure.textContent = "CRITICAL WARNING";
        ui.pressurePanel.className = "pressure-status warning";
    } else {
        ui.pressure.textContent =
            pressure < 55 ? "STABLE" : "RISING";

        ui.pressurePanel.className =
            pressure < 55
                ? "pressure-status"
                : "pressure-status warning";
    }

    if (activeRig) {
        ui.footerObjective.textContent =
            `${activeRig.name}: Set ${activeRig.targetAngle}°. Current ${Math.round(activeRig.angle)}°. Required friction: ${activeRig.requiredFriction}.`;
    } else {
        const nextTarget = getNextTarget();

        if (nextTarget) {
            ui.footerObjective.textContent =
                `Go to ${nextTarget.name}. Required angle: ${nextTarget.targetAngle}°. Required friction: ${nextTarget.requiredFriction}.`;
        } else {
            ui.footerObjective.textContent = currentLevel.objective;
        }
    }
}

// ============================================================
// MAIN UPDATE LOOP
// ============================================================

function update(delta) {
    if (!currentLevel) return;

    elapsed += delta;

    if (gameState !== "playing") return;

    // LEVEL COUNTDOWN
    levelTimeRemaining -= delta;

    if (levelTimeRemaining < 0) {
        levelTimeRemaining = 0;
    }

    const remainingSeconds = Math.ceil(levelTimeRemaining / 1000);

    // 30-SECOND WARNING
    if (remainingSeconds <= 30 && !timer30WarningShown) {
        timer30WarningShown = true;
        lastTimerWarning = 30;

        showToast(
            "30 SECONDS LEFT! Complete your bridge objectives!",
            2500
        );
    }

    // 10-SECOND WARNING
    if (remainingSeconds <= 10 && !timer10WarningShown) {
        timer10WarningShown = true;
        lastTimerWarning = 10;

        showToast(
            "FINAL 10 SECONDS! Hurry and finish the expedition!",
            2500
        );
    }

    // TIME UP
    if (levelTimeRemaining <= 0) {
        finishGame(
            "TIME UP! You failed to complete the research objectives before the countdown ended. Restart the level and try again."
        );
        return;
    }

    if (toastTimer > 0) {
        toastTimer -= delta;

        if (toastTimer <= 0) {
            hideToast();
        }
    }

    updatePlayer(delta);

    if (gameState !== "playing") return;

    updateParticles(delta);
    updatePressure(delta);

    if (gameState !== "playing") return;

    updateHUD();
}

function gameLoop(timestamp) {
    const delta = Math.min(
        timestamp - lastTime || 16.67,
        40
    );

    lastTime = timestamp;

    update(delta);
    drawScene();

    requestAnimationFrame(gameLoop);
}

// ============================================================
// BUTTONS
// ============================================================

$("playButton").addEventListener("click", startNewGame);

$("instructionsButton").addEventListener("click", () => {
    setScreen("instructions");
});

$("backButton").addEventListener("click", () => {
    setScreen("start");
});

$("resumeButton").addEventListener("click", () => {
    if (gameState === "paused") {
        gameState = "playing";
        setScreen(null);
    }
});

$("pauseRestartButton").addEventListener("click", restartCurrentLevel);
$("pauseMenuButton").addEventListener("click", returnToMenu);
$("resultRestartButton").addEventListener("click", restartCurrentLevel);
$("resultMenuButton").addEventListener("click", returnToMenu);

ui.continueButton.addEventListener("click", () => {
    if (gameState === "levelComplete" && level === 1) {
        loadLevel(2);
        return;
    }

    if (gameState === "levelComplete" && level === 2) {
        score = 0;
        loadLevel(1);
        return;
    }

    if (gameState === "gameOver") {
        restartCurrentLevel();
    }
});

// ============================================================
// GLOBAL EVENTS
// ============================================================

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    if (gameState === "playing") {
        gameState = "paused";
        setScreen("pause");
    }
});

canvas.addEventListener("click", handleCanvasClick);

// ============================================================
// INITIAL STATE
// ============================================================

function initialize() {
    currentLevel = JSON.parse(JSON.stringify(levelData[1]));

    player.x = 115;
    player.y = 490;

    updateHUD();
    drawScene();
    setScreen("start");

    requestAnimationFrame(gameLoop);
}

initialize();
