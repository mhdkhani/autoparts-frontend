export function sceneMotion() {
  const controller = new AbortController();
  const { signal } = controller;
  class CartoMotionController {
    constructor() {
      this.root = document.documentElement;
      this.header = document.querySelector("header");
      this.sections = Array.from(
        document.querySelectorAll("main > section, body > footer"),
      );
      this.media = matchMedia("(prefers-reduced-motion: reduce)");
      this.desktop = matchMedia(
        "(min-width: 901px) and (hover: hover) and (pointer: fine)",
      );
      this.scenes = this.sections.filter((s) => s.matches(".hero,.cinematic"));
      this.progress = document.querySelector(".progress");
      this.active = -1;
      this.lastY = scrollY;
      this.direction = 0;
      this.frame = 0;
      this.job = null;
      this.lastWheel = 0;
      this.wheelSum = 0;
      this.wheelDir = 0;
      this.gestureUntil = 0;
      this.touch = null;
      this.idle = 0;
      this.manual = false;
      this.animations = new Map();
      this.root.classList.add("cp-motion");
      this.setupReveal();
      this.bind();
      this.render();
    }
    get max() {
      return Math.max(0, this.root.scrollHeight - innerHeight);
    }
    get headerHeight() {
      return this.header.getBoundingClientRect().height;
    }
    get viewport() {
      return Math.max(1, innerHeight - this.headerHeight);
    }
    get y() {
      return scrollY;
    }
    clamp(n) {
      return Math.max(0, Math.min(this.max, n));
    }
    topOf(s) {
      return this.clamp(
        Math.round(s.getBoundingClientRect().top + this.y - this.headerHeight),
      );
    }
    bottomOf(s) {
      return this.clamp(
        Math.max(
          this.topOf(s),
          Math.round(s.getBoundingClientRect().bottom + this.y - innerHeight),
        ),
      );
    }
    getActiveSection() {
      if (this.y < 3) return 0;
      if (this.max > 0 && this.y >= this.max - 3)
        return this.sections.length - 1;
      const edge = this.headerHeight + 22;
      let i = 0;
      for (let k = 1; k < this.sections.length; k++)
        if (this.sections[k].getBoundingClientRect().top <= edge) i = k;
      return i;
    }
    blocked() {
      return (
        this.root.classList.contains("demo") ||
        !!document.querySelector("dialog[open],.ah-categories:not([hidden])")
      );
    }
    isCinematic(s) {
      return !!s && this.scenes.includes(s);
    }
    ignore(e) {
      return !!e.target.closest?.(
        "header,dialog,select,input,textarea,[contenteditable],#previous-section",
      );
    }
    ease(x) {
      // Invert the timing curve's x-coordinate; evaluate y.
      const bez = (t, a, b) =>
        3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 18; i++) {
        const t = (lo + hi) / 2;
        if (bez(t, 0.61, 0.36) < x) lo = t;
        else hi = t;
      }
      return bez((lo + hi) / 2, 0, 0.99);
    }
    cancelTransition() {
      if (this.job) {
        cancelAnimationFrame(this.job.raf);
        this.job = null;
      }
      this.gestureUntil = 0;
    }
    navigateToSection(index, { edge = "start", source = "explicit" } = {}) {
      const s = this.sections[index];
      if (!s) return false;
      return this.navigateToY(
        edge === "end" ? this.bottomOf(s) : this.topOf(s),
        source,
      );
    }
    navigateToY(y, source = "explicit") {
      this.cancelTransition();
      clearTimeout(this.idle);
      this.manual = false;
      y = this.clamp(y);
      const start = this.y;
      if (this.media.matches || Math.abs(start - y) < 2) {
        window.scrollTo({
          top: y,
          behavior: "instant",
        });
        return true;
      }
      const job = {
        source,
        dir: Math.sign(y - start),
        raf: 0,
        start: performance.now(),
        duration: source === "wheel" ? 1000 : source === "touch" ? 700 : 850,
      };
      this.job = job;
      const tick = (now) => {
        if (this.job !== job) return;
        const p = Math.min(1, (now - job.start) / job.duration);
        window.scrollTo({
          top: p === 1 ? y : start + (y - start) * this.ease(p),
          behavior: "instant",
        });
        if (p < 1) job.raf = requestAnimationFrame(tick);
        else {
          this.job = null;
          this.gestureUntil = source === "wheel" ? performance.now() + 140 : 0;
          this.schedule();
        }
      };
      job.raf = requestAnimationFrame(tick);
      return true;
    }
    onWheel(e) {
      if (
        this.media.matches ||
        !this.desktop.matches ||
        this.blocked() ||
        this.ignore(e) ||
        e.ctrlKey ||
        e.shiftKey ||
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
        !e.deltaY
      ) {
        this.cancelTransition();
        return;
      }
      const now = performance.now(),
        dy =
          e.deltaY *
          (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.viewport : 1),
        dir = Math.sign(dy);
      if (this.job) {
        if (
          this.job.source === "wheel" &&
          dir === this.job.dir &&
          e.cancelable
        ) {
          e.preventDefault();
          return;
        }
        this.cancelTransition();
      }
      if (now < this.gestureUntil && dir === this.wheelDir && e.cancelable) {
        e.preventDefault();
        return;
      }
      if (now - this.lastWheel > 180 || dir !== this.wheelDir)
        this.wheelSum = 0;
      this.lastWheel = now;
      this.wheelDir = dir;
      this.wheelSum += Math.abs(dy);
      const i = this.getActiveSection(),
        s = this.sections[i],
        next = this.sections[i + dir];
      // Only control an exit from a cinematic section after its full content has been reachable.
      // Native scrolling remains untouched in catalog, forms, long sections and at page boundaries.
      const boundary = dir > 0 ? this.bottomOf(s) : this.topOf(s);
      if (
        this.isCinematic(s) &&
        next &&
        Math.abs(this.y - boundary) <= 30 &&
        this.wheelSum >= 26 &&
        e.cancelable
      ) {
        e.preventDefault();
        this.wheelSum = 0;
        this.navigateToSection(i + dir, {
          edge: dir > 0 ? "start" : "end",
          source: "wheel",
        });
        return;
      }
      this.manual = true;
      this.armIdle();
    }
    armIdle() {
      clearTimeout(this.idle);
      this.idle = setTimeout(() => this.settleNearScene(), 150);
    }
    settleNearScene() {
      if (
        !this.manual ||
        this.job ||
        this.blocked() ||
        this.media.matches ||
        this.touch
      )
        return;
      this.manual = false;
      // Gentle alignment only when near a scene entry and moving towards it; never skip intervening content.
      const limit = this.desktop.matches ? 38 : 24;
      for (const s of this.scenes) {
        const d = this.topOf(s) - this.y;
        if (
          Math.abs(d) > 2 &&
          Math.abs(d) <= limit &&
          Math.sign(d) === this.direction
        ) {
          this.navigateToY(
            this.topOf(s),
            this.desktop.matches ? "align" : "touch",
          );
          break;
        }
      }
    }
    setupReveal() {
      const targets = Array.from(
        document.querySelectorAll(
          "main .reveal,#hero .hero-content,#new .maintenance-card",
        ),
      );
      if (!("IntersectionObserver" in window) || !Element.prototype.animate)
        return;
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const el = e.target;
            if (!e.isIntersecting) {
              const a = this.animations.get(el);
              if (a) a.cancel();
              this.animations.delete(el);
              continue;
            }
            if (
              this.media.matches ||
              this.root.classList.contains("demo") ||
              el.contains(document.activeElement)
            )
              continue;
            const old = this.animations.get(el);
            if (old) old.cancel();
            const cinematic = el.matches(".copy,.hero-content");
            const amount = cinematic ? 14 : 8;
            const index = Array.from(el.parentElement.children).indexOf(el);
            const a = el.animate(
              [
                {
                  opacity: 0.88,
                  translate: `${cinematic ? (this.direction < 0 ? -10 : 10) : 0}px ${this.direction < 0 ? -amount : amount}px`,
                },
                {
                  opacity: 1,
                  translate: "0px 0px",
                },
              ],
              {
                duration: cinematic ? 720 : 420,
                delay: Math.min(110, Math.max(0, index) * 35),
                easing: "cubic-bezier(.61,0,.36,.99)",
                fill: "backwards",
              },
            );
            this.animations.set(el, a);
            a.onfinish = () => {
              if (this.animations.get(el) === a) this.animations.delete(el);
            };
          }
        },
        {
          threshold: 0.12,
        },
      );
      targets.forEach((e) => this.observer.observe(e));
    }
    schedule() {
      if (!this.frame) this.frame = requestAnimationFrame(() => this.render());
    }
    render() {
      this.root.style.setProperty("--actual-header", this.headerHeight + "px");
      this.frame = 0;
      const y = this.y;
      if (Math.abs(y - this.lastY) > 0.5)
        this.direction = Math.sign(y - this.lastY);
      this.lastY = y;
      const index = this.getActiveSection();
      if (index !== this.active) {
        if (this.active >= 0)
          this.sections[this.active].classList.remove("cp-motion-active");
        this.sections[index]?.classList.add("cp-motion-active");
        this.active = index;
      }
      if (this.progress)
        this.progress.style.width = (100 * y) / Math.max(1, this.max) + "%";
      const h = this.headerHeight;
      const reduced =
        this.media.matches || this.root.classList.contains("demo");
      for (const s of this.scenes) {
        const box = s.getBoundingClientRect();
        const visible = box.bottom > h && box.top < innerHeight;
        if (!visible && !reduced) continue;
        const offset = Math.max(-30, Math.min(30, -(box.top - h) * 0.075));
        // Maintain matched transforms for the original headlight overlay and base hero image.
        s.querySelectorAll(".hero-image,.scene").forEach((el) => {
          const value = reduced
            ? ""
            : `translateY(${offset.toFixed(2)}px) scale(${el.classList.contains("scene") ? 1.06 : 1.08})`;
          if (el.style.transform !== value) el.style.transform = value;
        });
      }
    }
    bind() {
      window.addEventListener(
        "scroll",
        () => {
          this.schedule();
          if (this.manual && !this.job) this.armIdle();
        },
        {
          passive: true,
          signal,
        },
      );
      window.addEventListener("wheel", (e) => this.onWheel(e), {
        passive: false,
        capture: true,
        signal,
      });
      window.addEventListener(
        "touchstart",
        (e) => {
          this.cancelTransition();
          this.manual = false;
          clearTimeout(this.idle);
          if (e.touches.length !== 1 || this.ignore(e) || this.blocked()) {
            this.touch = null;
            return;
          }
          const t = e.touches[0];
          this.touch = {
            x: t.clientX,
            y: t.clientY,
          };
        },
        {
          passive: true,
          signal,
        },
      );
      window.addEventListener(
        "touchend",
        (e) => {
          if (!this.touch) return;
          const t = e.changedTouches[0],
            dx = t.clientX - this.touch.x,
            dy = t.clientY - this.touch.y;
          this.touch = null;
          this.manual =
            Math.abs(dy) > Math.abs(dx) * 1.3 &&
            Math.abs(dy) > Math.max(16, innerHeight * 0.05);
          if (this.manual) this.armIdle();
        },
        {
          passive: true,
          signal,
        },
      );
      window.addEventListener(
        "touchcancel",
        () => {
          this.touch = null;
          this.manual = false;
        },
        {
          passive: true,
          signal,
        },
      );
      document.addEventListener(
        "pointerdown",
        () => {
          this.cancelTransition();
          this.manual = false;
          clearTimeout(this.idle);
        },
        {
          passive: true,
          capture: true,
          signal,
        },
      );
      document.addEventListener(
        "keydown",
        (e) => {
          if (
            [
              "ArrowUp",
              "ArrowDown",
              "PageUp",
              "PageDown",
              "Home",
              "End",
              " ",
              "Tab",
              "Escape",
            ].includes(e.key)
          ) {
            this.cancelTransition();
            this.manual = false;
            clearTimeout(this.idle);
          }
        },
        {
          capture: true,
          signal,
        },
      );
      document.addEventListener(
        "click",
        (e) => {
          if (e.target.closest("a,button")) {
            this.cancelTransition();
            this.manual = false;
            clearTimeout(this.idle);
          }
        },
        {
          capture: true,
          signal,
        },
      );
      document.addEventListener(
        "focusin",
        (e) => {
          for (const [el, a] of this.animations)
            if (el.contains(e.target)) {
              a.cancel();
              this.animations.delete(el);
            }
        },
        {
          signal,
        },
      );
      window.addEventListener(
        "resize",
        () => {
          this.cancelTransition();
          this.schedule();
        },
        {
          passive: true,
          signal,
        },
      );
      this.resize = new ResizeObserver(() => this.schedule());
      this.resize.observe(this.header);
      this.root.style.setProperty("--actual-header", this.headerHeight + "px");
      this.media.addEventListener(
        "change",
        () => {
          this.cancelTransition();
          for (const a of this.animations.values()) a.cancel();
          this.animations.clear();
          this.schedule();
        },
        {
          signal,
        },
      );
      window.addEventListener("pagehide", () => this.cancelTransition(), {
        signal,
      });
    }
  }
  const motion = new CartoMotionController();
  return () => {
    controller.abort();
    motion.cancelTransition();
    clearTimeout(motion.idle);
    cancelAnimationFrame(motion.frame);
    motion.observer?.disconnect();
    motion.resize.disconnect();
    for (const a of motion.animations.values()) a.cancel();
  };
}
