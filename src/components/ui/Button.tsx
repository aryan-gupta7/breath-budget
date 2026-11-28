import type { ButtonHTMLAttributes } from 'react';
import styles from '../arc/button/button.module.css';

/**
 * Arc button styles (vendored CSS module and tokens from uiarc.dev) on a plain <button>.
 * Arc's own Button also loads the Motion animation library (about 60 KB gzipped); the press and
 * label-morph animation is left out so the first load stays inside the performance budget.
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const cls = [styles['button'], styles[variant], styles[size], className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} className={cls} {...rest}>
      <span className={styles['labelSlot']}>
        <span className={styles['labelContent']}>{children}</span>
      </span>
    </button>
  );
}
