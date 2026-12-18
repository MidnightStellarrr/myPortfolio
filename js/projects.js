// ---------- Custom video player ----------
document.querySelectorAll(".player").forEach((player) => {
  const $ = (s) => player.querySelector(s);
  const video = $("video");
  const bigBtn = $(".player__big");
  const playBtn = $('[data-act="play"]');
  const muteBtn = $('[data-act="mute"]');
  const fsBtn = $('[data-act="fullscreen"]');
  const seek = $(".player__seek");
  const vol = $(".player__vol");
  const time = $(".player__time");
  const speed = $(".player__speed");
  const speedBtn = $(".player__speed-btn");
  const speedLabel = $(".player__speed-label");

  video.controls = false;                  // hide native controls, ours take over

  const fmt = (s) => {
    s = isFinite(s) ? s : 0;
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  };
  const paint = (input) =>
    input.style.setProperty("--p", `${(input.value / input.max) * 100}%`);

  const toggle = () => (video.paused ? video.play().catch(() => {}) : video.pause());

  const updateTime = () => {
    time.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration)}`;
    if (video.duration) {
      seek.value = (video.currentTime / video.duration) * seek.max;
      paint(seek);
    }
  };

  // play / pause
  bigBtn.addEventListener("click", toggle);
  playBtn.addEventListener("click", toggle);
  video.addEventListener("click", toggle);

  video.addEventListener("play", () => {
    player.classList.add("is-playing");
    playBtn.setAttribute("aria-label", "Pause");
  });
  const stopped = () => {
    player.classList.remove("is-playing");
    playBtn.setAttribute("aria-label", "Play");
  };
  video.addEventListener("pause", stopped);
  video.addEventListener("ended", stopped);

  // progress
  video.addEventListener("timeupdate", updateTime);
  video.addEventListener("loadedmetadata", updateTime);
  seek.addEventListener("input", () => {
    if (video.duration) video.currentTime = (seek.value / seek.max) * video.duration;
    paint(seek);
  });

  // volume
  muteBtn.addEventListener("click", () => { video.muted = !video.muted; });
  vol.addEventListener("input", () => {
    video.volume = Number(vol.value);
    video.muted = video.volume === 0;
  });
  video.addEventListener("volumechange", () => {
    player.classList.toggle("is-muted", video.muted || video.volume === 0);
    vol.value = video.muted ? 0 : video.volume;
    paint(vol);
  });
  paint(vol);

  // playback speed
  speedBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = speed.classList.toggle("is-open");
    speedBtn.setAttribute("aria-expanded", String(open));
  });
  speed.querySelectorAll("[data-speed]").forEach((b) => {
    b.addEventListener("click", () => {
      video.playbackRate = Number(b.dataset.speed);
      speedLabel.textContent = `${b.dataset.speed}x`;
      speed.querySelectorAll("[data-speed]").forEach((x) => x.classList.toggle("is-active", x === b));
      speed.classList.remove("is-open");
      speedBtn.setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("click", () => speed.classList.remove("is-open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") speed.classList.remove("is-open"); });

  // fullscreen
  fsBtn.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (player.requestFullscreen) player.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();   // iPhone
  });

  // touch: first tap shows the controls while playing
  player.addEventListener("touchstart", () => {
    player.classList.add("is-touched");
    clearTimeout(player._t);
    player._t = setTimeout(() => player.classList.remove("is-touched"), 3000);
  }, { passive: true });
});