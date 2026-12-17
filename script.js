/* ==========================================================================
   CẤU HÌNH CÁ NHÂN HÓA — BẠN CHỈ CẦN SỬA TRONG KHỐI CONFIG NÀY
   ========================================================================== */
const CONFIG = {
  // 👇 [CHỖ THAY TÊN] Điền tên người nhận ở đây (VD: "Linh", "Minh Anh", "Casey"...)
  recipientName: "Tên Bạn",

  // 👇 [CHỖ THAY TUỔI] Điền tuổi ở đây (VD: "21st", "20th", "18th"...)
  ageOrdinal: "21st",

  // 👇 [CHỖ THAY NGÀY] Ngày đếm ngược (29/8) và ngày sinh nhật (30/8)
  dateBefore: "Thứ Sáu, Ngày 29 Tháng 8, Năm 2025",
  dateBirthday: "Thứ Bảy, Ngày 30 Tháng 8, Năm 2025",

  // 👇 [CHỖ CHÈN ẢNH] Thay đường dẫn 2–3 ảnh Polaroid của người nhận ở đây
  // Có thể dùng link ảnh hoặc đường dẫn file local (VD: "./images/anh1.jpg")
  // Nếu để trống "", web tự hiển thị khung Polaroid placeholder xinh xắn.
  polaroids: [
    { src: "", caption: "sweet moment ✨", emoji: "🌸" },
    { src: "", caption: "happy days 🎂", emoji: "📸" },
    { src: "", caption: "always shine ❤️", emoji: "🌷" }
  ],

  // 👇 [CHỖ CHÈN NHẠC] Điền link file nhạc .mp3 nếu muốn phát bài hát riêng
  // Để trống "" nếu muốn dùng giai điệu Happy Birthday tự phát bằng Web Audio API.
  musicUrl: ""
};

/* ==========================================================================
   QUẢN LÝ ÂM THANH (CHỈ PHÁT KHI BẮT ĐẦU TỪ PHẦN 1 + CÓ NÚT TẮT/MỞ)
   ========================================================================== */
const AudioEngine = (() => {
  let audioEl = null;
  let audioCtx = null;
  let loopTimer = null;
  let isPlaying = false;
  let isMuted = false;

  const toggleBtn = document.getElementById("musicToggle");
  const iconEl = toggleBtn.querySelector(".music-icon");
  const labelEl = toggleBtn.querySelector(".music-label");

  const MELODY = [
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.6], [392.0, 0.6], [523.25, 0.6], [493.88, 1.05],
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.6], [392.0, 0.6], [587.33, 0.6], [523.25, 1.05],
    [392.0, 0.35], [392.0, 0.25], [783.99, 0.6], [659.25, 0.6], [523.25, 0.55], [493.88, 0.55], [440.0, 0.9],
    [698.46, 0.35], [698.46, 0.25], [659.25, 0.6], [523.25, 0.6], [587.33, 0.6], [523.25, 1.25]
  ];

  function updateToggleUI() {
    toggleBtn.classList.remove("hidden");
    iconEl.textContent = isMuted ? "🔇" : "🎵";
    labelEl.textContent = isMuted ? "Muted" : "Playing";
  }

  function playSynthNote(freq, startTime, duration) {
    if (!audioCtx || isMuted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.11, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.95);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  function scheduleSynthLoop() {
    if (!audioCtx || !isPlaying || isMuted) return;
    const t = audioCtx.currentTime + 0.05;
    let total = 0;
    for (const [freq, dur] of MELODY) {
      playSynthNote(freq, t + total, dur);
      total += dur;
    }
    loopTimer = setTimeout(scheduleSynthLoop, (total + 0.55) * 1000);
  }

  function start() {
    if (isPlaying) return;
    isPlaying = true;
    updateToggleUI();

    if (CONFIG.musicUrl) {
      audioEl = new Audio(CONFIG.musicUrl);
      audioEl.loop = true;
      audioEl.volume = 0.65;
      audioEl.play().catch(() => {});
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      scheduleSynthLoop();
    }
  }

  function toggleMute() {
    if (!isPlaying) return;
    isMuted = !isMuted;
    if (audioEl) audioEl.muted = isMuted;
    if (audioCtx) {
      if (isMuted) clearTimeout(loopTimer);
      else scheduleSynthLoop();
    }
    updateToggleUI();
  }

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleMute();
  });

  return { start };
})();

function switchPart(partId) {
  document.querySelectorAll(".part").forEach((el) => {
    el.classList.toggle("active", el.id === partId);
  });
}

/* ==========================================================================
   PHẦN 1: MỞ ĐẦU (COUNTDOWN HỒNG -> TÍM NHẠT + POLAROID + HỘP QUÀ 3D)
   ========================================================================== */
const Part1 = (() => {
  const part1El = document.getElementById("part1");
  const particlesEl = document.getElementById("p1Particles");
  const diamondWipe = document.getElementById("p1DiamondWipe");

  const clockStage = document.getElementById("p1ClockStage");
  const kineticStage = document.getElementById("p1KineticStage");
  const giftStage = document.getElementById("p1GiftStage");

  const dateTextEl = document.getElementById("p1DateText");
  const dateCircleEl = document.getElementById("p1DateCircle");
  const clockBoxEl = document.getElementById("p1ClockBox");
  const minuteDigitEl = document.getElementById("p1MinuteDigit");
  const birthdayHeroEl = document.getElementById("p1BirthdayHero");
  const polaroidsEl = document.getElementById("p1Polaroids");

  const weGonnaEl = document.getElementById("p1WeGonna");
  const cheerUpEl = document.getElementById("p1CheerUp");
  const carPhotoEl = document.getElementById("p1CarPhoto");

  const giftBtn = document.getElementById("p1GiftBtn");
  const giftBox = document.getElementById("p1GiftBox");
  const giftBurst = document.getElementById("p1GiftBurst");
  const skipBtn = document.getElementById("p1SkipIntro");

  const timers = [];
  let opened = false;

  function wait(ms, fn) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function buildSparkleParticles() {
    particlesEl.innerHTML = "";
    for (let i = 0; i < 24; i++) {
      const dot = document.createElement("span");
      dot.className = "p1-particle";
      const size = 3 + Math.random() * 5;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${Math.random() * 100}%`;
      dot.style.setProperty("--dur", `${3.5 + Math.random() * 4}s`);
      dot.style.animationDelay = `${Math.random() * 4}s`;
      particlesEl.appendChild(dot);
    }
  }

  function buildPolaroids() {
    polaroidsEl.innerHTML = "";
    CONFIG.polaroids.slice(0, 3).forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = `polaroid-card pos-${idx}`;

      if (item.src) {
        const img = document.createElement("img");
        img.className = "polaroid-photo";
        img.src = item.src;
        img.alt = item.caption || `Ảnh ${idx + 1}`;
        card.appendChild(img);
      } else {
        const ph = document.createElement("div");
        ph.className = "polaroid-placeholder";
        ph.innerHTML = `<span class="ph-emoji">${item.emoji || "📸"}</span><span>Ảnh #${idx + 1}</span>`;
        card.appendChild(ph);
      }

      const cap = document.createElement("p");
      cap.className = "polaroid-caption";
      cap.textContent = item.caption || "";
      card.appendChild(cap);

      polaroidsEl.appendChild(card);
    });

    const firstPhoto = CONFIG.polaroids[0];
    carPhotoEl.innerHTML = firstPhoto && firstPhoto.src
      ? `<img src="${firstPhoto.src}" alt="Birthday photo" />`
      : `<span>${(firstPhoto && firstPhoto.emoji) || "🌸"}</span>`;
  }

  function setActiveStage(stageEl) {
    [clockStage, kineticStage, giftStage].forEach((s) => {
      s.classList.toggle("active", s === stageEl);
    });
  }

  function showGiftStage() {
    clearTimers();
    diamondWipe.classList.add("hidden");
    part1El.classList.remove("theme-sky");
    part1El.classList.add("theme-gift");
    setActiveStage(giftStage);
    skipBtn.classList.add("hidden");
  }

  function triggerGiftBurst() {
    giftBurst.innerHTML = "";
    const colors = ["#ef233c", "#ffd166", "#38bdf8", "#f472b6", "#a78bfa", "#ffffff"];
    for (let i = 0; i < 20; i++) {
      const dot = document.createElement("span");
      dot.className = "burst-dot";
      const angle = (Math.PI * 2 * i) / 20;
      const dist = 70 + Math.random() * 75;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--ty", `${Math.sin(angle) * dist - 30}px`);
      giftBurst.appendChild(dot);
    }
  }

  function startSequence() {
    clearTimers();
    opened = false;
    giftBox.classList.remove("opening");
    giftBurst.innerHTML = "";
    diamondWipe.classList.add("hidden");
    part1El.classList.remove("theme-sky", "theme-gift");
    skipBtn.classList.remove("hidden");

    dateTextEl.textContent = CONFIG.dateBefore;
    dateCircleEl.classList.remove("draw");
    clockBoxEl.style.display = "inline-flex";
    clockBoxEl.classList.remove("exit");
    minuteDigitEl.textContent = "5";
    birthdayHeroEl.classList.add("hidden");
    polaroidsEl.classList.add("hidden");
    weGonnaEl.classList.add("hidden");
    cheerUpEl.classList.add("hidden");

    buildSparkleParticles();
    buildPolaroids();
    setActiveStage(clockStage);

    // 23:55 -> 23:59
    ["6", "7", "8", "9"].forEach((digit, idx) => {
      wait(580 + idx * 520, () => {
        minuteDigitEl.textContent = digit;
        minuteDigitEl.classList.remove("roll");
        void minuteDigitEl.offsetWidth;
        minuteDigitEl.classList.add("roll");
      });
    });

    // Chuyển ngày 30/8 + vòng tròn đỏ + chữ HAPPY BIRTHDAY phát sáng + Polaroids
    wait(2900, () => {
      clockBoxEl.classList.add("exit");
      dateTextEl.textContent = CONFIG.dateBirthday;
      dateCircleEl.classList.add("draw");

      wait(260, () => {
        clockBoxEl.style.display = "none";
        birthdayHeroEl.classList.remove("hidden");
        polaroidsEl.classList.remove("hidden");

        polaroidsEl.querySelectorAll(".polaroid-card").forEach((card, idx) => {
          wait(idx * 180, () => card.classList.add("show"));
        });
      });
    });

    // Hiệu ứng "WE GONNA" + "ĐẾN HẾT NGÀY -"
    wait(6000, () => {
      setActiveStage(kineticStage);
      weGonnaEl.classList.remove("hidden");
      cheerUpEl.classList.add("hidden");
    });

    // Chuyển hình học kim cương + "SAO KHÔNG VUI LÊN" + xe hơi
    wait(7600, () => {
      diamondWipe.classList.remove("hidden");
      part1El.classList.add("theme-sky");
      weGonnaEl.classList.add("hidden");
      cheerUpEl.classList.remove("hidden");

      wait(750, () => diamondWipe.classList.add("hidden"));
    });

    // Hộp quà 3D đỏ "congratulations - tap to open"
    wait(9900, showGiftStage);
  }

  function handleGiftOpen() {
    if (opened) return;
    opened = true;

    // Nhạc bắt đầu phát từ Phần 1 khi bấm vào hộp quà
    AudioEngine.start();
    giftBox.classList.add("opening");
    triggerGiftBurst();

    setTimeout(() => {
      switchPart("part2");
      Part2.start();
    }, 760);
  }

  giftBtn.addEventListener("click", handleGiftOpen);
  skipBtn.addEventListener("click", showGiftStage);

  return {
    start: startSequence
  };
})();

/* ==========================================================================
   PHẦN 2: PIXEL ART INTERACTIVE (SÁT TỪNG CHI TIẾT VIDEO PIXEL)
   ========================================================================== */
const PixelSprites = (() => {
  const PALETTE = {
    ".": null,
    "K": "#1f1826", // viền tối
    "W": "#ffffff", // trắng
    "S": "#dce4f2", // bóng mây nhạt
    "Y": "#ffe066", // vàng vịt / hoa
    "G": "#f5c542", // vàng đậm vịt
    "O": "#ff922b", // cam mỏ vịt / cà rốt / nhị hoa
    "B": "#ff9ebb", // má hồng
    "P": "#ff5c93", // hồng đậm / tim / nơ
    "Q": "#ffb3c8", // hồng thỏ / tai
    "R": "#ef233c", // đỏ ruy băng / nến
    "E": "#7bd88f", // xanh lá ếch / lá
    "D": "#3ea35f", // xanh lá đậm
    "L": "#9be7a8", // xanh lá sumikko
    "C": "#56ccf2", // xanh viền Cinnamoroll / mắt
    "U": "#4361ee", // xanh dương hộp quà 1
    "N": "#2b42b8", // xanh dương đậm hộp quà 1
    "Z": "#7209b7", // tím hộp quà 2
    "X": "#560bad", // tím đậm hộp quà 2
    "T": "#9c5221", // nâu nhị hoa / bánh
    "M": "#f7d794", // kem bánh
    "A": "#d97742", // cam nâu hamster
    "V": "#343040", // đen xám Kuromi / áo hoodie
    "H": "#8bd8f8"  // xanh Snoopy ngại ngùng
  };

  function createCanvas(grid, pixelSize = 5) {
    const rows = grid.length;
    const cols = grid[0].length;
    const canvas = document.createElement("canvas");
    canvas.width = cols * pixelSize;
    canvas.height = rows * pixelSize;
    canvas.className = "px-canvas";

    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ch = grid[y][x];
        const color = PALETTE[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
      }
    }
    return canvas;
  }

  // Đám mây pixel bồng bềnh
  const CLOUD = [
    ".....WWWWWW.............",
    "...WWWWWWWWWW...........",
    "..WWWWWWWWWWWW...WWWW...",
    ".WWWWWWWWWWWWWWWWWWWWW..",
    "WWWWWWWWWWWWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    ".SSSSSSSSSSSSSSSSSSSSSS."
  ];

  // Khuôn mặt xanh nhỏ trên mây (màn 1)
  const SUMIKKO = [
    "....KKKKKK....",
    "..KKLLLLLLKK..",
    ".KLLLLLLLLLLK.",
    ".KLLKLLLLKLLK.",
    ".KLBLLOOLLBLK.",
    ".KLLLLLLLLLLK.",
    "..KKLLLLLLKK..",
    "....KKKKKK...."
  ];

  // Vịt vàng pixel chi tiết (màn 1)
  const DUCK = [
    "......KKKKKKK.........",
    "....KKYYYYYYYKK.......",
    "...KYYYYYYYYYYYK......",
    "..KYYKYYYYYYYYKKOK....",
    "..KYYBYYYYYYYYKOOOK...",
    "..KYYYYYYYYYYYYKK.....",
    "...KKYYYYYYYYKK.......",
    "..KYYYYYYYYYYYYKK.....",
    ".KYYYWYYYYYYYYYYYK....",
    ".KYYWWGGGGYYYYYYYK....",
    ".KYYYYGGGGYYYYYYYK....",
    "..KKYYYYYYYYYYYKK.....",
    "....KKKKKKKKKKK.......",
    ".....KO.....OK........",
    "....KOO.....OOK......."
  ];

  // Hamster dễ thương (màn 2)
  const HAMSTER = [
    "..KK..........KK..",
    ".KAAK........KAAK.",
    ".KAAKKKKKKKKKKAAK.",
    "KAAAAAAAAAAAAAAAAK",
    "KAAKAAWWWWWWAAKAAK",
    "KAABWWWWWWWWWWBAAK",
    "KAAWWWWKWWKWWWWAAK",
    "KAAWWWWWWWWWWWWAAK",
    ".KAAWWWWWWWWWWAAK.",
    "..KKKKKKKKKKKKKK.."
  ];

  // Hộp quà 1: Đỏ - Xanh dương (màn 2)
  const GIFT_1_CLOSED = [
    "....RRR....RRR....",
    "...RRRRR..RRRRR...",
    "..RRRRRRRRRRRRRR..",
    ".KKKKKKKKKKKKKKKK.",
    "KUUUUURRRRRRUUUUUK",
    "KUUUUURRRRRRUUUUUK",
    ".KKKKKKKKKKKKKKKK.",
    ".KUUUURRRRRRUUUUK.",
    ".KRRRRRRRRRRRRRRK.",
    ".KUUUURRRRRRUUUUK.",
    ".KNNNNRRRRRRNNNNK.",
    ".KNNNNRRRRRRNNNNK.",
    "..KKKKKKKKKKKKKK.."
  ];

  const GIFT_1_OPEN = [
    "......PP..PP......",
    ".....PPPPPPPP.....",
    "......PPPPPP......",
    ".......PPPP.......",
    "............RRRRR.",
    ".KKKKKKKKK.KRRRRRK",
    "KUUUUURRRRK.KRRRRK",
    "KUUUUURRRRK..KKKK.",
    ".KUUUURRRRK.......",
    ".KNNNNRRRRK.......",
    ".KNNNNRRRRK.......",
    "..KKKKKKKK........"
  ];

  // Hộp quà 2: Màu khác một chút (Tím - Hồng đỏ) (màn 5)
  const GIFT_2_CLOSED = [
    "....PPP....PPP....",
    "...PPPPP..PPPPP...",
    "..PPPPPPPPPPPPPP..",
    ".KKKKKKKKKKKKKKKK.",
    "KZZZZZPPPPPPZZZZZK",
    "KZZZZZPPPPPPZZZZZK",
    ".KKKKKKKKKKKKKKKK.",
    ".KZZZZPPPPPPZZZZK.",
    ".KPPPPPPPPPPPPPPK.",
    ".KZZZZPPPPPPZZZZK.",
    ".KXXXXPPPPPPXXXXK.",
    ".KXXXXPPPPPPXXXXK.",
    "..KKKKKKKKKKKKKK.."
  ];

  const GIFT_2_OPEN = [
    "......RR..RR......",
    ".....RRRRRRRR.....",
    "......RRRRRR......",
    ".......RRRR.......",
    "............PPPPP.",
    ".KKKKKKKKK.KPPPPPK",
    "KZZZZZPPPPK.KPPPPK",
    "KZZZZZPPPPK..KKKK.",
    ".KZZZZPPPPK.......",
    ".KXXXXPPPPK.......",
    ".KXXXXPPPPK.......",
    "..KKKKKKKK........"
  ];

  // Cinnamoroll pixel chi tiết ôm tim hồng (màn 3)
  const CINNAMOROLL = [
    ".........CCCCCCCCCC.........",
    ".......CCWWWWWWWWWWCC.......",
    "..CCCCCWWWWWWWWWWWWWWCCCCC..",
    ".CWWWWWWWWWWWWWWWWWWWWWWWWC.",
    "CWWWWWCCWWWWWWWWWWWWCCWWWWWC",
    "CWWWWWCWWWWWWWWWWWWWWCWWWWWC",
    "CWWWWWBWWWWWWKKWWWWWWBWWWWWC",
    ".CCCCCCWWWWWWWWWWWWWWCCCCCC.",
    ".......CCWWWWPPPPWWCC.......",
    "........CWWPPPPPPPPWC.......",
    "........CWWPPPPPPPPWC.......",
    ".........CCPPPPPPCC.........",
    "..........CCWWWWCC..........",
    "...........CCCCCC..........."
  ];

  // Bánh kem 3 ngọn nến (màn 3)
  const CAKE = [
    "....Y....Y....Y....",
    "....O....O....O....",
    "....R....R....R....",
    "..KKKKKKKKKKKKKKK..",
    ".KWWWWWWWWWWWWWWWK.",
    ".KWWPWWWPWWWPWWWWK.",
    ".KMMMMMMMMMMMMMMMK.",
    "KTTTTTTTTTTTTTTTTTK",
    "KRRRRRRRRRRRRRRRRRK",
    "KMMMMMMMMMMMMMMMMMK",
    ".KKKKKKKKKKKKKKKKK."
  ];

  // Bóng bay pixel (4 quả 2 bên màn 3)
  function createBalloon(fillColor, pixelSize = 5) {
    const grid = [
      "..KKKK..",
      ".KFFFFK.",
      "KFFWFFFK",
      "KFFFFFFK",
      "KFFFFFFK",
      ".KFFFFK.",
      "..KKKK..",
      "...KK...",
      "....K...",
      "...K....",
      "....K..."
    ];
    const canvas = document.createElement("canvas");
    canvas.width = 8 * pixelSize;
    canvas.height = 11 * pixelSize;
    canvas.className = "px-canvas px-bob";
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[0].length; x++) {
        const ch = grid[y][x];
        if (ch === ".") continue;
        ctx.fillStyle = ch === "F" ? fillColor : (ch === "W" ? "#ffffff" : "#1f1826");
        ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
      }
    }
    return canvas;
  }

  // Snoopy cầm hoa hướng dương (màn 4 - trắng -> xanh ngại ngùng giống video)
  const SNOOPY_WHITE = [
    "..YYYYY....................",
    ".YOOOOOY.....KKKKKKKK......",
    "YOOOTOOOY...KWWWWWWWWK.....",
    "YOOOTOOOY..KWWWWWWWKWWK....",
    ".YOOOOOY...KWWWWWWWWWWKKK..",
    "..YYYYY....KWWWWWWWWWWWKKK.",
    "....E.......KKWWWWWWWKKKK..",
    "...EEE........KWWWWWK......",
    "....E.EEEEEE..KWWWWWK......",
    "....E........KWWWWWWWK.....",
    ".............KWWWWWWWK.....",
    ".............KWWKKWWWK.....",
    "............KKWWKKWWKK.....",
    "............KKKKKKKKKK....."
  ];

  const SNOOPY_BLUSH = SNOOPY_WHITE.map((r) => r.replace(/W/g, "H"));

  // Kuromi pixel mắt tim hồng + đầu lâu hồng trên mũ (màn 6)
  const KUROMI = [
    ".KKK............KKK.",
    "KVVVK..........KVVVK",
    "KVVVVKKKKKKKKKKVVVVK",
    ".KVVVVVVVPPVVVVVVVK.",
    ".KVVVVVVPPPPVVVVVVK.",
    ".KVVKWWWWWWWWWWKVVK.",
    "..KKWWPPKWWKPPWWKK..",
    "...KWWBBWWWWBBWWK...",
    "...KKWWWWWWWWWWKK...",
    "....KVVWWWWWWVVKKPP.",
    "....KVVVVVVVVVVKP..P",
    ".....KKVVVVVVKK..PP."
  ];

  // Pháo giấy confetti (màn 6)
  const POPPER_LEFT = [
    "..P..Y..C...",
    "...R...E....",
    "....Y.P.....",
    "..OO........",
    ".OYO........",
    "OOYO........",
    "KKK........."
  ];

  // Màn 7 trái: Ếch/Thỏ xanh mặc hoodie
  const FROG_HOODIE = [
    "..KKK......KKK..",
    ".KEEEK....KEEEK.",
    ".KEWKEKKKKEWKEK.",
    "KEEEEEEEEEEEEEEK",
    "KEEKWWWWWWWWKEEK",
    "KEEWWKWWWWKWWEEK",
    "KEEWWBWWWWBWWEEK",
    ".KEKWWWWWWWWKEK.",
    ".KVVVVVPPVVVVVK.",
    "KWWVVVVVVVVVVWWK",
    "KWWVVVVVVVVVVWWK",
    ".KKVVKK..KKVVKK.",
    "...KKK....KKK..."
  ];

  // Màn 7 phải: Thỏ hồng cầm cà rốt
  const BUNNY_HOODIE = [
    "..KKK....KKK..",
    ".KQQQK..KQQQK.",
    ".KQWPK..KPWQK.",
    ".KQQQKKKKQQQK.",
    "KQQQQQQQQQQQQK",
    "KQQKWWWWWWKQQK",
    "KQQWKWWWWKWQQK",
    "KQQWBWWWWBWQQK",
    "KQQWWEEEEWWQQK",
    "KQQWWOOOOWWQQK",
    ".KQWWOOOOOWQK.",
    ".KQQQQQQQQQQK.",
    "..KKQQ..QQKK.."
  ];

  return {
    createCanvas,
    createBalloon,
    CLOUD,
    SUMIKKO,
    DUCK,
    HAMSTER,
    GIFT_1_CLOSED,
    GIFT_1_OPEN,
    GIFT_2_CLOSED,
    GIFT_2_OPEN,
    CINNAMOROLL,
    CAKE,
    SNOOPY_WHITE,
    SNOOPY_BLUSH,
    KUROMI,
    POPPER_LEFT,
    FROG_HOODIE,
    BUNNY_HOODIE
  };
})();

const Part2 = (() => {
  const winEl = document.getElementById("p2Window");
  const bodyEl = document.getElementById("p2ScreenContent");
  const backBtn = document.getElementById("p2BackBtn");
  const minBtn = document.getElementById("p2MinBtn");
  const closeBtn = document.getElementById("p2CloseBtn");

  let currentScreen = 1;
  let typingTimer = null;

  function stopTyping() {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
  }

  function typeText(targetEl, fullText, speed = 36, onDone) {
    stopTyping();
    targetEl.textContent = "";
    let i = 0;

    function tick() {
      if (i < fullText.length) {
        targetEl.textContent += fullText[i++];
        typingTimer = setTimeout(tick, speed);
      } else if (onDone) {
        onDone();
      }
    }
    tick();
  }

  function makeBtn(label, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "px-btn fade-in";
    btn.textContent = label;
    btn.addEventListener("click", onClick);
    return btn;
  }

  function addClouds(positions) {
    const layer = document.createElement("div");
    layer.className = "px-cloud-layer";
    positions.forEach((pos) => {
      const c = PixelSprites.createCanvas(PixelSprites.CLOUD, pos.size || 5);
      c.classList.add("px-cloud");
      Object.assign(c.style, pos.style);
      layer.appendChild(c);
    });
    bodyEl.appendChild(layer);
  }

  function go(screenNumber) {
    stopTyping();
    currentScreen = screenNumber;
    winEl.className = `pixel-window screen-${screenNumber}`;
    backBtn.classList.toggle("hidden", screenNumber <= 1);
    bodyEl.innerHTML = "";
    renderScreen(screenNumber);
  }

  function renderGiftFlow({ headingText, showHamster, closedSprite, openSprite, nextScreen }) {
    if (showHamster) {
      addClouds([
        { size: 5, style: { top: "48px", left: "14px" } },
        { size: 6, style: { top: "14px", right: "14px" } }
      ]);
    }

    const center = document.createElement("div");
    center.className = "px-stage-center";

    const heading = document.createElement("p");
    heading.className = "px-heading";
    center.appendChild(heading);

    const status = document.createElement("p");
    status.className = "px-subtext hidden";
    center.appendChild(status);

    const actionWrap = document.createElement("div");
    center.appendChild(actionWrap);

    const spriteSlot = document.createElement("div");
    center.appendChild(spriteSlot);

    if (showHamster) {
      const hamster = PixelSprites.createCanvas(PixelSprites.HAMSTER, 6);
      hamster.classList.add("px-bob");
      spriteSlot.appendChild(hamster);
    }

    bodyEl.appendChild(center);

    const openBtn = makeBtn("open gift ?", () => {
      openBtn.remove();
      spriteSlot.innerHTML = "";

      const boxClosed = PixelSprites.createCanvas(closedSprite, 7);
      boxClosed.classList.add("px-shake");
      spriteSlot.appendChild(boxClosed);

      status.textContent = "opening gift...";
      status.classList.remove("hidden");

      setTimeout(() => {
        spriteSlot.innerHTML = "";
        const boxOpen = PixelSprites.createCanvas(openSprite, 7);
        boxOpen.classList.add("px-bob");
        spriteSlot.appendChild(boxOpen);

        actionWrap.appendChild(makeBtn("check it out !", () => go(nextScreen)));
      }, 950);
    });

    typeText(heading, headingText, 34, () => {
      actionWrap.appendChild(openBtn);
    });
  }

  function renderScreen(num) {
    const name = CONFIG.recipientName;
    const age = CONFIG.ageOrdinal;

    // Màn 1: Nền vàng nhạt, mây pixel, vịt vàng nhảy, khuôn mặt xanh nhỏ trên mây, "There is a secret..."
    if (num === 1) {
      addClouds([
        { size: 6, style: { top: "10px", left: "10px" } },
        { size: 5, style: { top: "68px", right: "20px" } },
        { size: 7, style: { bottom: "16px", left: "32px" } }
      ]);

      const sumikko = PixelSprites.createCanvas(PixelSprites.SUMIKKO, 5);
      sumikko.style.position = "absolute";
      sumikko.style.top = "30px";
      sumikko.style.left = "36px";
      sumikko.style.zIndex = "2";
      sumikko.classList.add("px-bob");
      bodyEl.appendChild(sumikko);

      const center = document.createElement("div");
      center.className = "px-stage-center";

      const msg = document.createElement("p");
      msg.className = "px-heading";
      center.appendChild(msg);

      const duckWrap = document.createElement("div");
      duckWrap.style.alignSelf = "flex-end";
      duckWrap.style.marginRight = "14px";
      const duck = PixelSprites.createCanvas(PixelSprites.DUCK, 6);
      duck.classList.add("px-duck-jump");
      duckWrap.appendChild(duck);
      center.appendChild(duckWrap);

      bodyEl.appendChild(center);

      const btnSlot = document.createElement("div");
      bodyEl.appendChild(btnSlot);

      typeText(msg, "There is a secret...", 46, () => {
        btnSlot.appendChild(makeBtn("next...", () => go(2)));
      });
      return;
    }

    // Màn 2: Nền hồng, "You have a GIFT !", hộp quà pixel đỏ-xanh
    if (num === 2) {
      renderGiftFlow({
        headingText: "You have a\nGIFT !",
        showHamster: true,
        closedSprite: PixelSprites.GIFT_1_CLOSED,
        openSprite: PixelSprites.GIFT_1_OPEN,
        nextScreen: 3
      });
      return;
    }

    // Màn 3: Cinnamoroll pixel + bánh kem + 4 bóng bay 2 bên + "happy 21st birthday, [TÊN]!"
    if (num === 3) {
      const msg = document.createElement("p");
      msg.className = "px-heading";
      bodyEl.appendChild(msg);

      const cinna = PixelSprites.createCanvas(PixelSprites.CINNAMOROLL, 6);
      cinna.classList.add("px-bob");
      bodyEl.appendChild(cinna);

      const bottomRow = document.createElement("div");
      bottomRow.className = "px-balloon-row";

      const leftBalloons = document.createElement("div");
      leftBalloons.style.display = "flex";
      leftBalloons.style.gap = "6px";
      leftBalloons.appendChild(PixelSprites.createBalloon("#ef233c", 4));
      leftBalloons.appendChild(PixelSprites.createBalloon("#ffd166", 4));

      const cake = PixelSprites.createCanvas(PixelSprites.CAKE, 4);
      cake.classList.add("px-bob");

      const rightBalloons = document.createElement("div");
      rightBalloons.style.display = "flex";
      rightBalloons.style.gap = "6px";
      rightBalloons.appendChild(PixelSprites.createBalloon("#ff922b", 4));
      rightBalloons.appendChild(PixelSprites.createBalloon("#7209b7", 4));

      bottomRow.appendChild(leftBalloons);
      bottomRow.appendChild(cake);
      bottomRow.appendChild(rightBalloons);
      bodyEl.appendChild(bottomRow);

      const btnSlot = document.createElement("div");
      bodyEl.appendChild(btnSlot);

      typeText(msg, `happy ${age}\nbirthday, ${name}!`, 40, () => {
        btnSlot.appendChild(makeBtn("next...", () => go(4)));
      });
      return;
    }

    // Màn 4: Snoopy pixel cầm hoa hướng dương
    if (num === 4) {
      const msg = document.createElement("p");
      msg.className = "px-heading";
      bodyEl.appendChild(msg);

      const center = document.createElement("div");
      center.className = "px-stage-center";

      const snoopySlot = document.createElement("div");
      snoopySlot.className = "px-snoopy-walk";
      snoopySlot.appendChild(PixelSprites.createCanvas(PixelSprites.SNOOPY_WHITE, 7));
      center.appendChild(snoopySlot);
      bodyEl.appendChild(center);

      // Chuyển sắc xanh ngại ngùng giống video khi Snoopy bước tới
      setTimeout(() => {
        if (currentScreen !== 4) return;
        snoopySlot.innerHTML = "";
        snoopySlot.appendChild(PixelSprites.createCanvas(PixelSprites.SNOOPY_BLUSH, 7));
      }, 950);

      const btnSlot = document.createElement("div");
      bodyEl.appendChild(btnSlot);

      typeText(
        msg,
        "huh? what's this?\nlooks like snoopy\nhas a message!",
        38,
        () => {
          btnSlot.appendChild(makeBtn("next...", () => go(5)));
        }
      );
      return;
    }

    // Màn 5: Hộp quà lần 2 (màu khác một chút: tím - hồng đỏ)
    if (num === 5) {
      renderGiftFlow({
        headingText: "hmm... it seems like\nyou have a gift\nagain",
        showHamster: false,
        closedSprite: PixelSprites.GIFT_2_CLOSED,
        openSprite: PixelSprites.GIFT_2_OPEN,
        nextScreen: 6
      });
      return;
    }

    // Màn 6: Kuromi pixel + pháo giấy + "For the second time, happy 21st birthday, [TÊN]!"
    if (num === 6) {
      const msg = document.createElement("p");
      msg.className = "px-heading";
      bodyEl.appendChild(msg);

      const row = document.createElement("div");
      row.className = "px-confetti-wrap";

      const popL = PixelSprites.createCanvas(PixelSprites.POPPER_LEFT, 5);
      popL.classList.add("px-bob");

      const kuromi = PixelSprites.createCanvas(PixelSprites.KUROMI, 7);
      kuromi.classList.add("px-bob");

      const popR = PixelSprites.createCanvas(PixelSprites.POPPER_LEFT, 5);
      popR.style.transform = "scaleX(-1)";
      popR.classList.add("px-bob");

      row.appendChild(popL);
      row.appendChild(kuromi);
      row.appendChild(popR);
      bodyEl.appendChild(row);

      const btnSlot = document.createElement("div");
      bodyEl.appendChild(btnSlot);

      typeText(
        msg,
        `For the second time,\nhappy ${age} birthday,\n${name}!`,
        38,
        () => {
          btnSlot.appendChild(makeBtn("next...", () => go(7)));
        }
      );
      return;
    }

    // Màn 7: Ếch/Thỏ xanh mặc hoodie (trái) + Thỏ hồng (phải) + Lời chúc đầy đủ
    if (num === 7) {
      const pair = document.createElement("div");
      pair.className = "px-row-pair";

      const leftCol = document.createElement("div");
      leftCol.className = "px-char-col";
      leftCol.innerHTML = `<span class="px-subtext">From me...</span>`;
      const frog = PixelSprites.createCanvas(PixelSprites.FROG_HOODIE, 5);
      frog.classList.add("px-bob");
      leftCol.appendChild(frog);

      const rightCol = document.createElement("div");
      rightCol.className = "px-char-col";
      rightCol.innerHTML = `<span class="px-subtext">...to you,\n${name}</span>`;
      const bunny = PixelSprites.createCanvas(PixelSprites.BUNNY_HOODIE, 5);
      bunny.classList.add("px-bob");
      rightCol.appendChild(bunny);

      pair.appendChild(leftCol);
      pair.appendChild(rightCol);
      bodyEl.appendChild(pair);

      const letterBox = document.createElement("div");
      letterBox.className = "px-letter-box";
      bodyEl.appendChild(letterBox);

      const btnSlot = document.createElement("div");
      bodyEl.appendChild(btnSlot);

      const fullWish =
        `From me... to you, ${name}\n` +
        `So proud to know you and to be your friend. I hope you have a great year ahead, filled with love, laughter, and all the things that make you happy. You deserve it all!\n` +
        `Keep shining bright, ${name} ❤️`;

      typeText(letterBox, fullWish, 24, () => {
        btnSlot.appendChild(
          makeBtn("next...", () => {
            switchPart("part3");
            Part3.start();
          })
        );
      });
    }
  }

  backBtn.addEventListener("click", () => {
    if (currentScreen > 1) go(currentScreen - 1);
  });

  minBtn.addEventListener("click", () => {
    winEl.style.transform = "scale(0.96)";
    setTimeout(() => { winEl.style.transform = ""; }, 180);
  });

  closeBtn.addEventListener("click", () => {
    winEl.classList.add("px-shake");
    setTimeout(() => { winEl.classList.remove("px-shake"); }, 350);
  });

  return {
    start() {
      go(1);
    }
  };
})();

/* ==========================================================================
   PHẦN 3: MÃ HÓA TERMINAL -> ASCII ART BÓ HOA HỒNG CYAN CHI TIẾT
   ========================================================================== */
const Part3 = (() => {
  const terminalWrap = document.getElementById("p3Terminal");
  const gridEl = document.getElementById("p3Grid");
  const promptRow = document.getElementById("p3PromptRow");
  const finalMsgEl = document.getElementById("p3FinalMsg");
  const replayBtn = document.getElementById("p3ReplayBtn");

  // ASCII Art bó hoa hồng chi tiết (nhiều bông hoa, lá, thân, giấy gói & nơ) giống video
  const BOUQUET_ART = [
    "                       .:@@@@@@@@@@:.                       ",
    "                    .:@@▓██████████▓@@:.                    ",
    "       .:@@@@@:.    :@▓███▒▒▒▒▒▒▒▒███▓@:     .:@@@@@:.      ",
    "    .:@▓███████▓@:. :@▓██▒░░****░░▒██▓@:  .:@▓███████▓@:.   ",
    "   :@▓███▒▒▒▒▒███▓@::@▓█▒░*#@##@#*░▒█▓@: :@▓███▒▒▒▒▒███▓@:  ",
    "   :@▓██▒░***░▒██▓@: '@▓▓▒▒▒****▒▒▒▓▓@'  :@▓██▒░***░▒██▓@:  ",
    "    '@▓▓▒▒*#*▒▒▓▓@'    '::@@@@@@@@::'     '@▓▓▒▒*#*▒▒▓▓@'   ",
    "  .::@'@@@@@@@@@'::. .:@@▓████████▓@@:. .::'@@@@@@@@@'@::.  ",
    ".:@▓███████▓@:.  \\  :@▓███▒▒▒▒▒▒███▓@:  /  .:@▓███████▓@:.  ",
    ":@▓███▒▒▒███▓@:   \\ :@▓██▒░****░▒██▓@: /   :@▓███▒▒▒███▓@:  ",
    ":@▓██▒***▒██▓@:    \\ '@▓▓▒▒*#*▒▒▓▓@'  /    :@▓██▒***▒██▓@:  ",
    " '@▓▓▒▒▒▓▓@'   \\    \\  '::@@@@@@::'  /    /   '@▓▓▒▒▒▓▓@'   ",
    "   '::@@@::'    \\    \\      ||      /    /     '::@@@::'    ",
    "      \\   \\      \\   _\\___  ||  ___/_   /      /   /        ",
    "   <\\\\ \\   \\      \\ /▒▒▒▒▒\\ || /▒▒▒▒▒\\ /      /   / //>     ",
    "    \\`--\\   \\   _\\_|▒▒▒▒▒▒| || |▒▒▒▒▒▒|_/_   /   /--'/      ",
    "     \\   `\\  \\ /▓▓▓▓▓▓▓▓▓▓\\ || /▓▓▓▓▓▓▓▓▓▓\\ /  /'   /       ",
    "      \\    `\\ `\\▓▓▓▓▓▓▓▓▓▓▓\\||/▓▓▓▓▓▓▓▓▓▓▓/' /'    /        ",
    "       \\  ,  `\\ `\\▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓/' /'  ,  /         ",
    "        \\/|\\   `\\ `\\▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓/' /'   /|\\/          ",
    "         \\| \\    `\\ `\\▓▓▓▓▓▓▓▓▓▓▓▓▓▓/' /'    / |/           ",
    "          \\  \\     `\\ `\\▓▓▓▓▓▓▓▓▓▓/' /'     /  /            ",
    "           \\  \\      `\\  \\  ||  /  /'      /  /             ",
    "            \\  \\       `\\ \\ || / /'       /  /              ",
    "             \\  \\        `\\ || /'        /  /               ",
    "              \\  \\     .---\\||/---.     /  /                ",
    "               \\  \\   / ░░░░||░░░░ \\   /  /                 ",
    "                \\  \\ ( ░░( ▓██▓ )░░ ) /  /                  ",
    "                 \\  \\ `~~~/ || \\~~~' /  /                   ",
    "                  \\  \\   /  ||  \\   /  /                    ",
    "                   \\  \\ /   ||   \\ /  /                     ",
    "                    \\  V    ||    V  /                      ",
    "                     \\      ||      /                       ",
    "                      \\_____||_____/                        "
  ];

  const ROWS = BOUQUET_ART.length;
  const COLS = Math.max(...BOUQUET_ART.map((l) => l.length));
  const NORMALIZED_TARGET = BOUQUET_ART.map((l) => l.padEnd(COLS, " "));
  const GLYPHS = "@#$%&*!?/\\|~^+=_-:;.,0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz░▒▓█";

  let state = "idle"; // idle | streaming | ready | decrypting | done
  let animHandle = null;
  let currentChars = [];
  let lockTimes = [];

  function randomGlyph() {
    return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }

  function escapeHtml(ch) {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    return ch;
  }

  function renderBuffer(highlightPos = -1, useRoseColors = false) {
    let html = "";
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const ch = currentChars[idx] || " ";
        if (idx === highlightPos) {
          html += `<span class="glow-hot">${escapeHtml(ch)}</span>`;
        } else if (useRoseColors && ch !== " ") {
          const cls = r <= 12 ? "rose-flower" : "rose-stem";
          html += `<span class="${cls}">${escapeHtml(ch)}</span>`;
        } else if (ch !== " " && Math.random() < 0.018 && !useRoseColors) {
          html += `<span class="glow-hot">${escapeHtml(ch)}</span>`;
        } else {
          html += escapeHtml(ch);
        }
      }
      if (r < ROWS - 1) html += "\n";
    }
    gridEl.innerHTML = html;
  }

  function startStreaming() {
    cancelAnimationFrame(animHandle);
    state = "streaming";
    promptRow.classList.remove("hidden");
    finalMsgEl.classList.add("hidden");
    finalMsgEl.textContent = "";
    replayBtn.classList.add("hidden");

    const total = ROWS * COLS;
    currentChars = new Array(total).fill(" ");
    let cursor = 0;

    function stepStream() {
      if (state !== "streaming") return;

      const batch = 32;
      for (let k = 0; k < batch && cursor < total; k++) {
        currentChars[cursor] = Math.random() < 0.08 ? " " : randomGlyph();
        cursor++;
      }

      renderBuffer(cursor < total ? cursor - 1 : -1, false);

      if (cursor < total) {
        animHandle = requestAnimationFrame(stepStream);
      } else {
        state = "ready";
        terminalWrap.focus();
        shimmerLoop();
      }
    }

    animHandle = requestAnimationFrame(stepStream);
  }

  let lastShimmer = 0;
  function shimmerLoop(ts = 0) {
    if (state !== "ready") return;
    if (ts - lastShimmer > 90) {
      lastShimmer = ts;
      for (let i = 0; i < 28; i++) {
        const idx = Math.floor(Math.random() * currentChars.length);
        currentChars[idx] = Math.random() < 0.08 ? " " : randomGlyph();
      }
      renderBuffer(-1, false);
    }
    animHandle = requestAnimationFrame(shimmerLoop);
  }

  function startDecryption() {
    if (state !== "ready") return;
    cancelAnimationFrame(animHandle);
    state = "decrypting";
    promptRow.classList.add("hidden");

    const startTime = performance.now();
    const duration = 3100;
    const total = ROWS * COLS;

    // Khóa từ từ các ký tự từ trên xuống kết hợp nhiễu ngẫu nhiên như hiệu ứng giải mã
    lockTimes = new Array(total);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const wave = (r / ROWS) * 0.56;
        const jitter = Math.random() * 0.44;
        lockTimes[idx] = (wave + jitter) * duration;
      }
    }

    function stepDecrypt(now) {
      if (state !== "decrypting") return;
      const elapsed = now - startTime;
      let allLocked = true;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const idx = r * COLS + c;
          const targetCh = NORMALIZED_TARGET[r][c];
          if (elapsed >= lockTimes[idx]) {
            currentChars[idx] = targetCh;
          } else {
            allLocked = false;
            currentChars[idx] = Math.random() < 0.14 ? " " : randomGlyph();
          }
        }
      }

      renderBuffer(-1, true);

      if (!allLocked) {
        animHandle = requestAnimationFrame(stepDecrypt);
      } else {
        state = "done";
        showFinalBirthdayLine();
      }
    }

    animHandle = requestAnimationFrame(stepDecrypt);
  }

  function showFinalBirthdayLine() {
    const text = `Happy Birthday ${CONFIG.recipientName}`;
    finalMsgEl.classList.remove("hidden");
    finalMsgEl.textContent = "";

    let i = 0;
    function typeLine() {
      if (i < text.length) {
        finalMsgEl.textContent += text[i++];
        setTimeout(typeLine, 65);
      } else {
        replayBtn.classList.remove("hidden");
      }
    }
    typeLine();
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (state === "streaming" || state === "ready")) {
      e.preventDefault();
      state = "ready";
      startDecryption();
    }
  });

  terminalWrap.addEventListener("click", (e) => {
    if (e.target === replayBtn) return;
    if (state === "streaming" || state === "ready") {
      state = "ready";
      startDecryption();
    }
  });

  replayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    switchPart("part1");
    Part1.start();
  });

  return {
    start: startStreaming
  };
})();

window.addEventListener("DOMContentLoaded", () => {
  Part1.start();
});
