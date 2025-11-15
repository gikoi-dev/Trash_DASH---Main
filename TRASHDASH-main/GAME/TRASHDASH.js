const biodegradabletrash = [
  "TRASHES/BIODEGRADABLES/apple.png",
  "TRASHES/BIODEGRADABLES/bananapeel.png",
  "TRASHES/BIODEGRADABLES/driedleaf.png",
  "TRASHES/BIODEGRADABLES/eggshells.png",
  "TRASHES/BIODEGRADABLES/fishbones.png"
];
const nonbiodegradabletrash = [
  "TRASHES/NON-BIODEGRADABLES/brokenglass.png",
  "TRASHES/NON-BIODEGRADABLES/chipswrapper.png",
  "TRASHES/NON-BIODEGRADABLES/fabrics.png",
  "TRASHES/NON-BIODEGRADABLES/plasticbag.png",
  "TRASHES/NON-BIODEGRADABLES/plasticbottle.png"
];
const hazardoustrash = [
  "TRASHES/HAZARDOUS/acid.png",
  "TRASHES/HAZARDOUS/battery.png",
  "TRASHES/HAZARDOUS/disinfectant.png",
  "TRASHES/HAZARDOUS/acidrain.png",
  "TRASHES/HAZARDOUS/syringe.png"
];
// arrays ng trash images yan nasa taas

const startBtn = document.getElementById('startbutton');
const playarea = document.querySelector('.playarea');
const binsContainer = document.querySelector('.binscontainer'); //dividers
const statscontainer = document.querySelector('.statscontainer');

let points = 0; //default stats - initialize to 0
let lives = 5;
const pointsDisplay = document.querySelector('.pointer');
const livesDisplay = document.querySelectorAll('.life'); //stats display
const timeDisplay = document.querySelector('.time');

let spawnerIntervalId = null;
const activeIntervals = new Set(); 
let spawnRateMs = 1000;
let fallSpeed = 1; //starts at 1x speed
let lastSpeedThreshold = 0; //track last speed increase threshold

// Timer variables
let gameTimeLeft = 30; //30 seconds
let timerIntervalId = null;
let gameActive = false;
let gameState = 'idle'; //idle, playing, paused

// Settings modal
const settingBtn = document.querySelector('.setting');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettingsBtn = document.getElementById('closeSettings');
const musicVolumeSlider = document.getElementById('musicVolume');
const sfxVolumeSlider = document.getElementById('sfxVolume');

// Settings modal event listeners
settingBtn.addEventListener('click', openSettings);
closeSettingsBtn.addEventListener('click', closeSettings);

function openSettings() {
  if (gameState === 'playing') {
    gameState = 'paused'; // Pause the game
    if (timerIntervalId) clearInterval(timerIntervalId);
  }
  settingsPanel.style.display = 'flex';
}

function closeSettings() {
  settingsPanel.style.display = 'none';
  if (gameState === 'paused') {
    gameState = 'playing'; // Resume the game
    timerIntervalId = setInterval(updateTimer, 1000);
  }
}

startBtn.addEventListener('click', startgame); //start button. button yan ah gian hindi image
function startgame() {
  if (spawnerIntervalId) return; //if may makita kang ganito prevention lang yon for double click
    startBtn.style.display = 'none';
    binsContainer.style.display = 'flex';
    statscontainer.style.display = 'flex';

  points = 0; //reset points
  gameTimeLeft = 30; //reset timer
  gameActive = true;
  gameState = 'playing'; //set game state to playing
  fallSpeed = 1; //reset speed
  lastSpeedThreshold = 0;
  
  //initialize display
  pointsDisplay.textContent = "POINTS: " + points;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;
  
  //transition to Background 2.png for Level 1
  playarea.style.backgroundImage = 'url(BACKROUNDS/2.png)';
  
  //update background based on score
  updateBackground();

  spawnerIntervalId = setInterval(spawnTrash, spawnRateMs); //si spawnerIntervalId irerepresent uulitin yung spawnTrash function every 1 second
  
  // Start the timer
  timerIntervalId = setInterval(updateTimer, 1000);
}

function updateTimer() {
  if (!gameActive || gameState !== 'playing') return;
  
  gameTimeLeft--;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;
  
  if (gameTimeLeft <= 0) {
    gameTimeLeft = 0;
    timeDisplay.textContent = "TIME: 0";
    gameOver();
  }
}

function spawnTrash() {
  const pool = [
    ...biodegradabletrash.map(s => ({src:s, type:'bio'})),
    ...nonbiodegradabletrash.map(s => ({src:s, type:'non'})),   //array of all arrays HAHHAHA basta trash images
    ...hazardoustrash.map(s => ({src:s, type:'haz'}))
  ];

  const pick = pool[Math.floor(Math.random() * pool.length)]; //random pick sa array ng trash images

  const img = document.createElement('img'); //set up ng falling trash image
  img.src = pick.src;
  img.className = 'fallingtrash';
  img.dataset.type = pick.type;
  img.style.position = 'absolute';
  img.style.width = '50px';
  img.style.height = '50px';
  img.style.left = (Math.random() * (playarea.clientWidth - 50)) + 'px';
  img.style.top = '-60px';
  img.style.cursor = 'grab';

  img.dataset._lifeLost = "0"; 

  playarea.appendChild(img);

  const tick = 20;
  let pos = -60;

  let fallInterval = setInterval(() => {
    if (!document.body.contains(img)) {
      clearInterval(fallInterval);
      activeIntervals.delete(fallInterval);
      return;
    }

   
    if (img._isDragging || gameState === 'paused') return;  // pause falling if dragged or game is paused

    pos += fallSpeed;
    img.style.top = pos + 'px';

    if (pos > playarea.clientHeight - 40) { //ground check if nahulog na
      clearInterval(fallInterval);
      activeIntervals.delete(fallInterval);
      if (img.dataset._lifeLost === "0") {
        img.dataset._lifeLost = "1";
        if (img.parentElement) img.remove();
        loseLife();
      } else {
        if (img.parentElement) img.remove();
      }
    }
}, tick);

  activeIntervals.add(fallInterval);
  img._fallInterval = fallInterval;

  makeDraggable(img);
}

// drag and drop function
function makeDraggable(elem) {

  elem.addEventListener('pointerdown', onPointerDown);

  function onPointerDown(e) {
    e.preventDefault();

    elem.style.zIndex = 1000;
    elem._isDragging = true;


    const rect = elem.getBoundingClientRect();
    elem._dragOffsetX = e.clientX - rect.left;
    elem._dragOffsetY = e.clientY - rect.top;


    if (elem._fallInterval) {
      clearInterval(elem._fallInterval);
      activeIntervals.delete(elem._fallInterval);
      elem._fallInterval = null;
    }

    elem.setPointerCapture(e.pointerId);


    elem.addEventListener('pointermove', onPointerMove);
    elem.addEventListener('pointerup', onPointerUp);
    elem.addEventListener('pointercancel', onPointerUp);
  }

  function onPointerMove(e) {
    if (!elem._isDragging) return;

    const areaRect = playarea.getBoundingClientRect();
    let x = e.clientX - areaRect.left - (elem._dragOffsetX || 0);
    let y = e.clientY - areaRect.top - (elem._dragOffsetY || 0);


    x = Math.max(0, Math.min(x, playarea.clientWidth - elem.clientWidth));
    y = Math.max(-80, Math.min(y, playarea.clientHeight - elem.clientHeight));

    elem.style.left = x + 'px';
    elem.style.top = y + 'px';
  }

  function onPointerUp(e) {
    if (!elem._isDragging) return;
    elem._isDragging = false;
    elem.style.zIndex = '';


    try { elem.releasePointerCapture(e.pointerId); } catch (err) {}
    elem.removeEventListener('pointermove', onPointerMove);
    elem.removeEventListener('pointerup', onPointerUp);
    elem.removeEventListener('pointercancel', onPointerUp);


    const droppedBin = getBinUnderPointer(e.clientX, e.clientY);
    if (droppedBin) {
      handleDrop(elem, droppedBin);
      return;
    }


    const tick = 20;
    let resumeInterval = setInterval(() => {
      if (!document.body.contains(elem)) {
        clearInterval(resumeInterval);
        activeIntervals.delete(resumeInterval);
        return;
      }
      if (elem._isDragging || gameState === 'paused') return;

      let top = parseFloat(elem.style.top || '0');
      top += fallSpeed;
      elem.style.top = top + 'px';

      if (top > playarea.clientHeight - 40) {
        clearInterval(resumeInterval);
        activeIntervals.delete(resumeInterval);
        if (elem.dataset._lifeLost === "0") {
          elem.dataset._lifeLost = "1";
          if (elem.parentElement) elem.remove();
          loseLife();
        } else {
          if (elem.parentElement) elem.remove();
        }
      }
    }, tick);

    activeIntervals.add(resumeInterval);
    elem._fallInterval = resumeInterval;
  }
}

// functions to check the bintype under pointer
function getBinUnderPointer(clientX, clientY) {
  const binEls = Array.from(document.querySelectorAll('.bins'));
  for (const bin of binEls) {
    const r = bin.getBoundingClientRect();
    if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
      return bin;
    }
  }
  return null;
}

function handleDrop(img, bin) {       
  const binType = bin.dataset.type; 
  const trashType = img.dataset.type; 

  if (binType == trashType) {
    // Correct drop: +2 points, +10 seconds
    points += 2;
    gameTimeLeft += 10;
    
    // Apply correct animations
    bin.classList.add('bin-correct');
    img.classList.add('correctPop');
  } else {
    // Incorrect drop: -1 point, -5 seconds
    points = Math.max(0, points - 1);
    gameTimeLeft = Math.max(0, gameTimeLeft - 5);
    
    // Apply wrong animations
    bin.classList.add('bin-wrong');
    img.classList.add('wrongPop');
  }

  // Update display
  pointsDisplay.textContent = "POINTS: " + points;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;

  // Check and apply speed increase based on score threshold
  checkAndApplySpeedIncrease();

  // Update background based on score
  updateBackground();

  // Remove animation classes and trash after animation completes
  setTimeout(() => {
    bin.classList.remove('bin-correct', 'bin-wrong');
  }, 420);

  setTimeout(() => {
    if (img.parentElement) img.remove();
  }, 360);
}

function checkAndApplySpeedIncrease() {
  // Speed increases at thresholds: 40, 80, 120, 160, etc.
  const threshold = Math.floor(points / 40) * 40;
  
  if (threshold > lastSpeedThreshold && threshold > 0) {
    // Calculate how many times we've crossed a threshold
    const newThreshold = Math.floor(points / 40);
    fallSpeed = 1 + (newThreshold * 0.5); // 1 + (0.5 * number of 40-point intervals)
    lastSpeedThreshold = threshold;
  }
}

function updateBackground() {
  // Level 1 (default): score < 30, background 2.png
  // Level 2: score >= 30, background 3.png
  // Level 3: score >= 60, background 4.png
  // Level 3: continues with background 4.png as is regardless of the score
  
  if (points >= 60) {
    playarea.style.backgroundImage = 'url(BACKROUNDS/3.png)';
  } else if (points >= 30) {
    playarea.style.backgroundImage = 'url(BACKROUNDS/4.png)';
  } else {
    playarea.style.backgroundImage = 'url(BACKROUNDS/2.png)';
  }
}

// game over functions na to tsaka yung mababawasan life
function loseLife() {
  if (lives <= 0) return;
  lives--;
  if (livesDisplay[lives]) livesDisplay[lives].style.opacity = '0.2';

  if (lives <= 0) {
    gameOver();
  }
}

function gameOver() {
  gameActive = false;
  if (spawnerIntervalId) clearInterval(spawnerIntervalId);
  if (timerIntervalId) clearInterval(timerIntervalId);
  
  // Clear all active intervals
  activeIntervals.forEach(interval => clearInterval(interval));
  activeIntervals.clear();

  location.reload();
}