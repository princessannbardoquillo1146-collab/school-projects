// Reader page — Storybook experience with Audio Narration
// Cover page, page-flip animation, drop caps, fullscreen, bookmark ribbon,
// TTS player with word highlighting, auto-advance, speed control
(function () {
  var STORAGE_KEY = "eaklatan-reader";

  var params = new URLSearchParams(window.location.search);
  var bookId = params.get("book");

  var prefs = loadPrefs();
  var selected = BOOKS.find(function (b) { return b.id === bookId; }) || BOOKS[0];
  var page = prefs.lastBook === selected.id ? prefs.lastPage : 0;
  var size = prefs.fontSize || "md";
  var dark = prefs.darkMode || false;
  var isFlipping = false;

  // ---- TTS State ----
  var tts = {
    synth: window.speechSynthesis || null,
    supported: "speechSynthesis" in window,
    state: "idle", // idle | playing | paused
    voice: null,
    rate: 0.7,
    chunks: [],
    chunkIndex: 0,
    run: 0,
    autoAdvance: false,
    onPageDone: null,
    bookDone: false
  };

  // DOM refs
  var pickerEl, darkToggle, fullscreenToggle;
  var coverPage, coverEmoji, coverTitle, coverAuthor, coverTagline, coverStartBtn;
  var readingArea, pageText, pageNumber, pageContent, bookPage;
  var prevBtn, nextBtn, pageIndicator, progressFill;
  var bookmarkRibbon, bookmarkPage;
  var theEndPage, theEndEmoji, theEndTitle, readAgainBtn;
  var toolbar, audioBar;
  var audioPlayBtn, audioPlayIcon, audioPlayLabel, audioStopBtn, audioStopIcon;
  var audioStatus, audioSpeedBtns;

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lastBook: selected.id,
          lastPage: page,
          fontSize: size,
          darkMode: dark,
        })
      );
    } catch (e) {}
  }

  // =========================================================
  //  TTS PLAYER
  // =========================================================

  function loadVoices() {
    return new Promise(function (resolve) {
      if (!tts.synth) { resolve([]); return; }
      var voices = tts.synth.getVoices();
      if (voices.length > 0) { resolve(voices); return; }
      var timer = setTimeout(function () { resolve(tts.synth.getVoices()); }, 2000);
      tts.synth.addEventListener("voiceschanged", function () {
        clearTimeout(timer);
        resolve(tts.synth.getVoices());
      }, { once: true });
    });
  }

  function pickVoice(voices) {
    // Prefer local English voice, then any English, then default
    return (
      voices.find(function (v) { return v.lang.indexOf("en") === 0 && v.localService; }) ||
      voices.find(function (v) { return v.lang.indexOf("en") === 0; }) ||
      voices.find(function (v) { return v.localService; }) ||
      voices[0] || null
    );
  }

  function chunkText(text, maxLen) {
    maxLen = maxLen || 180;
    // Split at sentence boundaries (. ! ?) keeping chunks under maxLen
    var re = new RegExp("[\\s\\S]{1," + maxLen + "[.!?](?=\\s|$)|[\\s\\S]{1," + maxLen + "}", "g");
    return text.match(re) || [text];
  }

  function speakChunks() {
    if (tts.chunkIndex >= tts.chunks.length) {
      // Current page done
      tts.state = "idle";
      updateAudioUI();
      if (tts.onPageDone) tts.onPageDone();
      return;
    }

    var run = tts.run;
    var text = tts.chunks[tts.chunkIndex];
    var u = new SpeechSynthesisUtterance(text);
    u.rate = tts.rate;
    u.voice = tts.voice;
    u.lang = "en-US";

    // Word boundary — highlight current word
    u.onboundary = function (e) {
      if (tts.run !== run) return;
      if (e.name === "word") {
        highlightWord(e.charIndex, e.charLength);
      }
    };

    u.onend = function () {
      if (tts.run !== run) return;
      tts.chunkIndex++;
      speakChunks();
    };

    u.onerror = function (e) {
      if (tts.run !== run) return;
      if (e.error !== "canceled") {
        tts.chunkIndex++;
        speakChunks();
      }
    };

    tts.synth.speak(u);
  }

  function startSpeaking() {
    if (!tts.supported || !tts.synth) return;
    stopSpeaking();

    var rawText = selected.pages[page];
    tts.chunks = chunkText(rawText);
    tts.chunkIndex = 0;
    tts.state = "playing";
    tts.run++;
    updateAudioUI();
    speakChunks();
  }

  function pauseSpeaking() {
    if (!tts.synth || tts.state !== "playing") return;
    tts.synth.pause();
    tts.state = "paused";
    updateAudioUI();
  }

  function resumeSpeaking() {
    if (!tts.synth || tts.state !== "paused") return;
    tts.synth.resume();
    tts.state = "playing";
    updateAudioUI();
  }

  function stopSpeaking() {
    tts.run++;
    if (tts.synth) tts.synth.cancel();
    tts.state = "idle";
    tts.chunks = [];
    tts.chunkIndex = 0;
    tts.bookDone = false;
    clearHighlight();
    updateAudioUI();
  }

  // Word highlighting
  function highlightWord(charIndex, charLength) {
    var text = selected.pages[page];
    var before = text.slice(0, charIndex);
    var word = text.slice(charIndex, charIndex + charLength);
    var after = text.slice(charIndex + charLength);

    // Build HTML preserving drop cap on first page
    var html;
    if (page === 0 && before.length > 0) {
      var firstChar = before.charAt(0);
      var rest = before.slice(1);
      html =
        '<span class="drop-cap">' + esc(firstChar) + "</span>" +
        esc(rest) +
        '<mark class="speech-word">' + esc(word) + "</mark>" +
        esc(after);
    } else if (page === 0) {
      html =
        '<span class="drop-cap">' + esc(word.charAt(0)) + "</span>" +
        '<mark class="speech-word">' + esc(word.slice(1)) + "</mark>" +
        esc(after);
    } else {
      html =
        esc(before) +
        '<mark class="speech-word">' + esc(word) + "</mark>" +
        esc(after);
    }

    var p = document.createElement("p");
    p.innerHTML = html;
    pageText.innerHTML = "";
    pageText.appendChild(p);
  }

  function clearHighlight() {
    if (pageText) renderStory();
  }

  function esc(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  // Read-to-me: auto-advance pages
  function readCurrentPage() {
    startSpeaking();
    // When this page finishes, advance
    tts.onPageDone = function () {
      tts.onPageDone = null;
      if (!tts.autoAdvance) return;
      var total = selected.pages.length;
      if (page < total - 1) {
        flipPage("left", function () {
          page++;
          renderStory();
          savePrefs();
          // Continue reading next page after flip animation
          setTimeout(function () {
            if (tts.autoAdvance) readCurrentPage();
          }, 400);
        });
      } else {
        // Book finished
        tts.autoAdvance = false;
        tts.state = "idle";
        updateAudioUI();
        showTheEnd();
      }
    };
  }

  function toggleReadToMe() {
    if (tts.state === "playing" || tts.state === "paused") {
      stopSpeaking();
      tts.autoAdvance = false;
      updateAudioUI();
      return;
    }
    tts.autoAdvance = true;
    readCurrentPage();
  }

  // =========================================================
  //  AUDIO UI
  // =========================================================

  function updateAudioUI() {
    if (!audioPlayBtn) return;

    var isPlaying = tts.state === "playing";
    var isPaused = tts.state === "paused";
    var isActive = isPlaying || isPaused;

    // Play/Pause button state
    if (isPlaying) {
      audioPlayIcon.innerHTML = ICONS.pause;
      audioPlayLabel.textContent = "Pause";
      audioPlayBtn.classList.add("active");
    } else if (isPaused) {
      audioPlayIcon.innerHTML = ICONS.play;
      audioPlayLabel.textContent = "Resume";
      audioPlayBtn.classList.add("active");
    } else {
      audioPlayIcon.innerHTML = ICONS.volume;
      audioPlayLabel.textContent = "Read to Me";
      audioPlayBtn.classList.remove("active");
    }

    // Stop button visibility
    audioStopBtn.hidden = !isActive;

    // Status text
    if (isPlaying) {
      audioStatus.textContent = "Reading aloud...";
    } else if (isPaused) {
      audioStatus.textContent = "Paused";
    } else {
      audioStatus.textContent = "";
    }

    // Speaking class on book page
    if (bookPage) {
      bookPage.classList.toggle("speaking", isPlaying);
    }

    // Speed buttons
    audioSpeedBtns.forEach(function (btn) {
      btn.classList.toggle("active", parseFloat(btn.dataset.speed) === tts.rate);
    });
  }

  // =========================================================
  //  COVER PAGE
  // =========================================================

  function renderCover() {
    coverEmoji.textContent = selected.emoji;
    coverTitle.textContent = selected.title;
    coverAuthor.textContent = selected.source;
    coverTagline.textContent = selected.description;
  }

  function showCover() {
    stopSpeaking();
    tts.autoAdvance = false;
    coverPage.hidden = false;
    readingArea.hidden = true;
    theEndPage.hidden = true;
    audioBar.hidden = true;
  }

  function startReading() {
    stopSpeaking();
    tts.autoAdvance = false;
    coverPage.hidden = true;
    readingArea.hidden = false;
    theEndPage.hidden = true;
    audioBar.hidden = false;
    renderStory();
  }

  // =========================================================
  //  STORY RENDERING
  // =========================================================

  function renderStory() {
    var total = selected.pages.length;
    var progress = ((page + 1) / total) * 100;

    pageText.className = "page-text size-" + size;
    pageText.innerHTML = "<p>" + selected.pages[page] + "</p>";

    // Drop cap: style first letter of first paragraph
    var firstP = pageText.querySelector("p");
    if (firstP && page === 0) {
      var text = firstP.textContent;
      firstP.innerHTML =
        '<span class="drop-cap">' + text.charAt(0) + "</span>" +
        text.slice(1);
    }

    // Page number — decorative roman-ish style
    var romanNumerals = [
      "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
      "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"
    ];
    var pageNum = page < romanNumerals.length ? romanNumerals[page] : String(page + 1);
    pageNumber.textContent = pageNum;
    pageIndicator.textContent = "Page " + (page + 1) + " of " + total;

    // Progress bar
    progressFill.style.width = progress + "%";

    // Bookmark ribbon
    bookmarkPage.textContent = pageNum;
    if (page > 0) {
      bookmarkRibbon.classList.add("visible");
    } else {
      bookmarkRibbon.classList.remove("visible");
    }

    // Nav buttons
    prevBtn.disabled = page === 0;

    if (page >= total - 1) {
      nextBtn.querySelector("span").textContent = "Finish";
    } else {
      nextBtn.querySelector("span").textContent = "Next";
    }
  }

  // =========================================================
  //  PAGE FLIP
  // =========================================================

  function flipPage(direction, callback) {
    if (isFlipping) return;
    isFlipping = true;

    bookPage.classList.add("flipping-" + direction);

    setTimeout(function () {
      callback();
      bookPage.classList.remove("flipping-" + direction);
      bookPage.classList.add("flipping-" + direction + "-enter");

      setTimeout(function () {
        bookPage.classList.remove("flipping-" + direction + "-enter");
        isFlipping = false;
      }, 350);
    }, 300);
  }

  function goNext() {
    var total = selected.pages.length;
    if (page < total - 1) {
      // Stop audio when manually flipping
      if (tts.state !== "idle") {
        stopSpeaking();
        tts.autoAdvance = false;
      }
      flipPage("left", function () {
        page++;
        renderStory();
        savePrefs();
      });
    } else if (page === total - 1) {
      if (tts.state !== "idle") stopSpeaking();
      showTheEnd();
    }
  }

  function goPrev() {
    if (page > 0) {
      if (tts.state !== "idle") {
        stopSpeaking();
        tts.autoAdvance = false;
      }
      flipPage("right", function () {
        page--;
        renderStory();
        savePrefs();
      });
    }
  }

  // =========================================================
  //  THE END PAGE
  // =========================================================

  function showTheEnd() {
    readingArea.hidden = true;
    theEndPage.hidden = false;
    audioBar.hidden = true;
    theEndEmoji.textContent = selected.emoji;
    theEndTitle.textContent = selected.title;
  }

  function restartBook() {
    page = 0;
    stopSpeaking();
    tts.autoAdvance = false;
    theEndPage.hidden = true;
    readingArea.hidden = false;
    audioBar.hidden = false;
    renderStory();
    savePrefs();
    bookPage.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // =========================================================
  //  PICKER
  // =========================================================

  function renderPicker() {
    pickerEl.innerHTML = BOOKS.map(function (b) {
      return (
        '<a href="reader.html?book=' + b.id +
        '" class="pill' + (b.id === selected.id ? " active" : "") +
        '" data-id="' + b.id + '">' +
        b.emoji + " " + b.title + "</a>"
      );
    }).join("");
    pickerEl.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        stopSpeaking();
        tts.autoAdvance = false;
        selected = BOOKS.find(function (b) { return b.id === a.dataset.id; });
        page = 0;
        history.replaceState(null, "", "reader.html?book=" + selected.id);
        renderPicker();
        renderCover();
        showCover();
        savePrefs();
      });
    });
  }

  // =========================================================
  //  CONTROLS
  // =========================================================

  function renderControls() {
    document.querySelectorAll(".font-controls .toggle-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.size === size);
    });
    darkToggle.innerHTML = dark ? ICONS.sun + " Dark" : ICONS.moon + " Light";
  }

  // =========================================================
  //  FULLSCREEN
  // =========================================================

  function toggleFullscreen() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      var el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  }

  function updateFullscreenBtn() {
    var isFull = !!(document.fullscreenElement || document.webkitFullscreenElement);
    fullscreenToggle.innerHTML = isFull
      ? '<svg class="icon" viewBox="0 0 24 24"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg> Exit'
      : '<svg class="icon" viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg> Full';
  }

  // =========================================================
  //  INIT
  // =========================================================

  function init() {
    pickerEl = document.getElementById("book-picker");
    darkToggle = document.getElementById("dark-toggle");
    fullscreenToggle = document.getElementById("fullscreen-toggle");
    toolbar = document.getElementById("reader-toolbar");
    audioBar = document.getElementById("audio-bar");
    audioPlayBtn = document.getElementById("audio-play");
    audioPlayIcon = document.getElementById("audio-play-icon");
    audioPlayLabel = document.getElementById("audio-play-label");
    audioStopBtn = document.getElementById("audio-stop");
    audioStopIcon = document.getElementById("audio-stop-icon");
    audioStatus = document.getElementById("audio-status");
    audioSpeedBtns = document.querySelectorAll(".audio-speed");

    coverPage = document.getElementById("book-cover-page");
    coverEmoji = document.getElementById("cover-emoji");
    coverTitle = document.getElementById("cover-title");
    coverAuthor = document.getElementById("cover-author");
    coverTagline = document.getElementById("cover-tagline");
    coverStartBtn = document.getElementById("cover-start-btn");

    readingArea = document.getElementById("reading-area");
    pageText = document.getElementById("page-text");
    pageNumber = document.getElementById("page-number");
    pageContent = document.getElementById("page-content");
    bookPage = document.getElementById("book-page");
    prevBtn = document.getElementById("prev-btn");
    nextBtn = document.getElementById("next-btn");
    pageIndicator = document.getElementById("page-indicator");
    progressFill = document.getElementById("progress-fill");
    bookmarkRibbon = document.getElementById("bookmark-ribbon");
    bookmarkPage = document.getElementById("bookmark-page");

    theEndPage = document.getElementById("the-end-page");
    theEndEmoji = document.getElementById("the-end-emoji");
    theEndTitle = document.getElementById("the-end-title");
    readAgainBtn = document.getElementById("read-again-btn");

    if (!pickerEl) return;

    // ---- Load voices ----
    loadVoices().then(function (voices) {
      tts.voice = pickVoice(voices);
    });

    // ---- Font controls ----
    document.querySelectorAll(".font-controls .toggle-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        size = btn.dataset.size;
        renderControls();
        renderStory();
        savePrefs();
      });
    });

    // ---- Dark mode ----
    if (dark) document.documentElement.classList.add("dark");
    darkToggle.addEventListener("click", function () {
      dark = !dark;
      document.documentElement.classList.toggle("dark", dark);
      renderControls();
      savePrefs();
    });

    // ---- Fullscreen ----
    fullscreenToggle.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", updateFullscreenBtn);
    document.addEventListener("webkitfullscreenchange", updateFullscreenBtn);
    updateFullscreenBtn();

    // ---- Cover start ----
    coverStartBtn.addEventListener("click", function () {
      startReading();
      bookPage.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // ---- Nav buttons ----
    prevBtn.addEventListener("click", goPrev);
    nextBtn.addEventListener("click", goNext);

    // ---- Read again ----
    readAgainBtn.addEventListener("click", function () {
      page = 0;
      restartBook();
    });

    // ---- Audio: Play / Read to Me ----
    audioPlayBtn.addEventListener("click", function () {
      if (tts.state === "playing") {
        pauseSpeaking();
      } else if (tts.state === "paused") {
        resumeSpeaking();
      } else {
        toggleReadToMe();
      }
    });

    // ---- Audio: Stop ----
    audioStopBtn.addEventListener("click", function () {
      stopSpeaking();
      tts.autoAdvance = false;
      updateAudioUI();
    });

    // ---- Audio: Speed ----
    audioSpeedBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        tts.rate = parseFloat(btn.dataset.speed);
        // If currently speaking, restart current page with new rate
        if (tts.state === "playing") {
          var wasAutoAdvance = tts.autoAdvance;
          stopSpeaking();
          tts.autoAdvance = wasAutoAdvance;
          readCurrentPage();
        }
        updateAudioUI();
      });
    });

    // ---- Keyboard ----
    document.addEventListener("keydown", function (e) {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight" || e.key === "Right") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "Left") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Escape") {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          toggleFullscreen();
        }
      } else if (e.key === " " || e.code === "Space") {
        // Space bar toggles play/pause (only when not in input)
        if (e.target.tagName !== "INPUT" && e.target.tagName !== "BUTTON") {
          e.preventDefault();
          if (tts.state === "playing") pauseSpeaking();
          else if (tts.state === "paused") resumeSpeaking();
          else toggleReadToMe();
        }
      }
    });

    // ---- Touch swipe ----
    var touchStartX = 0;
    var touchStartY = 0;
    bookPage.addEventListener("touchstart", function (e) {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    bookPage.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].screenX - touchStartX;
      var dy = e.changedTouches[0].screenY - touchStartY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }, { passive: true });

    // ---- Setup ----
    renderPicker();
    renderControls();
    renderCover();
    showCover();

    // Set initial audio button icons
    audioPlayIcon.innerHTML = ICONS.volume;
    audioStopIcon.innerHTML = ICONS.stop;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
