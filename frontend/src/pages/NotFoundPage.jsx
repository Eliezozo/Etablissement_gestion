import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.code}>404</div>
        <h1 className={styles.title}>Page introuvable</h1>
        <p className={styles.sub}>Cette page n'existe pas ou a été déplacée.</p>
        <Link to="/admin" className={styles.btn}>← Retour à l'administration</Link>
      </div>
    </div>
  );
}
