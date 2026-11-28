import type { HTMLAttributes } from 'react';
import styles from '../arc/badge/badge.module.css';

/** Arc badge styles on a plain span (the animated width and label swap of Arc's Badge are omitted). */
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'success' | 'info' | 'warning' | 'danger';
}

export function Badge({ tone = 'neutral', className, children, ...rest }: BadgeProps) {
  const cls = [styles['badge'], styles[tone], styles['md'], className].filter(Boolean).join(' ');
  return (
    <span className={cls} {...rest}>
      <span className={styles['body']}>
        <span className={styles['content']}>
          <span className={styles['label']}>{children}</span>
        </span>
      </span>
    </span>
  );
}
