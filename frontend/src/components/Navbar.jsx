import { useAuth } from '../hooks/useAuth.jsx';
import { useNavigate } from 'react-router-dom';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.brand}>
        <div className={styles.logo}>🎓</div>
        <span className={styles.brandName}>EduQR</span>
        <span className={styles.brandSub}>Administration</span>
      </div>
      <div className={styles.right}>
        <span className={styles.userTag}>
          <span className={styles.dot} />
          Admin
        </span>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </nav>
  );
}
