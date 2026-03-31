import styles from './UI.module.css';

/* ============================================================
   BUTTON
   ============================================================ */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  fullWidth = false,
  ...props
}) {
  const cls = [
    styles.btn,
    styles[`btn-${variant}`],
    styles[`btn-${size}`],
    fullWidth ? styles.fullWidth : '',
    disabled || loading ? styles.disabled : '',
  ].join(' ');

  return (
    <button
      className={cls}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
      {...props}
    >
      {loading && <span className={styles.spinner} />}
      {children}
    </button>
  );
}

/* ============================================================
   CARD
   ============================================================ */
export function Card({ children, className = '', style }) {
  return (
    <div className={`${styles.card} ${className}`} style={style}>
      {children}
    </div>
  );
}

export function CardHeader({ children, actions }) {
  return (
    <div className={styles.cardHeader}>
      <div className={styles.cardTitle}>{children}</div>
      {actions && <div>{actions}</div>}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`${styles.cardBody} ${className}`}>{children}</div>;
}

/* ============================================================
   BADGE
   ============================================================ */
export function Badge({ children, variant = 'blue' }) {
  return <span className={`${styles.badge} ${styles[`badge-${variant}`]}`}>{children}</span>;
}

/* ============================================================
   INPUT
   ============================================================ */
export function Input({ label, error, ...props }) {
  return (
    <div className={styles.formGroup}>
      {label && <label className={styles.label}>{label}</label>}
      <input className={`${styles.input} ${error ? styles.inputError : ''}`} {...props} />
      {error && <span className={styles.errorMsg}>{error}</span>}
    </div>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div className={styles.formGroup}>
      {label && <label className={styles.label}>{label}</label>}
      <select className={styles.input} {...props}>
        {children}
      </select>
    </div>
  );
}

/* ============================================================
   MODAL
   ============================================================ */
export function Modal({ isOpen, onClose, title, children, footer }) {
  if (!isOpen) return null;
  return (
    <div
      className={styles.modalOverlay}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{title}</h2>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>
        <div className={styles.modalBody}>{children}</div>
        {footer && <div className={styles.modalFooter}>{footer}</div>}
      </div>
    </div>
  );
}

/* ============================================================
   AVATAR
   ============================================================ */
export function Avatar({ prenom, nom, size = 'md' }) {
  const initials = ((prenom?.[0] || '') + (nom?.[0] || '')).toUpperCase();
  return (
    <div className={`${styles.avatar} ${styles[`avatar-${size}`]}`}>
      {initials}
    </div>
  );
}

/* ============================================================
   ALERT
   ============================================================ */
export function Alert({ children, variant = 'info', onClose }) {
  return (
    <div className={`${styles.alert} ${styles[`alert-${variant}`]}`}>
      <span>{children}</span>
      {onClose && (
        <button onClick={onClose} className={styles.alertClose}>✕</button>
      )}
    </div>
  );
}

/* ============================================================
   LOADING SPINNER
   ============================================================ */
export function Spinner({ size = 'md' }) {
  return <div className={`${styles.spinner} ${styles[`spinner-${size}`]}`} />;
}

/* ============================================================
   EMPTY STATE
   ============================================================ */
export function Empty({ icon = '📋', title, subtitle, action }) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}>{icon}</div>
      <p className={styles.emptyTitle}>{title}</p>
      {subtitle && <p className={styles.emptySub}>{subtitle}</p>}
      {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
    </div>
  );
}
