import { useId } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { Icon } from './Icon'
import type { IconName } from './Icon'

export function Button({ variant = 'secondary', className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'quiet' }) {
  return <button type={type} className={'hc-button hc-button-' + variant + ' ' + className} {...props} />
}

export function IconButton({ icon, label, ...props }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { icon: IconName; label: string }) {
  return <Button variant="quiet" {...props} className={'hc-icon-button ' + (props.className ?? '')} aria-label={label} title={label}><Icon name={icon} /></Button>
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={'hc-card ' + className}>{children}</section>
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <header className="hc-card-header">
    <div><h2>{title}</h2>{subtitle && <p className="hc-caption">{subtitle}</p>}</div>{action}
  </header>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'error' }) {
  return <span className={'hc-badge hc-badge-' + tone}>{children}</span>
}

export function Field({ label, hint, error, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  const id = useId()
  return <div className="hc-field">
    <label htmlFor={id}>{label}</label>
    <input {...props} id={id} className="hc-input" aria-invalid={error ? true : undefined} aria-describedby={hint || error ? id + '-message' : undefined} />
    {(hint || error) && <p id={id + '-message'} className={error ? 'hc-error-text' : 'hc-caption'}>{error || hint}</p>}
  </div>
}

export function Select({ label, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return <label className="hc-select"><span className="hc-visually-hidden">{label}</span>
    <select {...props}>{children}</select><Icon name="chevron" size={14} />
  </label>
}

export function Feedback({ status, title, detail, action }: { status: 'loading' | 'empty' | 'error' | 'success'; title: string; detail?: string; action?: ReactNode }) {
  return <div className={'hc-feedback hc-feedback-' + status}>
    <div role={status === 'error' ? 'alert' : 'status'}>
      <Icon name={status === 'success' ? 'check' : 'info'} /><div><strong>{title}</strong>{detail && <p>{detail}</p>}</div>
    </div>
    {action}
  </div>
}
