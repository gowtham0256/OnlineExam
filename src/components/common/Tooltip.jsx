import { useId, useState } from 'react';

export function Tooltip({ text, children }) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  return (
    <span
      className="tooltip-wrap"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <span aria-describedby={visible ? id : undefined}>{children}</span>
      {visible && text && (
        <span id={id} role="tooltip" className="tooltip-bubble">
          {text}
        </span>
      )}
    </span>
  );
}
