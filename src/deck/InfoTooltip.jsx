import { useState } from 'react';

function InfoTooltip({ label, text }) {
  const [open, setOpen] = useState(false);

  return (
    <span className={`info-tooltip ${open ? 'open' : ''}`}>
      <button
        type="button"
        className="btn-link"
        aria-label={label}
        aria-describedby="info-tooltip-text"
        onClick={() => setOpen(!open)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
      >
        <img src="https://paperfox.github.io/images/info-icon-by-i-con.svg" className="info-icon mt-quarter" alt="" />
      </button>
      <span className="info-tooltip-text p" role="tooltip" id="info-tooltip-text">
        {text}
      </span>
    </span>
  );
}

export default InfoTooltip;
