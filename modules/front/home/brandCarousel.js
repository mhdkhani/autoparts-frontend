export function brandCarousel() {
  const controller = new AbortController();
  const { signal } = controller;
  let frame = 0;
  const root = document.querySelector("#hero > #brands.cp-hero-brands"),
    track = root.querySelector(".brands");
  const originals = Array.from(track.children),
    reduced = matchMedia("(prefers-reduced-motion: reduce)"),
    fine = matchMedia("(hover: hover) and (pointer: fine)");
  // Duplicate only the visual brand labels to allow a seamless wrap.
  originals.forEach((item) => {
    const copy = item.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.tabIndex = -1;
    track.appendChild(copy);
  });
  track.style.scrollSnapType = "none";
  track.style.scrollBehavior = "auto";
  let position = 0,
    last = 0,
    holdUntil = 0,
    hover = false,
    drag = false,
    visible = true;
  const now = () => performance.now();
  const cycle = () =>
    track.children[originals.length].offsetLeft - originals[0].offsetLeft;
  const pause = (ms = 1800) => {
    holdUntil = now() + ms;
  };
  function wrap(x, w) {
    return ((x % w) + w) % w;
  }
  function step(dir) {
    const w = cycle();
    if (w <= 0) return;
    pause();
    const item = originals[0].getBoundingClientRect().width;
    let x = wrap(track.scrollLeft, w);
    if (dir < 0 && x < item - 0.5) x += w;
    track.scrollTo({
      left: x,
      behavior: "instant",
    });
    track.scrollTo({
      left: x + dir * item,
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }
  root
    .querySelector('[data-brand-dir="-1"]')
    .addEventListener("click", () => step(-1), {
      signal,
    });
  root
    .querySelector('[data-brand-dir="1"]')
    .addEventListener("click", () => step(1), {
      signal,
    });
  track.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
    },
    {
      signal,
    },
  );
  root.addEventListener(
    "pointerenter",
    () => {
      if (fine.matches) hover = true;
    },
    {
      signal,
    },
  );
  root.addEventListener(
    "pointerleave",
    () => {
      hover = false;
      pause(350);
    },
    {
      signal,
    },
  );
  track.addEventListener(
    "pointerdown",
    () => {
      drag = true;
      pause();
    },
    {
      passive: true,
      signal,
    },
  );
  window.addEventListener(
    "pointerup",
    () => {
      if (drag) {
        drag = false;
        pause();
      }
    },
    {
      passive: true,
      signal,
    },
  );
  window.addEventListener(
    "pointercancel",
    () => {
      if (drag) {
        drag = false;
        pause();
      }
    },
    {
      passive: true,
      signal,
    },
  );
  track.addEventListener(
    "touchstart",
    () => {
      drag = true;
      pause();
    },
    {
      passive: true,
      signal,
    },
  );
  track.addEventListener(
    "touchend",
    () => {
      drag = false;
      pause();
    },
    {
      passive: true,
      signal,
    },
  );
  track.addEventListener(
    "touchcancel",
    () => {
      drag = false;
      pause();
    },
    {
      passive: true,
      signal,
    },
  );
  track.addEventListener("wheel", () => pause(), {
    passive: true,
    signal,
  });
  track.addEventListener(
    "scroll",
    () => {
      if (drag || now() < holdUntil) position = track.scrollLeft;
    },
    {
      passive: true,
      signal,
    },
  );
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(root);
  function animate(t) {
    const dt = last ? Math.min(50, t - last) : 0;
    last = t;
    const w = cycle();
    const keyboard =
      root.contains(document.activeElement) &&
      document.activeElement.matches(":focus-visible");
    if (
      !w ||
      reduced.matches ||
      document.hidden ||
      !visible ||
      hover ||
      drag ||
      keyboard ||
      t < holdUntil
    ) {
      position = track.scrollLeft;
    } else {
      if (Math.abs(track.scrollLeft - position) > 2)
        position = track.scrollLeft;
      position = wrap(position + dt * 0.042, w);
      track.scrollTo({
        left: position,
        behavior: "instant",
      });
    }
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    [...track.children].slice(originals.length).forEach((el) => el.remove());
  };
}
