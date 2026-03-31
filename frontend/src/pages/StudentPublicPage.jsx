import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPublicStudent } from '../utils/api.js';
import { Spinner } from '../components/UI.jsx';
import styles from './StudentPublicPage.module.css';

const TYPE_ICONS  = { bulletin: '📊', planning: '📅' };
const TYPE_LABELS = { bulletin: 'Bulletin', planning: 'Planning' };

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

function initials(prenom, nom) {
  return ((prenom?.[0] || '') + (nom?.[0] || '')).toUpperCase();
}

export default function StudentPublicPage() {
  const { token } = useParams();
  const [student, setStudent]     = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await getPublicStudent(token);
        setStudent(data.student);
        setDocuments(data.documents || []);
      } catch (e) {
        setError(e.message || 'Profil introuvable');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  if (loading) {
    return (
      <div className={styles.center}>
        <Spinner size="lg" />
        <p>Chargement du profil...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className={styles.center}>
        <div className={styles.errorCard}>
          <span className={styles.errorIcon}>❌</span>
          <h2>Profil introuvable</h2>
          <p>Ce QR code n'est pas valide ou a expiré.</p>
        </div>
      </div>
    );
  }

  const bulletins = documents.filter(d => d.type === 'bulletin');
  const plannings = documents.filter(d => d.type === 'planning');

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* Hero card */}
        <div className={styles.heroCard}>
          <div className={styles.heroInner}>
            <div className={styles.avatar}>
              {initials(student.prenom, student.nom)}
            </div>
            <h1 className={styles.name}>
              {student.prenom} {student.nom}
            </h1>
            <div className={styles.classeBadge}>{student.classe}</div>
            {student.date_naissance && (
              <p className={styles.dob}>
                Né(e) le {formatDate(student.date_naissance)}
              </p>
            )}
          </div>
          <div className={styles.heroFooter}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatVal}>{bulletins.length}</span>
              <span className={styles.heroStatLabel}>Bulletin{bulletins.length > 1 ? 's' : ''}</span>
            </div>
            <div className={styles.heroDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatVal}>{plannings.length}</span>
              <span className={styles.heroStatLabel}>Planning{plannings.length > 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Documents */}
        {documents.length === 0 ? (
          <div className={styles.emptyDocs}>
            <span>📭</span>
            <p>Aucun document disponible pour le moment.</p>
          </div>
        ) : (
          <div className={styles.docsCard}>
            <div className={styles.docsHeader}>
              <h2 className={styles.docsTitle}>Documents</h2>
              <span className={styles.docCount}>{documents.length} fichier{documents.length > 1 ? 's' : ''}</span>
            </div>

            <div className={styles.docsList}>
              {documents.map(doc => (
                <div key={doc.id} className={styles.docItem}>
                  <div className={styles.docIconWrap}>
                    {TYPE_ICONS[doc.type] || '📄'}
                  </div>
                  <div className={styles.docInfo}>
                    <p className={styles.docName}>{doc.description}</p>
                    <p className={styles.docMeta}>
                      {TYPE_LABELS[doc.type]} · {formatDate(doc.date_upload)}
                    </p>
                  </div>
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.docBtn}
                  >
                    ⬇ Ouvrir
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className={styles.footer}>
          <span className={styles.footerDot} />
          <p>Profil public · Lecture seule · Aucun compte requis</p>
        </div>
      </div>
    </div>
  );
}
