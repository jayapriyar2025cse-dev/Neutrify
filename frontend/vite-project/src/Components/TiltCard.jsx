import { useRef } from 'react';
import './TiltCard.css';

function TiltCard({
  children,
  className = '',
  glowColor = 'lime',
  maxTilt = 6,
  as: Tag = 'div',
  ...rest
}) {
  let cardRef = useRef(null);

  let canTilt = () => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    return !reducedMotion && finePointer;
  };

  let handleMouseMove = (event) => {
    let el = cardRef.current;
    if (!el || !canTilt()) {
      return;
    }

    let rect = el.getBoundingClientRect();
    let relX = (event.clientX - rect.left) / rect.width;
    let relY = (event.clientY - rect.top) / rect.height;

    let rotateY = (relX - 0.5) * (maxTilt * 2);
    let rotateX = (0.5 - relY) * (maxTilt * 2);

    el.style.setProperty('--tilt-x', `${rotateX.toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${rotateY.toFixed(2)}deg`);
    el.style.setProperty('--spot-x', `${(relX * 100).toFixed(1)}%`);
    el.style.setProperty('--spot-y', `${(relY * 100).toFixed(1)}%`);
  };

  let handleMouseLeave = () => {
    let el = cardRef.current;
    if (!el) {
      return;
    }
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  let glowClass = glowColor === 'gold' ? 'tilt-card-gold' : 'tilt-card-lime';
  let combinedClass = `tilt-card ${glowClass} ${className}`.trim();

  return (
    <Tag
      ref={cardRef}
      className={combinedClass}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...rest}
    >
      <div className="tilt-card-spotlight" aria-hidden="true" />
      <div className="tilt-card-content">{children}</div>
    </Tag>
  );
}

export default TiltCard;
