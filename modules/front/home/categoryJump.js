export function categoryJump() {
  const controller = new AbortController();
  const { signal } = controller;
  const root = document.documentElement,
    target = document.getElementById("categories");
  document.querySelectorAll("header .category-jump").forEach((link) =>
    link.addEventListener(
      "click",
      (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        // Run after existing link listeners so their snap reset cannot interrupt this navigation.
        requestAnimationFrame(() => {
          root.classList.add("category-jump-active");
          const reduced = matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          const offset = document
            .querySelector("header")
            .getBoundingClientRect().height;
          const top = Math.max(
            0,
            Math.round(target.getBoundingClientRect().top + scrollY - offset),
          );
          if (location.hash !== "#categories") {
            try {
              history.pushState(null, "", "#categories");
            } catch {}
          }
          window.scrollTo({
            top,
            behavior: reduced ? "instant" : "smooth",
          });
        });
      },
      {
        signal,
      },
    ),
  );
  const reset = () => root.classList.remove("category-jump-active");
  window.addEventListener("wheel", reset, {
    passive: true,
    signal,
  });
  window.addEventListener("touchstart", reset, {
    passive: true,
    signal,
  });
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
        reset();
    },
    {
      signal,
    },
  );
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest('a[href^="#"]:not(.category-jump)')) reset();
    },
    {
      signal,
    },
  );
  return () => {
    controller.abort();
    root.classList.remove("category-jump-active");
  };
}
