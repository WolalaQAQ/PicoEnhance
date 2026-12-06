import type { ReactNode } from 'react';
import { cx } from '../lib/util';

export function Window({
  title,
  children,
  dark,
  className,
  bodyClass,
  right,
}: {
  title: ReactNode;
  children: ReactNode;
  dark?: boolean;
  className?: string;
  bodyClass?: string;
  right?: ReactNode;
}) {
  return (
    <div className={cx('win', dark && 'dark', className)}>
      <div className="win-bar">
        <span className="win-dots" aria-hidden="true">
          <i style={{ background: '#ff5f57' }} />
          <i style={{ background: '#febc2e' }} />
          <i style={{ background: '#28c840' }} />
        </span>
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {right}
      </div>
      <div className={bodyClass}>{children}</div>
    </div>
  );
}
