import type { ReactNode } from "react";
function CinematicSection({
  id,
  image,
  alt,
  label,
  title,
  description,
  caption,
  children,
}: {
  id: "trust" | "teaser";
  image: string;
  alt: string;
  label: string;
  title: ReactNode;
  description: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <section
      className={id === "trust" ? "cinematic trust snap" : "cinematic snap"}
      id={id}
    >
      <img className="scene" src={image} alt={alt} />
      <div className="wrap">
        <div className="copy reveal">
          <div className="label">{label}</div>
          <h2>{title}</h2>
          <p>{description}</p>
          {children}
        </div>
      </div>
      <div className="scene-number">{caption}</div>
    </section>
  );
}
export function Teaser() {
  return (
    <CinematicSection
      id="teaser"
      image="/home/b00260523741.webp"
      alt="جزئیات موتور"
      label="03 / MOTION"
      title={
        <>
          مهندسی را
          <br />
          از نزدیک ببینید.
        </>
      }
      description="تیزرهای تخصصی کارتو پارت؛ معرفی قطعات، نکات فنی و راهنمای نصب."
      caption="01 — CINEMATIC SNAP"
    >
      <button className="play" data-video="">
        <i>▶</i> تماشای تیزر
      </button>
    </CinematicSection>
  );
}
export function Trust() {
  return (
    <CinematicSection
      id="trust"
      image="/home/9b27e3667adf.webp"
      alt="خودرو در جاده"
      label="05 / CONFIDENCE"
      title={
        <>
          انتخابی مطمئن
          <br />
          برای خودروی شما.
        </>
      }
      description="از جستجوی قطعه تا دریافت راهنمای تخصصی، در کنار شما هستیم."
      caption="02 — PARALLAX SNAP"
    >
      <button className="btn" data-request="">
        کارتو پارت ←
      </button>
    </CinematicSection>
  );
}
