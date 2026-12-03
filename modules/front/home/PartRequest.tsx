export function PartRequest() {
  return (
    <section className="request-banner" id="request" aria-labelledby="request-title">
      <div className="wrap request-banner-inner">
        <span className="rb-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6" /></svg>
        </span>
        <div className="rb-text">
          <h2 id="request-title">قطعه موردنظرت را پیدا نکردی؟</h2>
          <p>مشخصات یا عکس قطعه را برای ما بفرست تا کارشناسان کارتو پارت قطعه موردنظرت را پیدا کنند.</p>
        </div>
        <a className="btn rb-btn" href="/estelam">
          <span className="rb-btn-long">ثبت درخواست استعلام</span>
          <span className="rb-btn-short">درخواست قطعه</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
        </a>
      </div>
    </section>
  );
}
