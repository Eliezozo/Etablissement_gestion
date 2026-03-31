import { useState, useEffect, useRef } from 'react';
import { Modal, Button, Badge, Select, Input, Spinner, Alert } from './UI.jsx';
import { getDocuments, uploadDocument, deleteDocument } from '../utils/api.js';
import styles from './DocumentsModal.module.css';

const TYPE_LABELS = { bulletin: 'Bulletin', planning: 'Planning' };
const TYPE_ICONS  = { bulletin: '📊', planning: '📅' };

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('fr-FR');
}

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' o';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' Ko';
  return (bytes / (1024 * 1024)).toFixed(1) + ' Mo';
}

export default function DocumentsModal({ isOpen, onClose, student }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [alert, setAlert] = useState(null);

  const [file, setFile] = useState(null);
  const [type, setType] = useState('bulletin');
  const [desc, setDesc] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    if (isOpen && student) loadDocs();
  }, [isOpen, student]);

  async function loadDocs() {
    setLoading(true);
    try {
      const data = await getDocuments(student.id);
      setDocs(data.documents || []);
    } catch (e) {
      setAlert({ variant: 'danger', msg: e.message });
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e) {
    const f = e.target.files[0];
    if (!f) return;
    if (f.type !== 'application/pdf') {
      setAlert({ variant: 'danger', msg: 'Seuls les fichiers PDF sont acceptés.' });
      return;
    }
    setFile(f);
    if (!desc) setDesc(f.name.replace('.pdf', ''));
    setAlert(null);
  }

  async function handleUpload() {
    if (!file) { setAlert({ variant: 'danger', msg: 'Sélectionnez un fichier PDF.' }); return; }
    if (!desc.trim()) { setAlert({ variant: 'danger', msg: 'Ajoutez une description.' }); return; }

    setUploading(true);
    setAlert(null);
    try {
      const data = await uploadDocument(student.id, file, type, desc);
      setDocs(d => [data.document, ...d]);
      setFile(null);
      setDesc('');
      if (fileRef.current) fileRef.current.value = '';
      setAlert({ variant: 'success', msg: 'Document uploadé avec succès !' });
    } catch (e) {
      setAlert({ variant: 'danger', msg: e.message });
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(docId) {
    if (!confirm('Supprimer ce document définitivement ?')) return;
    setDeleting(docId);
    try {
      await deleteDocument(docId);
      setDocs(d => d.filter(x => x.id !== docId));
    } catch (e) {
      setAlert({ variant: 'danger', msg: e.message });
    } finally {
      setDeleting(null);
    }
  }

  if (!student) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Documents — ${student.prenom} ${student.nom}`}
      footer={<Button variant="secondary" onClick={onClose}>Fermer</Button>}
    >
      {alert && (
        <Alert variant={alert.variant} onClose={() => setAlert(null)}>
          {alert.msg}
        </Alert>
      )}

      {/* Upload Section */}
      <div className={styles.uploadSection}>
        <p className={styles.sectionTitle}>Ajouter un document</p>
        <div className={styles.uploadGrid}>
          <Select label="Type" value={type} onChange={e => setType(e.target.value)}>
            <option value="bulletin">📊 Bulletin</option>
            <option value="planning">📅 Planning</option>
          </Select>
          <Input
            label="Description"
            value={desc}
            onChange={e => setDesc(e.target.value)}
            placeholder="ex : Bulletin T1 2024"
          />
        </div>

        <div
          className={`${styles.dropZone} ${file ? styles.dropZoneActive : ''}`}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          {file ? (
            <>
              <span className={styles.dropIcon}>📄</span>
              <span className={styles.dropFileName}>{file.name}</span>
              <span className={styles.dropFileSize}>{formatSize(file.size)}</span>
            </>
          ) : (
            <>
              <span className={styles.dropIcon}>📎</span>
              <span className={styles.dropText}>Cliquer pour sélectionner un PDF</span>
              <span className={styles.dropSub}>Taille maximum : 10 Mo</span>
            </>
          )}
        </div>

        <Button
          variant="primary"
          onClick={handleUpload}
          loading={uploading}
          fullWidth
        >
          ⬆ Enregistrer le document
        </Button>
      </div>

      {/* Documents list */}
      <div className={styles.divider} />
      <div className={styles.sectionHeader}>
        <p className={styles.sectionTitle}>Documents existants</p>
        <Badge variant="blue">{docs.length}</Badge>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
          <Spinner size="md" />
        </div>
      ) : docs.length === 0 ? (
        <p className={styles.emptyDocs}>Aucun document associé à cet élève.</p>
      ) : (
        <div className={styles.docList}>
          {docs.map(doc => (
            <div key={doc.id} className={styles.docItem}>
              <span className={styles.docIcon}>{TYPE_ICONS[doc.type] || '📄'}</span>
              <div className={styles.docInfo}>
                <span className={styles.docName}>{doc.description}</span>
                <span className={styles.docMeta}>
                  {TYPE_LABELS[doc.type]} · {formatDate(doc.date_upload)}
                  {doc.file_size ? ` · ${formatSize(doc.file_size)}` : ''}
                </span>
              </div>
              <div className={styles.docActions}>
                <a
                  href={doc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.openBtn}
                >
                  Ouvrir
                </a>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(doc.id)}
                  loading={deleting === doc.id}
                >
                  🗑️
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
