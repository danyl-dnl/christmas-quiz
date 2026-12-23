(() => {
  "use strict";

  // ============ DOM ELEMENTS ============
  const welcomeScreen = document.getElementById("welcome-screen");
  const quizScreen = document.getElementById("quiz-screen");
  const resultScreen = document.getElementById("result-screen");

  const startBtn = document.getElementById("start-btn");
  const heroStartBtn = document.getElementById("hero-start-btn");
  const heroStartArrow = document.getElementById("hero-start-arrow");
  const homeBtn = document.getElementById("home-btn");
  const shuffleToggle = document.getElementById("shuffle-toggle");

  const soundToggleBtn = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  const quizSoundToggleBtn = document.getElementById("quiz-sound-toggle");
  const quizSoundIcon = document.getElementById("quiz-sound-icon");

  const questionCounter = document.getElementById("question-counter");
  const answeredCounter = document.getElementById("answered-counter");
  const categoryBadge = document.getElementById("category-badge");
  const progressBarContainer = document.getElementById("progress-bar-container");
  const progressFill = document.getElementById("progress-fill");
  const questionText = document.getElementById("question-text");
  const optionsContainer = document.getElementById("options-container");
  const questionDots = document.getElementById("question-dots");

  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const submitBtn = document.getElementById("submit-btn");

  const resultRank = document.getElementById("result-rank");
  const resultTitle = document.getElementById("result-title");
  const resultMessage = document.getElementById("result-message");
  const scoreRing = document.getElementById("score-ring");
  const scoreNumber = document.getElementById("score-number");
  const scoreTotal = document.getElementById("score-total");
  const statCorrect = document.getElementById("stat-correct");
  const statWrong = document.getElementById("stat-wrong");
  const statSkipped = document.getElementById("stat-skipped");
  const statPercent = document.getElementById("stat-percent");

  const playAgainBtn = document.getElementById("play-again-btn");
  const reviewToggleBtn = document.getElementById("review-toggle-btn");
  const reviewToggleLabel = document.getElementById("review-toggle-label");
  const reviewPanel = document.getElementById("review-panel");
  const reviewList = document.getElementById("review-list");

  const snowCanvas = document.getElementById("snow-canvas");
  const confettiCanvas = document.getElementById("confetti-canvas");

  // ============ STATE ============
  const OPTION_KEYS = ["A", "B", "C", "D"];
  let questions = [];
  let currentIndex = 0;
  let userAnswers = [];
  let activeScreen = "welcome";
  let soundEnabled = true;
  let audioCtx = null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ============ AUDIO (Web Audio API Chimes) ============
  function ensureAudioContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.12, type = "sine", volume = 0.06, delay = 0) {
    if (!soundEnabled) return;
    ensureAudioContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSelectSound() {
    playTone(587.33, 0.1, "triangle", 0.055, 0);
    playTone(880, 0.14, "sine", 0.045, 0.045);
  }

  function playNavSound() {
    playTone(440, 0.07, "sine", 0.035, 0);
  }

  function playStartSound() {
    playTone(523.25, 0.12, "triangle", 0.055, 0);
    playTone(659.25, 0.12, "triangle", 0.055, 0.08);
    playTone(783.99, 0.22, "triangle", 0.065, 0.16);
  }

  function playFinishSound(passed) {
    const notes = passed
      ? [523.25, 659.25, 783.99, 1046.5]
      : [440, 523.25, 659.25];
    notes.forEach((n, idx) => {
      playTone(n, idx === notes.length - 1 ? 0.42 : 0.16, "triangle", 0.065, idx * 0.1);
    });
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    const icon = soundEnabled ? "🔔" : "🔕";
    if (soundIcon) soundIcon.textContent = icon;
    if (quizSoundIcon) quizSoundIcon.textContent = icon;
    if (soundLabel) soundLabel.textContent = soundEnabled ? "Sound On" : "Muted";
    if (soundToggleBtn) soundToggleBtn.classList.toggle("muted", !soundEnabled);
    if (quizSoundToggleBtn) quizSoundToggleBtn.classList.toggle("muted", !soundEnabled);
    if (soundEnabled) playNavSound();
  }

  if (soundToggleBtn) soundToggleBtn.addEventListener("click", toggleSound);
  if (quizSoundToggleBtn) quizSoundToggleBtn.addEventListener("click", toggleSound);

  // ============ UTILITIES ============
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showScreen(name) {
    activeScreen = name;
    welcomeScreen.classList.toggle("active", name === "welcome");
    quizScreen.classList.toggle("active", name === "quiz");
    resultScreen.classList.toggle("active", name === "result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ============ QUIZ FLOW ============
  function startQuiz() {
    questions = shuffleToggle && shuffleToggle.checked
      ? shuffleArray(CHRISTMAS_QUESTIONS)
      : CHRISTMAS_QUESTIONS.slice();
    currentIndex = 0;
    userAnswers = new Array(questions.length).fill(null);

    reviewPanel.classList.add("hidden");
    reviewToggleBtn.setAttribute("aria-expanded", "false");
    reviewToggleLabel.textContent = "Review Answers";

    playStartSound();
    renderQuestion();
    showScreen("quiz");
  }

  function renderQuestion() {
    const q = questions[currentIndex];
    const total = questions.length;
    const answeredCount = userAnswers.filter((a) => a !== null).length;

    questionCounter.textContent = `Question ${currentIndex + 1} of ${total}`;
    answeredCounter.textContent = `${answeredCount} of ${total} answered`;
    categoryBadge.textContent = q.category;

    const progressPct = ((currentIndex + 1) / total) * 100;
    progressFill.style.width = `${progressPct}%`;
    progressBarContainer.setAttribute("aria-valuemax", String(total));
    progressBarContainer.setAttribute("aria-valuenow", String(currentIndex + 1));

    questionText.textContent = q.question;

    // Render options
    optionsContainer.innerHTML = "";
    q.options.forEach((optText, idx) => {
      const isSelected = userAnswers[currentIndex] === idx;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `option-card${isSelected ? " selected" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(isSelected));

      const keySpan = document.createElement("span");
      keySpan.className = "option-key";
      keySpan.textContent = OPTION_KEYS[idx];

      const labelSpan = document.createElement("span");
      labelSpan.className = "option-label";
      labelSpan.textContent = optText;

      const checkSpan = document.createElement("span");
      checkSpan.className = "option-check";
      checkSpan.setAttribute("aria-hidden", "true");
      checkSpan.textContent = "✓";

      btn.append(keySpan, labelSpan, checkSpan);
      btn.addEventListener("click", () => selectOption(idx));
      optionsContainer.appendChild(btn);
    });

    renderNavigatorDots();

    // Update navigation buttons
    prevBtn.disabled = currentIndex === 0;
    const isLast = currentIndex === total - 1;
    nextBtn.classList.toggle("hidden", isLast);
    submitBtn.classList.toggle("hidden", !isLast);
  }

  function renderNavigatorDots() {
    questionDots.innerHTML = "";
    questions.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "dot-btn";
      if (userAnswers[idx] !== null) dot.classList.add("answered");
      if (idx === currentIndex) dot.classList.add("current");
      dot.textContent = String(idx + 1);
      dot.setAttribute("aria-label", `Go to question ${idx + 1}`);
      if (idx === currentIndex) dot.setAttribute("aria-current", "step");

      dot.addEventListener("click", () => {
        if (idx !== currentIndex) {
          currentIndex = idx;
          playNavSound();
          renderQuestion();
        }
      });
      questionDots.appendChild(dot);
    });
  }

  function selectOption(optionIndex) {
    userAnswers[currentIndex] = optionIndex;
    playSelectSound();
    renderQuestion();
  }

  function goPrev() {
    if (currentIndex > 0) {
      currentIndex--;
      playNavSound();
      renderQuestion();
    }
  }

  function goNext() {
    if (currentIndex < questions.length - 1) {
      currentIndex++;
      playNavSound();
      renderQuestion();
    }
  }

  function getRank(percent) {
    if (percent === 100) {
      return {
        rank: "Santa Claus Supreme",
        title: "Pure Holiday Perfection!",
        message: "Unbelievable! You nailed every single question. You're officially at the very top of the Nice List!"
      };
    }
    if (percent >= 80) {
      return {
        rank: "North Pole Master",
        title: "Sparkling Performance!",
        message: "You really know your Christmas traditions, carols, and classics. Hot cocoa is on the house!"
      };
    }
    if (percent >= 60) {
      return {
        rank: "Santa's Star Elf",
        title: "Jolly Good Job!",
        message: "Solid holiday knowledge! Review the missed questions below and try to beat your score."
      };
    }
    if (percent >= 40) {
      return {
        rank: "Festive Explorer",
        title: "Warming Up Nicely!",
        message: "Plenty of Christmas cheer already. Give it another go and climb to the top of the sleigh!"
      };
    }
    return {
      rank: "Cozy Beginner",
      title: "Time for a Replay!",
      message: "No worries — every elf starts somewhere! Check the answer breakdown and play again."
    };
  }

  function finishQuiz() {
    const total = questions.length;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    questions.forEach((q, idx) => {
      if (userAnswers[idx] === null) {
        skipped++;
      } else if (userAnswers[idx] === q.answer) {
        correct++;
      } else {
        wrong++;
      }
    });

    const percent = Math.round((correct / total) * 100);
    const meta = getRank(percent);

    resultRank.textContent = meta.rank;
    resultTitle.textContent = meta.title;
    resultMessage.textContent = meta.message;

    scoreNumber.textContent = String(correct);
    scoreTotal.textContent = `out of ${total}`;
    statCorrect.textContent = String(correct);
    statWrong.textContent = String(wrong);
    statSkipped.textContent = String(skipped);
    statPercent.textContent = `${percent}%`;

    const deg = (correct / total) * 360;
    scoreRing.style.background = `conic-gradient(var(--red) 0deg ${deg}deg, rgba(196, 30, 38, 0.12) ${deg}deg 360deg)`;

    buildReviewList();
    showScreen("result");
    playFinishSound(percent >= 60);

    if (percent >= 50 && !prefersReducedMotion) {
      launchConfetti();
    }
  }

  function buildReviewList() {
    reviewList.innerHTML = "";
    questions.forEach((q, idx) => {
      const picked = userAnswers[idx];
      const isSkipped = picked === null;
      const isCorrect = picked === q.answer;
      const stateClass = isSkipped ? "skipped" : isCorrect ? "correct" : "wrong";
      const statusText = isSkipped ? "Skipped" : isCorrect ? "✓ Correct" : "✕ Incorrect";

      const item = document.createElement("div");
      item.className = `review-item ${stateClass}`;

      const top = document.createElement("div");
      top.className = "review-top";

      const qNum = document.createElement("span");
      qNum.className = "review-qnum";
      qNum.textContent = `Question ${idx + 1} • ${q.category}`;

      const badge = document.createElement("span");
      badge.className = "review-status";
      badge.textContent = statusText;

      top.append(qNum, badge);

      const qTitle = document.createElement("p");
      qTitle.className = "review-question";
      qTitle.textContent = q.question;

      const yourLine = document.createElement("p");
      yourLine.className = "review-answer-line";
      yourLine.textContent = isSkipped
        ? "Your answer: Not answered"
        : `Your answer: ${q.options[picked]}`;

      item.append(top, qTitle, yourLine);

      if (!isCorrect) {
        const correctLine = document.createElement("p");
        correctLine.className = "review-answer-line";
        const strong = document.createElement("strong");
        strong.textContent = "Correct answer: ";
        correctLine.append(strong, document.createTextNode(q.options[q.answer]));
        item.appendChild(correctLine);
      }

      if (q.fact) {
        const factBox = document.createElement("p");
        factBox.className = "review-fact";
        factBox.textContent = `🎄 Fun fact: ${q.fact}`;
        item.appendChild(factBox);
      }

      reviewList.appendChild(item);
    });
  }

  // ============ EVENT LISTENERS ============
  if (startBtn) startBtn.addEventListener("click", startQuiz);
  if (heroStartBtn) heroStartBtn.addEventListener("click", startQuiz);
  if (heroStartArrow) heroStartArrow.addEventListener("click", startQuiz);
  if (homeBtn) {
    homeBtn.addEventListener("click", () => {
      playNavSound();
      showScreen("welcome");
    });
  }

  prevBtn.addEventListener("click", goPrev);
  nextBtn.addEventListener("click", goNext);
  submitBtn.addEventListener("click", finishQuiz);
  playAgainBtn.addEventListener("click", startQuiz);

  reviewToggleBtn.addEventListener("click", () => {
    const isHidden = reviewPanel.classList.toggle("hidden");
    reviewToggleBtn.setAttribute("aria-expanded", String(!isHidden));
    reviewToggleLabel.textContent = isHidden ? "Review Answers" : "Hide Review";
    if (!isHidden) {
      reviewPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (activeScreen !== "quiz") return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (["1", "2", "3", "4"].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (questions[currentIndex] && idx < questions[currentIndex].options.length) {
        selectOption(idx);
      }
    }
  });

  // ============ REALISTIC LAYERED SNOWFALL ============
  function initSnowfall() {
    if (prefersReducedMotion) return;
    const ctx = snowCanvas.getContext("2d");
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      snowCanvas.width = Math.floor(width * dpr);
      snowCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const flakeCount = Math.min(115, Math.max(60, Math.floor(width / 12)));
    const flakes = Array.from({ length: flakeCount }, () => createFlake(true));

    function createFlake(randomY) {
      // Three depth layers: 0 = distant dust, 1 = mid soft flake, 2 = close bokeh flake
      const roll = Math.random();
      const layer = roll < 0.55 ? 0 : roll < 0.88 ? 1 : 2;
      const radius = layer === 0
        ? Math.random() * 1.3 + 0.9
        : layer === 1
          ? Math.random() * 2.1 + 1.8
          : Math.random() * 3.0 + 3.2;

      return {
        layer,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        r: radius,
        speedY: layer === 0
          ? Math.random() * 0.55 + 0.3
          : layer === 1
            ? Math.random() * 0.85 + 0.65
            : Math.random() * 1.1 + 1.0,
        drift: (Math.random() - 0.5) * (0.3 + layer * 0.2),
        swayAmp: Math.random() * 0.6 + layer * 0.35,
        swayFreq: Math.random() * 0.015 + 0.008,
        phase: Math.random() * Math.PI * 2,
        opacity: layer === 0
          ? Math.random() * 0.38 + 0.34
          : layer === 1
            ? Math.random() * 0.32 + 0.52
            : Math.random() * 0.25 + 0.62
      };
    }

    let time = 0;
    function animate() {
      time += 0.008;
      const globalWind = Math.sin(time * 0.7) * 0.35;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swayFreq;
        f.y += f.speedY;
        f.x += f.drift + globalWind + Math.sin(f.phase) * f.swayAmp;

        if (f.y > height + 16) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 16) f.x = -12;
        if (f.x < -16) f.x = width + 12;

        // Soft outer halo so flakes remain visible over both red hero & white body
        if (f.layer >= 1) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.9);
          grad.addColorStop(0, `rgba(255, 255, 255, ${f.opacity})`);
          grad.addColorStop(0.55, `rgba(255, 250, 250, ${f.opacity * 0.55})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.9, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();
        }

        // Tiny crisp center core for realism
        if (f.layer === 2) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 0.52, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, f.opacity + 0.15)})`;
          ctx.fill();
        }
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  // ============ CONFETTI BURST ============
  function launchConfetti() {
    const ctx = confettiCanvas.getContext("2d");
    const width = (confettiCanvas.width = window.innerWidth);
    const height = (confettiCanvas.height = window.innerHeight);

    const colors = ["#c41e26", "#d9a441", "#1f8f5f", "#ff6b72", "#ffffff"];
    const pieces = Array.from({ length: 115 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * 200,
      y: height * 0.34,
      w: Math.random() * 9 + 5,
      h: Math.random() * 6 + 4,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -12 - 4,
      gravity: 0.25,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, width, height);
      let alive = false;
      pieces.forEach((p) => {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        if (frame > 75) p.alpha -= 0.018;

        if (p.alpha > 0 && p.y < height + 40) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      frame++;
      if (alive) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    }
    tick();
  }

  initSnowfall();
})();
