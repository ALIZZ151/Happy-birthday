const welcomeScene = document.getElementById("welcomeScene");
const partyScene = document.getElementById("partyScene");
const giftScene = document.getElementById("giftScene");

const nextBtn = document.getElementById("nextBtn");
const birthdayMusic = document.getElementById("birthdayMusic");
const popSound = document.getElementById("popSound");
const partyVideo = document.getElementById("partyVideo");
const giftVideo = document.getElementById("giftVideo");

const balloons = document.querySelectorAll(".balloon");
const balloonStage = document.getElementById("balloonStage");
const balloonInfo = document.getElementById("balloonInfo");
const partyHeader = document.getElementById("partyHeader");

const cakeSection = document.getElementById("cakeSection");
const blowBtn = document.getElementById("blowBtn");
const giftNextBtn = document.getElementById("giftNextBtn");
const flames = document.querySelectorAll(".flame");
const smokeBox = document.getElementById("smokeBox");

const giftBox = document.getElementById("giftBox");
const giftHint = document.getElementById("giftHint");
const flowerReveal = document.getElementById("flowerReveal");
const typeText = document.getElementById("typeText");

const confettiLayer = document.getElementById("confettiLayer");
const popLayer = document.getElementById("popLayer");

let poppedCount = 0;
let candleDone = false;
let giftStep = 0;
let isTyping = false;

let musicStarted = false;
let shouldResumeMusic = false;
let musicVolumeTimer = null;
let audioCtx = null;

const NORMAL_MUSIC_VOLUME = 0.38;
const DUCKED_MUSIC_VOLUME = 0.12;

const birthdayMessage = `Happy birthday kak 🎂✨

Makasih ya udah jadi kakak online yang baik. Walaupun kita cuma kenal secara virtual, aku tetap seneng banget bisa kenal kakak.

Semoga di umur yang baru ini, kakak makin bahagia, makin kuat, makin banyak hal baik yang datang, dan semua doa baik kakak pelan-pelan jadi nyata.

Aku nggak bisa kasih hadiah langsung, jadi aku bikinin website kecil ini. Sederhana sih, tapi semoga bisa bikin kakak senyum.

Jangan lupa bahagia terus ya kak. Wish you all the best 🤍`;

nextBtn.addEventListener("click", () => {
  welcomeScene.classList.remove("active");
  partyScene.classList.add("active");

  document.body.style.overflowY = "auto";

  createConfetti(45);
  tryPlayVideo(partyVideo);
  tryPlayMusic();
});

balloons.forEach((balloon) => {
  balloon.addEventListener("click", () => {
    if (balloon.classList.contains("popped")) return;

    balloon.classList.add("popped");
    poppedCount++;

    const rect = balloon.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    playPopSound();
    createPopEffect(x, y);

    const remaining = balloons.length - poppedCount;

    if (remaining > 0) {
      balloonInfo.textContent = `Mantap, tinggal ${remaining} balon lagi. Pecahin semua ya.`;
    } else {
      balloonInfo.textContent = "Yeay, semua balon udah pecah. Sekarang waktunya kue.";
      createConfetti(85);

      setTimeout(() => {
        balloonStage.classList.add("hidden");
        partyHeader.classList.add("hidden");
        cakeSection.classList.remove("hidden");

        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      }, 900);
    }
  });
});

blowBtn.addEventListener("click", () => {
  if (candleDone) return;

  candleDone = true;
  blowBtn.disabled = true;
  blowBtn.innerHTML = "<span>Lilinnya Mati...</span><b>✨</b>";

  flames.forEach((flame, index) => {
    setTimeout(() => {
      flame.classList.add("off");
    }, index * 220);
  });

  setTimeout(() => {
    smokeBox.classList.remove("hidden");
    createConfetti(130);
  }, 650);

  setTimeout(() => {
    blowBtn.classList.add("hidden");
    giftNextBtn.classList.remove("hidden");
  }, 1400);
});

giftNextBtn.addEventListener("click", () => {
  partyScene.classList.remove("active");
  giftScene.classList.add("active");

  tryPlayVideo(giftVideo);
  createConfetti(65);

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

giftBox.addEventListener("click", () => {
  if (giftStep >= 4) return;

  giftStep++;
  giftBox.classList.remove("open-1", "open-2", "open-3", "open-4");
  giftBox.classList.add(`open-${giftStep}`);

  playPopSound();
  createGiftSparkle();

  if (giftStep === 1) {
    giftHint.textContent = "Nice, kebuka dikit. Sentuh lagi biar makin terbuka.";
  }

  if (giftStep === 2) {
    giftHint.textContent = "Dikit lagi nih. Kadonya mulai mengecil.";
  }

  if (giftStep === 3) {
    giftHint.textContent = "Sekali lagi, hadiah terakhirnya mau muncul.";
  }

  if (giftStep === 4) {
    giftHint.textContent = "Taraaa, hadiah kecil dari aku buat kakak.";
    createConfetti(140);

    setTimeout(() => {
      giftBox.classList.add("hidden");
      flowerReveal.classList.remove("hidden");

      if (!isTyping) {
        isTyping = true;
        typeWriter(birthdayMessage, typeText, 28);
      }

      setTimeout(() => {
        flowerReveal.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 250);
    }, 700);
  }
});

function tryPlayVideo(video) {
  if (!video) return;

  video.muted = true;
  video.loop = true;

  const playPromise = video.play();

  if (playPromise !== undefined) {
    playPromise.catch(() => {
      console.log("Video background belum bisa autoplay.");
    });
  }
}

function tryPlayMusic() {
  if (!birthdayMusic) return;

  birthdayMusic.volume = NORMAL_MUSIC_VOLUME;
  birthdayMusic.loop = true;

  const playPromise = birthdayMusic.play();

  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        musicStarted = true;
        shouldResumeMusic = true;
      })
      .catch(() => {
        console.log("Lagu belum bisa diputar. Pastikan assets/lagu.mp3 ada.");
      });
  }
}

function playPopSound() {
  duckMusic();

  if (popSound) {
    const sound = popSound.cloneNode(true);
    sound.volume = 0.95;
    sound.currentTime = 0;

    sound.play()
      .then(() => {
        sound.addEventListener("ended", () => {
          sound.remove();
        });
      })
      .catch(() => {
        createSyntheticPopSound();
      });

    return;
  }

  createSyntheticPopSound();
}

function createSyntheticPopSound() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    const now = audioCtx.currentTime;

    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(220, now);
    oscillator.frequency.exponentialRampToValueAtTime(40, now + 0.11);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.75, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.14);
  } catch (error) {
    console.log("Synthetic pop sound gagal dibuat.");
  }
}

function duckMusic() {
  if (!birthdayMusic || !musicStarted) return;

  birthdayMusic.volume = DUCKED_MUSIC_VOLUME;

  if (musicVolumeTimer) {
    clearTimeout(musicVolumeTimer);
  }

  musicVolumeTimer = setTimeout(() => {
    if (!document.hidden && musicStarted) {
      birthdayMusic.volume = NORMAL_MUSIC_VOLUME;
    }
  }, 700);
}

function pauseAllSounds() {
  if (birthdayMusic) {
    birthdayMusic.pause();
  }

  if (popSound) {
    popSound.pause();
    popSound.currentTime = 0;
  }
}

function stopAllSounds() {
  if (birthdayMusic) {
    birthdayMusic.pause();
    birthdayMusic.currentTime = 0;
  }

  if (popSound) {
    popSound.pause();
    popSound.currentTime = 0;
  }

  musicStarted = false;
  shouldResumeMusic = false;
}

function resumeMusicIfNeeded() {
  if (!birthdayMusic) return;
  if (!partyScene.classList.contains("active") && !giftScene.classList.contains("active")) return;
  if (!shouldResumeMusic) return;

  birthdayMusic.volume = NORMAL_MUSIC_VOLUME;

  birthdayMusic.play()
    .then(() => {
      musicStarted = true;
    })
    .catch(() => {
      console.log("Lagu belum bisa resume.");
    });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pauseAllSounds();
  } else {
    resumeMusicIfNeeded();
  }
});

window.addEventListener("pagehide", stopAllSounds);
window.addEventListener("beforeunload", stopAllSounds);

function typeWriter(text, element, speed = 30) {
  let index = 0;
  element.textContent = "";

  function typing() {
    if (index < text.length) {
      element.textContent += text.charAt(index);
      index++;
      setTimeout(typing, speed);
    }
  }

  typing();
}

function createPopEffect(x, y) {
  const particles = ["✨", "💥", "🎉", "⭐", "💫"];

  for (let i = 0; i < 14; i++) {
    const particle = document.createElement("div");
    particle.className = "pop-item";
    particle.textContent = particles[Math.floor(Math.random() * particles.length)];

    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;

    particle.style.setProperty("--x", `${randomNumber(-120, 120)}px`);
    particle.style.setProperty("--y", `${randomNumber(-130, 90)}px`);

    popLayer.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, 900);
  }
}

function createGiftSparkle() {
  const rect = giftBox.getBoundingClientRect();

  createPopEffect(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2
  );

  createConfetti(28);
}

function createConfetti(amount = 80) {
  const colors = [
    "#ff4f9a",
    "#55d6ff",
    "#ffd166",
    "#7f5cff",
    "#b7ff6d",
    "#ffffff"
  ];

  for (let i = 0; i < amount; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";

    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDuration = `${randomNumber(2600, 5600)}ms`;
    confetti.style.animationDelay = `${randomNumber(0, 700)}ms`;
    confetti.style.transform = `rotate(${randomNumber(0, 360)}deg)`;

    confettiLayer.appendChild(confetti);

    setTimeout(() => {
      confetti.remove();
    }, 6500);
  }
}

function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
