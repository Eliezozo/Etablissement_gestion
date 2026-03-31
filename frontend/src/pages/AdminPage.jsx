import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar.jsx';
import StudentForm from '../components/StudentForm.jsx';
import QrModal from '../components/QrModal.jsx';
import DocumentsModal from '../components/DocumentsModal.jsx';
import { Avatar, Badge, Button, Empty, Spinner, Alert } from '../components/UI.jsx';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../utils/api.js';
import styles from './AdminPage.module.css';

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR');
}

export default function AdminPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [alert, setAlert]       = useState(null);
  const [search, setSearch]     = useState('');

  const [showForm, setShowForm]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [qrTarget, setQrTarget]   = useState(null);
  const [docsTarget, setDocsTarget] = useState(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStudents();
      setStudents(data.students || []);
    } catch (e) {
      setAlert({ variant: 'danger', msg: e.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  async function handleSave(form) {
    if (editTarget) {
      const data = await updateStudent(editTarget.id, form);
      setStudents(s => s.map(x => x.id === editTarget.id ? data.student : x));
      setAlert({ variant: 'success', msg: `${data.student.prenom} ${data.student.nom} mis à jour.` });
    } else {
      const data = await createStudent(form);
      setStudents(s => [data.student, ...s]);
      setAlert({ variant: 'success', msg: `${data.student.prenom} ${data.student.nom} créé avec succès !` });
    }
    setEditTarget(null);
  }

  async function handleDelete(student) {
    if (!confirm(`Supprimer ${student.prenom} ${student.nom} et tous ses documents ?`)) return;
    try {
      await deleteStudent(student.id);
      setStudents(s => s.filter(x => x.id !== student.id));
      setAlert({ variant: 'success', msg: 'Élève supprimé.' });
    } catch (e) {
      setAlert({ variant: 'danger', msg: e.message });
    }
  }

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    return (
      s.nom.toLowerCase().includes(q) ||
      s.prenom.toLowerCase().includes(q) ||
      s.classe.toLowerCase().includes(q)
    );
  });

  const totalDocs = students.reduce((acc, s) => acc + (s.documents?.[0]?.count || 0), 0);

  return (
    <div className={styles.page}>
      <Navbar />

      <main className={styles.main}>
        {/* Stats */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Élèves inscrits</div>
            <div className={styles.statVal}>{students.length}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Documents</div>
            <div className={styles.statVal}>{totalDocs}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>QR Codes actifs</div>
            <div className={styles.statVal}>{students.length}</div>
          </div>
        </div>

        {/* Alert */}
        {alert && (
          <Alert variant={alert.variant} onClose={() => setAlert(null)}>
            {alert.msg}
          </Alert>
        )}

        {/* Table card */}
        <div className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <h2 className={styles.tableTitle}>Liste des élèves</h2>
            <div className={styles.tableActions}>
              <input
                className={styles.search}
                placeholder="Rechercher..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <Button
                variant="primary"
                size="sm"
                onClick={() => { setEditTarget(null); setShowForm(true); }}
              >
                + Nouvel élève
              </Button>
            </div>
          </div>

          {loading ? (
            <div className={styles.loadingState}>
              <Spinner size="md" />
              <span>Chargement des élèves...</span>
            </div>
          ) : filtered.length === 0 ? (
            <Empty
              icon="🎒"
              title={search ? 'Aucun résultat' : 'Aucun élève enregistré'}
              subtitle={search ? 'Modifiez votre recherche.' : 'Cliquez sur "+ Nouvel élève" pour commencer.'}
              action={
                !search && (
                  <Button variant="primary" onClick={() => setShowForm(true)}>
                    + Nouvel élève
                  </Button>
                )
              }
            />
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Élève</th>
                    <th>Classe</th>
                    <th>Date de naissance</th>
                    <th>Documents</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(student => {
                    const docCount = student.documents?.[0]?.count || 0;
                    return (
                      <tr key={student.id}>
                        <td>
                          <div className={styles.studentCell}>
                            <Avatar prenom={student.prenom} nom={student.nom} size="md" />
                            <div>
                              <div className={styles.studentName}>
                                {student.prenom} {student.nom}
                              </div>
                              <div className={styles.studentToken}>
                                {student.qr_token}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge variant="blue">{student.classe}</Badge>
                        </td>
                        <td className={styles.dateCell}>
                          {formatDate(student.date_naissance)}
                        </td>
                        <td>
                          <Badge variant={docCount > 0 ? 'green' : 'gray'}>
                            {docCount} fichier{docCount !== 1 ? 's' : ''}
                          </Badge>
                        </td>
                        <td>
                          <div className={styles.actions}>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setQrTarget(student)}
                            >
                              📱 QR
                            </Button>
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => setDocsTarget(student)}
                            >
                              📄 Docs
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => { setEditTarget(student); setShowForm(true); }}
                            >
                              ✏️
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDelete(student)}
                            >
                              🗑️
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <StudentForm
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditTarget(null); }}
        onSave={handleSave}
        student={editTarget}
      />
      <QrModal
        isOpen={!!qrTarget}
        onClose={() => setQrTarget(null)}
        student={qrTarget}
      />
      <DocumentsModal
        isOpen={!!docsTarget}
        onClose={() => { setDocsTarget(null); loadStudents(); }}
        student={docsTarget}
      />
    </div>
  );
}
