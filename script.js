/* ==========================================================================
   CẤU HÌNH CÁ NHÂN HÓA — BẠN CHỈ CẦN SỬA TRONG KHỐI CONFIG NÀY
   ========================================================================== */
const CONFIG = {
  // 👇 [CHỖ THAY TÊN] Điền tên bạn của bạn vào đây (VD: "Linh", "Minh Anh"...)
  // Nếu để trống "", web sẽ giữ nguyên tên mặc định trong video gốc.
  recipientName: "",

  // 👇 [CHỖ CHÈN ẢNH] Điền đường dẫn 2–3 ảnh của bạn mình vào đây
  // Ví dụ: "./images/anh1.jpg" hoặc link ảnh https://...
  // Nếu để trống "", web sẽ giữ nguyên ảnh trong video gốc.
  polaroids: [
    { src: "" }, // Ảnh Polaroid bên trái (màn Happy Birthday)
    { src: "" }, // Ảnh Polaroid bên phải (màn Happy Birthday)
    { src: "" }  // Ảnh trong cửa sổ xe hơi (tùy chọn)
  ],

  // 👇 [CHỖ CHÈN NHẠC RIÊNG] Nếu muốn dùng file nhạc .mp3 riêng thì điền đường dẫn vào đây.
  // Nếu để trống "", web sẽ phát đúng nhạc gốc của 3 video (bắt đầu phát khi mở quà Phần 1).
  musicUrl: ""
};

/* ==========================================================================
   TIỆN ÍCH NẠP VIDEO BLOB & TUA CHÍNH XÁC (KHÔNG BỊ SNAP VỀ 0:00)
   ========================================================================== */
const VideoLoader = (() => {
  const blobCache = new Map();

  async function ensureSeekable(videoEl, rawPath) {
    if (blobCache.has(rawPath)) {
      const cached = blobCache.get(rawPath);
      if (videoEl.src !== cached) {
        videoEl.src = cached;
        await waitMetadata(videoEl);
      }
      return;
    }

    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch(rawPath);
        if (res.ok) {
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          blobCache.set(rawPath, blobUrl);
          videoEl.src = blobUrl;
          await waitMetadata(videoEl);
          return;
        }
      } catch (_) {
        // Rơi về gán đường dẫn trực tiếp bên dưới
      }
    }

    if (!videoEl.getAttribute("src")) {
      videoEl.src = rawPath;
    }
    await waitMetadata(videoEl);
  }

  function waitMetadata(videoEl) {
    if (videoEl.readyState >= 1) return Promise.resolve();
    return new Promise((resolve) => {
      const onMeta = () => {
        videoEl.removeEventListener("loadedmetadata", onMeta);
        resolve();
      };
      videoEl.addEventListener("loadedmetadata", onMeta);
    });
  }

  async function seekTo(videoEl, seconds) {
    await waitMetadata(videoEl);
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        videoEl.removeEventListener("seeked", finish);
        resolve();
      };
      videoEl.addEventListener("seeked", finish);
      videoEl.currentTime = seconds;
      // Phòng trường hợp target trùng currentTime và sự kiện seeked không bắn
      setTimeout(finish, 180);
    });
  }

  return { ensureSeekable, seekTo };
})();

/* ==========================================================================
   QUẢN LÝ ÂM THANH (NHẠC CHỈ BẮT ĐẦU PHÁT KHI BẤM MỞ QUÀ TỪ PHẦN 1)
   ========================================================================== */
const AudioController = (() => {
  const toggleBtn = document.getElementById("musicToggle");
  const iconEl = toggleBtn.querySelector(".music-icon");
  const labelEl = toggleBtn.querySelector(".music-label");

  let musicUnlocked = false;
  let isMuted = false;
  let customAudio = null;

  function updateUI() {
    toggleBtn.classList.remove("hidden");
    iconEl.textContent = isMuted ? "🔇" : "🎵";
    labelEl.textContent = isMuted ? "Muted" : "Playing";
  }

  function applyToVideo(videoEl) {
    if (!videoEl) return;
    if (CONFIG.musicUrl) {
      videoEl.muted = true;
    } else {
      videoEl.muted = !musicUnlocked || isMuted;
    }
  }

  function unlockFromPart1(activeVideoEl) {
    if (!musicUnlocked) {
      musicUnlocked = true;
      if (CONFIG.musicUrl) {
        customAudio = new Audio(CONFIG.musicUrl);
        customAudio.loop = true;
        customAudio.volume = 0.72;
        customAudio.play().catch(() => {});
      }
    }
    applyToVideo(activeVideoEl);
    updateUI();
  }

  function toggleMute(getActiveVideo) {
    if (!musicUnlocked) return;
    isMuted = !isMuted;
    if (customAudio) customAudio.muted = isMuted;
    applyToVideo(getActiveVideo());
    updateUI();
  }

  return { unlockFromPart1, applyToVideo, toggleMute };
})();

let activePartId = "part1";

function getActiveVideo() {
  if (activePartId === "part1") return document.getElementById("p1Video");
  if (activePartId === "part2") return document.getElementById("p2Video");
  return document.getElementById("p3Video");
}

document.getElementById("musicToggle").addEventListener("click", (e) => {
  e.stopPropagation();
  AudioController.toggleMute(getActiveVideo);
});

function switchPart(partId) {
  activePartId = partId;
  document.querySelectorAll(".part").forEach((el) => {
    el.classList.toggle("active", el.id === partId);
  });
}

/* ==========================================================================
   PHẦN 1: VIDEO COUNTDOWN HỒNG (0.0s -> 16.2s, BỎ OUTRO TIKTOK)
   ========================================================================== */
const Part1 = (() => {
  const part1El = document.getElementById("part1");
  const video = document.getElementById("p1Video");
  const wmMask = document.getElementById("p1WatermarkMask");
  const photoLeft = document.getElementById("p1PhotoLeft");
  const photoRight = document.getElementById("p1PhotoRight");
  const imgLeft = document.getElementById("p1ImgLeft");
  const imgRight = document.getElementById("p1ImgRight");
  const carSlot = document.getElementById("p1CarSlot");
  const imgCar = document.getElementById("p1ImgCar");
  const giftTapZone = document.getElementById("p1GiftTapZone");
  const namePatch = document.getElementById("p1NamePatch");
  const nameText = document.getElementById("p1NameText");
  const skipBtn = document.getElementById("p1SkipIntro");

  const GIFT_PAUSE_AT = 12.25;
  const PART1_END_AT = 16.25; // Cắt trước đoạn outro TikTok (~16.6s)

  let waitingGiftTap = false;
  let giftOpened = false;
  let rafId = null;

  function setupCustomSlots() {
    const [p0, p1, p2] = CONFIG.polaroids;
    if (p0 && p0.src) imgLeft.src = p0.src;
    if (p1 && p1.src) imgRight.src = p1.src;
    if (p2 && p2.src) imgCar.src = p2.src;
    else if (p0 && p0.src) imgCar.src = p0.src;

    if (CONFIG.recipientName.trim()) {
      nameText.textContent = CONFIG.recipientName.trim();
    }
  }

  function updateOverlays(t) {
    const [p0, p1, p2] = CONFIG.polaroids;

    const showPolaroids = t >= 4.2 && t <= 6.65;
    photoLeft.classList.toggle("hidden", !(showPolaroids && p0 && p0.src));
    photoRight.classList.toggle("hidden", !(showPolaroids && p1 && p1.src));

    const hasCarImg = Boolean((p2 && p2.src) || (p0 && p0.src));
    carSlot.classList.toggle("hidden", !(t >= 10.75 && t <= 11.65 && hasCarImg));

    part1El.classList.toggle("sky-bg", t >= 8.8 && t < 11.7);
    part1El.classList.toggle("yellow-bg", t >= 11.7);
    wmMask.classList.toggle("right-side", t >= 11.7);

    const hasName = Boolean(CONFIG.recipientName.trim());
    namePatch.classList.toggle("hidden", !(t >= 13.8 && hasName));
  }

  function tick() {
    if (activePartId !== "part1") return;
    const t = video.currentTime;
    updateOverlays(t);

    if (!giftOpened && !waitingGiftTap && t >= GIFT_PAUSE_AT) {
      waitingGiftTap = true;
      video.pause();
      giftTapZone.classList.remove("hidden");
      skipBtn.classList.add("hidden");
    }

    if (giftOpened && t >= PART1_END_AT) {
      video.pause();
      cancelAnimationFrame(rafId);
      switchPart("part2");
      Part2.start();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  async function openGift() {
    if (giftOpened) return;
    giftOpened = true;
    waitingGiftTap = false;
    giftTapZone.classList.add("hidden");
    skipBtn.classList.add("hidden");

    AudioController.unlockFromPart1(video);

    if (video.currentTime < GIFT_PAUSE_AT - 0.1) {
      await VideoLoader.seekTo(video, GIFT_PAUSE_AT);
    }
    video.play().catch(() => {});
  }

  async function jumpToGiftBox() {
    if (giftOpened) return;
    waitingGiftTap = true;
    video.pause();
    await VideoLoader.ensureSeekable(video, "./videos/part1.mp4");
    await VideoLoader.seekTo(video, GIFT_PAUSE_AT);
    updateOverlays(GIFT_PAUSE_AT);
    giftTapZone.classList.remove("hidden");
    skipBtn.classList.add("hidden");
  }

  giftTapZone.addEventListener("click", openGift);
  skipBtn.addEventListener("click", jumpToGiftBox);

  return {
    async start() {
      cancelAnimationFrame(rafId);
      waitingGiftTap = false;
      giftOpened = false;
      giftTapZone.classList.add("hidden");
      skipBtn.classList.remove("hidden");
      part1El.classList.remove("sky-bg", "yellow-bg");

      setupCustomSlots();
      AudioController.applyToVideo(video);

      // Nạp sẵn video Phần 1, 2, 3 dạng Blob ở nền để mọi thao tác tua đều tức thì
      await VideoLoader.ensureSeekable(video, "./videos/part1.mp4");
      VideoLoader.ensureSeekable(document.getElementById("p2Video"), "./videos/part2.mp4");
      VideoLoader.ensureSeekable(document.getElementById("p3Video"), "./videos/part3.mp4");

      await VideoLoader.seekTo(video, 0);
      video.play().catch(() => {});
      rafId = requestAnimationFrame(tick);
    }
  };
})();

/* ==========================================================================
   PHẦN 2: VIDEO PIXEL ART (CROP SẠCH + TƯƠNG TÁC QUA 7 MÀN HÌNH)
   ========================================================================== */
const Part2 = (() => {
  const windowFrame = document.getElementById("p2WindowFrame");
  const video = document.getElementById("p2Video");
  const fallbackBtn = document.getElementById("p2NextFallback");
  const stepHint = document.getElementById("p2StepHint");

  const patch3 = document.getElementById("p2NamePatch3");
  const patch6 = document.getElementById("p2NamePatch6");
  const patch7Top = document.getElementById("p2NamePatch7Top");
  const patch7Msg1 = document.getElementById("p2NamePatch7Msg1");
  const patch7Msg2 = document.getElementById("p2NamePatch7Msg2");

  // Các điểm dừng tương tác nối tiếp liên tục (không tua lùi gây khựng)
  const STEPS = [
    { screen: 1, start: 1.05, pauseAt: 4.35, label: "next...", hint: "Screen 1 / 7" },
    { screen: 2, start: 4.75, pauseAt: 5.95, label: "open gift ?", hint: "Screen 2 / 7" },
    { screen: 2, start: 6.15, pauseAt: 9.15, label: "check it out !", hint: "Screen 2 / 7" },
    { screen: 3, start: 9.55, pauseAt: 13.85, label: "next...", hint: "Screen 3 / 7" },
    { screen: 4, start: 14.35, pauseAt: 21.15, label: "next...", hint: "Screen 4 / 7" },
    { screen: 5, start: 21.65, pauseAt: 24.85, label: "open gift ?", hint: "Screen 5 / 7" },
    { screen: 5, start: 25.05, pauseAt: 27.55, label: "check it out !", hint: "Screen 5 / 7" },
    { screen: 6, start: 27.95, pauseAt: 34.05, label: "next...", hint: "Screen 6 / 7" },
    { screen: 7, start: 34.45, pauseAt: 55.6, label: "next...", hint: "Screen 7 / 7" }
  ];

  let stepIdx = 0;
  let waitingClick = false;
  let rafId = null;

  function setupNamePatches() {
    const customName = CONFIG.recipientName.trim();
    if (!customName) return;
    patch3.textContent = `${customName}!`;
    patch6.textContent = `${customName}!`;
    patch7Top.textContent = customName;
    patch7Msg1.textContent = `${customName}`;
    patch7Msg2.textContent = `${customName}`;
  }

  function updateNameOverlays(t) {
    const hasName = Boolean(CONFIG.recipientName.trim());
    patch3.classList.toggle("hidden", !(hasName && t >= 12.2 && t <= 14.15));
    patch6.classList.toggle("hidden", !(hasName && t >= 32.0 && t <= 34.3));
    patch7Top.classList.toggle("hidden", !(hasName && t >= 38.6 && t <= 56.0));
    patch7Msg1.classList.toggle("hidden", !(hasName && t >= 40.3 && t <= 56.0));
    patch7Msg2.classList.toggle("hidden", !(hasName && t >= 51.4 && t <= 56.0));
  }

  function showControls(step) {
    windowFrame.classList.add("waiting");
    fallbackBtn.textContent = `${step.label} ›`;
    fallbackBtn.classList.remove("hidden");
  }

  function hideControls() {
    windowFrame.classList.remove("waiting");
    fallbackBtn.classList.add("hidden");
  }

  function tick() {
    if (activePartId !== "part2") return;
    const t = video.currentTime;
    updateNameOverlays(t);

    const step = STEPS[stepIdx];
    if (!waitingClick && step && t >= step.pauseAt) {
      waitingClick = true;
      video.pause();
      showControls(step);
    }

    rafId = requestAnimationFrame(tick);
  }

  async function advanceStep() {
    if (!waitingClick) return;
    waitingClick = false;
    hideControls();

    stepIdx++;
    if (stepIdx >= STEPS.length) {
      video.pause();
      cancelAnimationFrame(rafId);
      switchPart("part3");
      Part3.start();
      return;
    }

    const next = STEPS[stepIdx];
    stepHint.textContent = next.hint;
    await VideoLoader.seekTo(video, next.start);
    video.play().catch(() => {});
  }

  windowFrame.addEventListener("click", () => {
    if (waitingClick) advanceStep();
  });
  fallbackBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    advanceStep();
  });

  return {
    async start() {
      cancelAnimationFrame(rafId);
      stepIdx = 0;
      waitingClick = false;
      hideControls();
      setupNamePatches();
      AudioController.applyToVideo(video);

      await VideoLoader.ensureSeekable(video, "./videos/part2.mp4");
      stepHint.textContent = STEPS[0].hint;
      await VideoLoader.seekTo(video, STEPS[0].start);
      video.play().catch(() => {});
      rafId = requestAnimationFrame(tick);
    }
  };
})();

/* ==========================================================================
   PHẦN 3: VIDEO MÃ HÓA TERMINAL -> BÓ HOA HỒNG ASCII CYAN (BỎ OUTRO TIKTOK)
   ========================================================================== */
const Part3 = (() => {
  const stage = document.getElementById("p3Stage");
  const video = document.getElementById("p3Video");
  const enterPrompt = document.getElementById("p3EnterPrompt");
  const birthdayLine = document.getElementById("p3BirthdayLine");
  const replayBtn = document.getElementById("p3ReplayBtn");

  const START_AT = 1.15;
  const WAIT_ENTER_AT = 20.6;
  const RESUME_DECRYPT_AT = 21.15;
  const END_AT = 47.0; // Cắt trước đoạn outro TikTok (~47.8s)

  let phase = "idle"; // streaming | waiting | decrypting | done
  let rafId = null;

  function showFinalText() {
    const name = CONFIG.recipientName.trim();
    if (name) {
      birthdayLine.textContent = `Happy Birthday ${name}`;
      birthdayLine.classList.remove("hidden");
    }
    replayBtn.classList.remove("hidden");
  }

  function tick() {
    if (activePartId !== "part3") return;
    const t = video.currentTime;

    if (phase === "streaming" && t >= WAIT_ENTER_AT) {
      phase = "waiting";
      video.pause();
      enterPrompt.classList.remove("hidden");
      stage.focus();
    }

    if (phase === "decrypting" && t >= END_AT) {
      phase = "done";
      video.pause();
      cancelAnimationFrame(rafId);
      showFinalText();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  async function triggerDecrypt() {
    if (phase !== "streaming" && phase !== "waiting") return;
    phase = "decrypting";
    enterPrompt.classList.add("hidden");
    await VideoLoader.seekTo(video, RESUME_DECRYPT_AT);
    video.play().catch(() => {});
  }

  window.addEventListener("keydown", (e) => {
    if (activePartId === "part3" && e.key === "Enter") {
      e.preventDefault();
      triggerDecrypt();
    }
  });

  stage.addEventListener("click", (e) => {
    if (e.target === replayBtn) return;
    if (activePartId === "part3") {
      triggerDecrypt();
    }
  });

  replayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    switchPart("part1");
    Part1.start();
  });

  return {
    async start() {
      cancelAnimationFrame(rafId);
      phase = "streaming";
      enterPrompt.classList.add("hidden");
      birthdayLine.classList.add("hidden");
      replayBtn.classList.add("hidden");

      AudioController.applyToVideo(video);
      await VideoLoader.ensureSeekable(video, "./videos/part3.mp4");
      await VideoLoader.seekTo(video, START_AT);
      video.play().catch(() => {});
      stage.focus();
      rafId = requestAnimationFrame(tick);
    }
  };
})();

/* ==========================================================================
   KHỞI CHẠY TỪ PHẦN 1
   ========================================================================== */
window.addEventListener("DOMContentLoaded", () => {
  Part1.start();
});
