import { memo, useEffect, useRef, useState } from 'react';

const depth = 16;

function shade(front: number[], back: number[], layer: number) {
  const values = front.map((value, i) => Math.round(value + (back[i] - value) * layer / depth));
  return 'rgb(' + values.join(', ') + ')';
}

export const LoginBrand = memo(function LoginBrand() {
  const stage = useRef<HTMLButtonElement>(null);
  const tilt = useRef<HTMLSpanElement>(null);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      if (tilt.current) tilt.current.style.transform = '';
    }
    function move(event: PointerEvent) {
      if (reducedMotion.matches || event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!stage.current || !tilt.current) return;
        const bounds = stage.current.getBoundingClientRect();
        const x = (event.clientX - bounds.left - bounds.width / 2) / window.innerWidth;
        const y = (event.clientY - bounds.top - bounds.height / 2) / window.innerHeight;
        tilt.current.style.transform = `rotateY(${x * 32}deg) rotateX(${-y * 20}deg)`;
      });
    }
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', reset);
    reducedMotion.addEventListener('change', reset);
    return () => {
      reset();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', reset);
      reducedMotion.removeEventListener('change', reset);
    };
  }, []);

  return (
    <aside className="brand-side" aria-label="کارتو پارت">
      <svg width="0" height="0" className="logo-defs" aria-hidden="true" focusable="false">
        <defs>
          <path id="login-cpR" d="M26.2,90.8 L28.2,91.7 L45.8,94.2 L93.2,94.2 L94.3,93.2 L96.5,88.7 L96.5,87.8 L95.3,87.2 L47.3,87.3 L27.3,89.8 L26.3,90.2Z M4.5,79.2 L5.3,79.7 L11.3,80.0 L14.7,80.7 L20.0,81.0 L28.3,82.2 L98.5,82.2 L100.0,81.2 L102.3,75.8 L101.7,75.2 L29.3,75.2 L10.0,77.7 L5.0,78.0 L4.5,78.3Z M34.0,66.8 L34.7,67.3 L54.3,70.0 L104.3,70.0 L105.7,69.2 L107.8,65.0 L108.0,63.7 L107.3,63.2 L55.8,63.2 L34.7,65.8 L34.0,66.3Z M146.0,115.8 L146.7,116.3 L170.7,116.2 L171.7,114.8 L183.3,89.5 L184.5,88.2 L248.0,88.0 L253.3,87.3 L259.2,86.0 L263.5,84.5 L267.3,82.7 L273.5,78.3 L277.0,74.8 L279.8,71.2 L282.7,66.3 L285.3,59.2 L286.3,53.7 L286.0,47.8 L284.7,44.5 L281.2,40.5 L276.8,38.0 L274.2,37.0 L266.3,35.7 L183.3,35.7 L182.3,36.2 L164.0,76.7 L146.0,115.2Z M192.2,70.7 L192.2,70.0 L199.8,53.3 L200.8,52.5 L252.5,52.5 L256.3,53.2 L257.7,53.8 L259.2,55.2 L260.0,56.8 L260.0,59.3 L259.5,61.2 L257.8,64.5 L256.8,65.7 L253.3,68.5 L250.2,70.0 L247.8,70.7 L239.2,71.2 L192.8,71.2Z M271.3,32.2 L267.8,31.2 L258.5,29.8 L247.7,27.7 L234.5,23.8 L229.5,21.5 L226.7,19.7 L215.0,9.8 L210.2,6.8 L205.3,5.0 L202.0,4.2 L196.3,3.5 L191.0,3.3 L183.2,3.8 L174.2,5.0 L148.8,10.0 L106.8,20.2 L70.2,29.8 L63.8,31.2 L37.7,38.0 L36.2,38.7 L33.7,39.0 L31.8,39.8 L29.8,40.3 L29.8,40.7 L33.3,40.7 L62.2,35.0 L90.0,28.7 L99.5,26.2 L102.0,25.8 L129.8,19.0 L152.3,14.0 L173.5,10.0 L188.2,8.5 L197.3,8.8 L202.7,9.8 L207.0,11.2 L211.0,13.2 L213.7,15.0 L221.0,21.0 L224.8,23.7 L229.2,26.0 L233.3,27.7 L241.8,29.7 L256.5,31.7 L264.8,32.2 L267.8,32.7 L271.0,32.7Z" fillRule="evenodd"/>
          <path id="login-cpS" d="M47.5,100.2 L48.0,103.0 L49.8,106.5 L51.7,109.0 L55.0,112.0 L58.0,113.8 L63.7,115.8 L71.2,116.8 L96.3,116.2 L137.5,116.8 L138.7,116.5 L139.7,115.5 L146.2,101.3 L146.0,100.2 L145.0,99.5 L96.7,100.0 L73.2,99.3 L48.8,99.3 L47.8,99.7Z M60.0,57.3 L60.8,58.0 L87.7,58.0 L90.7,56.3 L97.2,54.2 L101.2,53.3 L106.3,52.8 L116.7,52.8 L127.3,52.3 L166.8,52.8 L167.8,52.3 L168.8,51.0 L175.0,37.7 L175.2,36.5 L174.7,35.7 L173.7,35.3 L138.5,35.8 L103.7,35.3 L97.0,35.8 L90.8,36.8 L81.0,39.8 L76.3,42.0 L72.2,44.5 L68.0,47.7 L64.8,50.7 L60.5,55.8Z" fillRule="evenodd"/>
          <linearGradient id="login-gR" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stopColor="#ff6b76"/><stop offset=".38" stopColor="#e0263a"/><stop offset=".72" stopColor="#b3172b"/><stop offset="1" stopColor="#7c0b19"/></linearGradient>
          <linearGradient id="login-gS" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".32" stopColor="#cfd4da"/><stop offset=".55" stopColor="#9aa1aa"/><stop offset=".78" stopColor="#c3c8cf"/><stop offset="1" stopColor="#6e747c"/></linearGradient>
          <linearGradient id="login-gG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff" stopOpacity=".75"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
          <clipPath id="login-clipAll"><use href="#login-cpR"/><use href="#login-cpS"/></clipPath>
        </defs>
      </svg>
      <button type="button" ref={stage} className="stage" aria-label="پخش حرکت نشان کارتو پارت"
        onClick={() => setReplay(value => value + 1)}>
        <span className="shadow" />
        <span className="float">
          <span className="tilt" ref={tilt}>
            <span className="greet" key={replay}>
              {Array.from({ length: depth + 1 }, (_, index) => {
                const layer = depth - index;
                const face = layer === 0;
                return (
                  <svg key={layer} className={face ? 'layer front' : 'layer'} viewBox="0 0 289 120"
                    aria-hidden="true" style={{ transform: `translateZ(${-layer * 1.25}px)` }}>
                    <use href="#login-cpS" fill={face ? 'url(#login-gS)' : shade([128,134,142], [66,70,77], layer)} />
                    <use href="#login-cpR" fill={face ? 'url(#login-gR)' : shade([166,22,40], [92,8,20], layer)} />
                    {face && <>
                      <use href="#login-cpS" fill="none" stroke="rgba(255,255,255,.85)" strokeWidth=".7" />
                      <use href="#login-cpR" fill="none" stroke="rgba(255,190,196,.7)" strokeWidth=".6" />
                      <g clipPath="url(#login-clipAll)">
                        <rect className="gloss" x="-60" y="-20" width="70" height="170"
                          fill="url(#login-gG)" transform="skewX(-20)" />
                      </g>
                    </>}
                  </svg>
                );
              })}
            </span>
          </span>
        </span>
      </button>
      <div className="brand-type" aria-hidden="true">
        <div className="wordmark">CARE<span>TO</span></div>
        <div className="parts">PARTS</div>
      </div>
      <div className="tag">
        <b>قطعه درست، انتخاب مطمئن</b>
        <span>با یک حساب، سفارش‌ها و خودروهایتان همیشه همراه شماست.</span>
      </div>
    </aside>
  );
});
