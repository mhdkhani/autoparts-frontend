import type { CSSProperties, ReactNode } from "react";

const shots = [
  { image: "body", caption: "خطوط بدنه و حضور خودرو" },
  { image: "lights", caption: "چراغ و جلوپنجره" },
  { image: "brakes", caption: "رینگ و سیستم ترمز" },
  { image: "mirror", caption: "آینه و تزیینات بدنه" },
];

function TeaserFilm() {
  return (
    <div className="tz off" aria-hidden="true">
      {shots.map(({ image }, i) => <div key={image} className={'tz-shot tz-' + image} style={{ '--i': i } as CSSProperties} />)}
      <div className="tz-sweep" /><div className="tz-glow" /><div className="tz-bars" />
      {shots.map(({ caption }, i) => (
        <div key={caption} className="tz-cap" style={{ '--i': i } as CSSProperties}>
          <i>{'0' + (i + 1)}</i><span>{caption}</span>
        </div>
      ))}
      <div className="tz-prog">
        {shots.map(({ image }, i) => <b key={image} style={{ '--i': i } as CSSProperties} />)}
      </div>
    </div>
  );
}

function CinematicSection({
  id,
  backdrop,
  label,
  title,
  description,
  caption,
  children,
}: {
  id: "trust" | "teaser";
  backdrop: ReactNode;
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
      {backdrop}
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
      backdrop={<TeaserFilm />}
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
      backdrop={<img className="scene" src="/home/9b27e3667adf.webp" alt="خودرو در جاده" />}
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
