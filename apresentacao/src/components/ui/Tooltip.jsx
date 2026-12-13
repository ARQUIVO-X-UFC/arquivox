import { useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function Tooltip({ texto, children }) {
  const [visivel, setVisivel] = useState(false);
  const wrapRef = useRef(null);
  const tipRef = useRef(null);
  const id = useId();

  useLayoutEffect(() => {
    if (!visivel || !wrapRef.current || !tipRef.current) return;
    const alvo = wrapRef.current.getBoundingClientRect();
    const tip = tipRef.current.getBoundingClientRect();
    const margem = 12;

    let left = alvo.left + alvo.width / 2 - tip.width / 2;
    left = Math.max(margem, Math.min(left, window.innerWidth - tip.width - margem));

    let top = alvo.top - tip.height - 8;
    if (top < margem) {
      top = alvo.bottom + 8;
    }
    top = Math.max(margem, Math.min(top, window.innerHeight - tip.height - margem));

    tipRef.current.style.top = `${top}px`;
    tipRef.current.style.left = `${left}px`;
    tipRef.current.style.visibility = 'visible';
  }, [visivel, texto]);

  if (!texto) return children;

  return (
    <span
      ref={wrapRef}
      className="tooltip-wrap"
      onMouseEnter={() => setVisivel(true)}
      onMouseLeave={() => setVisivel(false)}
      onFocus={() => setVisivel(true)}
      onBlur={() => setVisivel(false)}
      aria-describedby={visivel ? id : undefined}
    >
      {children}
      {visivel &&
        createPortal(
          <span
            ref={tipRef}
            id={id}
            role="tooltip"
            className="tooltip-caixa"
            style={{ top: '0px', left: '0px', visibility: 'hidden' }}
          >
            {texto}
          </span>,
          document.body,
        )}
    </span>
  );
}
