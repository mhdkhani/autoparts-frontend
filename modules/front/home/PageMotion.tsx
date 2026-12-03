"use client";
import { useEffect } from "react";
import { brandCarousel } from "./brandCarousel";
import { categoryJump } from "./categoryJump";
import { sceneMotion } from "./sceneMotion";
import { sectionReturn } from "./sectionReturn";

export function PageMotion() {
  useEffect(() => {
    const dispose = [
      sectionReturn(),
      categoryJump(),
      sceneMotion(),
      brandCarousel(),
    ];
    const film = document.querySelector("#teaser .tz");
    const observer = new IntersectionObserver(([entry]) => film?.classList.toggle("off", !entry.isIntersecting));
    if (film) observer.observe(film);
    return () => {
      observer.disconnect();
      dispose.forEach((stop) => stop());
    };
  }, []);
  return (
    <button
      type="button"
      id="previous-section"
      aria-label="بازگشت به سکشن قبلی"
      title="بازگشت به سکشن قبلی"
      hidden
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m6 11 6-6 6 6M12 5v14" />
      </svg>
    </button>
  );
}
