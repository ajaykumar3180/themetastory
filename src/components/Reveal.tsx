import React, { Fragment, useRef } from 'react';
import { useOnScreen } from '../hooks/useOnScreen';
import './Sections.css';

/** Inline custom properties (`--i`, `--d`…) that drive the stagger in Sections.css. */
export const cssVars = (vars: Record<`--${string}`, string | number>) =>
  vars as React.CSSProperties;

/** Block whose `.fx-*` children play their entrance once, when it scrolls into view. */
export const Reveal: React.FC<{
  className?: string;
  ratio?: number;
  children: React.ReactNode;
}> = ({ className = '', ratio = 0.3, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { entered } = useOnScreen(ref, ratio);
  return (
    <div ref={ref} className={`fx ${entered ? 'is-in' : ''} ${className}`}>
      {children}
    </div>
  );
};

/** Words rise through an invisible edge. Split by word, so kerning and wrapping are untouched. */
export const MaskText: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(' ').map((word, i) => (
      <Fragment key={i}>
        {i > 0 && ' '}
        <span className="fx-word" style={cssVars({ '--i': i })}>
          {word}
        </span>
      </Fragment>
    ))}
  </>
);
