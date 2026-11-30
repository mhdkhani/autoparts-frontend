export function sectionReturn() {
  const controller = new AbortController();
  const { signal } = controller;
  const button = document.getElementById("previous-section"),
    root = document.documentElement,
    header = document.querySelector("header");
  const sections = [
    ...document.querySelectorAll("main > section, body > footer"),
  ];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let pending = null,
    frame = 0,
    settleTimer = 0;
  const head = () => header.getBoundingClientRect().height;
  const maxScroll = () => Math.max(0, root.scrollHeight - innerHeight);
  const topOf = (s) =>
    Math.max(
      0,
      Math.min(
        maxScroll(),
        Math.round(s.getBoundingClientRect().top + scrollY - head()),
      ),
    );
  function current() {
    if (scrollY < 8) return 0;
    if (
      maxScroll() > 0 &&
      scrollY >= maxScroll() - 3 &&
      sections.at(-1).getBoundingClientRect().top < innerHeight - 20
    )
      return sections.length - 1;
    let i = 0;
    const threshold = head() + 28;
    sections.forEach((s, j) => {
      if (s.getBoundingClientRect().top <= threshold) i = j;
    });
    return i;
  }
  function place() {
    const w = innerWidth,
      h = innerHeight,
      margin = 12,
      size = 44,
      low = Math.max(head() + 8, h - 20 - size);
    const blockers = [
      ...document.querySelectorAll(
        "main a,main button,main input,main select,main textarea,footer a,footer button,footer input,footer textarea,.toast.show",
      ),
    ]
      .filter((el) => el.getClientRects().length)
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.bottom > head() && r.top < h && r.width && r.height);
    // Include actual text bounds, rather than entire block widths, to avoid covering copy.
    for (const el of document.querySelectorAll(
      "main h1,main h2,main h3,main p,main strong,main small,main .label,footer h3,footer p,footer .bottom span",
    )) {
      const bounds = el.getBoundingClientRect();
      if (bounds.bottom <= head() || bounds.top >= h) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const r of range.getClientRects())
        if (r.width && r.height) blockers.push(r);
    }
    const candidates = [];
    for (let y = low; y >= head() + 5; y -= 52)
      candidates.push([margin, y], [w - margin - size, y]);
    candidates.push([margin, head() + 8], [w - margin - size, head() + 8]);
    const fits = ([x, y]) =>
      y >= head() + 5 && y + size <= h && x >= 0 && x + size <= w;
    const p = candidates.find(
      ([x, y]) =>
        fits([x, y]) &&
        !blockers.some(
          (r) =>
            x < r.right + 3 &&
            x + size > r.left - 3 &&
            y < r.bottom + 3 &&
            y + size > r.top - 3,
        ),
    );
    if (p) {
      button.style.left = p[0] + "px";
      button.style.top = p[1] + "px";
      button.style.bottom = "auto";
      return true;
    }
    return false;
  }
  function update() {
    frame = 0;
    const i = pending === null ? current() : pending;
    const blocked = document.querySelector(
      "dialog[open],.ah-categories:not([hidden])",
    );
    button.hidden = i === 0 || !!blocked || !place();
    if (i > 0) {
      const label =
        sections[i - 1].querySelector("h1,h2")?.textContent.trim() ||
        "سکشن قبلی";
      button.title = "بازگشت به سکشن قبلی: " + label;
      button.setAttribute("aria-label", button.title);
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function finish() {
    clearTimeout(settleTimer);
    pending = null;
    schedule();
  }
  // Preserve original snap behavior during ordinary scrolling; suppress snap while a specific section is targeted.
  function manual() {
    if (pending !== null) {
      window.scrollTo({
        top: scrollY,
        behavior: "instant",
      });
      finish();
    }
    root.classList.remove("section-return-active");
    schedule();
  }
  function settle() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(finish, 180);
  }
  button.addEventListener(
    "click",
    () => {
      const i = pending === null ? current() : pending;
      if (i < 1) return;
      pending = i - 1;
      root.classList.add("section-return-active");
      window.scrollTo({
        top: topOf(sections[pending]),
        behavior: reduce.matches ? "instant" : "smooth",
      });
      settle();
      schedule();
    },
    {
      signal,
    },
  );
  window.addEventListener(
    "scroll",
    () => {
      if (pending !== null) settle();
      schedule();
    },
    {
      passive: true,
      signal,
    },
  );
  window.addEventListener("resize", schedule, {
    passive: true,
    signal,
  });
  window.addEventListener("wheel", manual, {
    passive: true,
    signal,
  });
  window.addEventListener(
    "touchstart",
    (e) => {
      if (!button.contains(e.target)) manual();
    },
    {
      passive: true,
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
        ].includes(e.key) &&
        !e.target.closest("button,input,select,textarea,a")
      )
        manual();
    },
    {
      signal,
    },
  );
  document.addEventListener(
    "click",
    (e) => {
      if (!button.contains(e.target) && e.target.closest('a[href^="#"]'))
        manual();
      schedule();
    },
    {
      signal,
    },
  );
  const changes = new MutationObserver(schedule);
  changes.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["open", "class"],
  });
  const resize = new ResizeObserver(schedule);
  resize.observe(header);
  schedule();
  return () => {
    controller.abort();
    changes.disconnect();
    resize.disconnect();
    clearTimeout(settleTimer);
    cancelAnimationFrame(frame);
  };
}
