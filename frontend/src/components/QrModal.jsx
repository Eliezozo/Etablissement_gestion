import { QRCodeSVG } from 'qrcode.react';
import { Modal, Button } from './UI.jsx';
import { getQrDownloadUrl } from '../utils/api.js';
import styles from './QrModal.module.css';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function QrModal({ isOpen, onClose, student }) {
  if (!student) return null;

  const studentUrl = `${window.location.origin}/student/${student.qr_token}`;

  function copyLink() {
    navigator.clipboard.writeText(studentUrl)
      .then(() => alert('✅ Lien copié !\n' + studentUrl))
      .catch(() => alert('Lien : ' + studentUrl));
  }

  function downloadPng() {
    const url = getQrDownloadUrl(student.id, 'png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr_${student.nom}_${student.prenom}.png`;
    a.click();
  }

  function downloadSvg() {
    const url = getQrDownloadUrl(student.id, 'svg');
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr_${student.nom}_${student.prenom}.svg`;
    a.click();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`QR Code — ${student.prenom} ${student.nom}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Fermer</Button>
          <Button variant="amber" onClick={downloadSvg}>SVG</Button>
          <Button variant="primary" onClick={downloadPng}>⬇ Télécharger PNG</Button>
        </>
      }
    >
      <div className={styles.container}>
        <div className={styles.qrWrapper}>
          <QRCodeSVG
            value={studentUrl}
            size={180}
            fgColor="#1e40af"
            bgColor="#ffffff"
            level="M"
            includeMargin={true}
          />
        </div>

        <div className={styles.info}>
          <p className={styles.infoLabel}>Classe</p>
          <p className={styles.infoValue}>{student.classe}</p>
        </div>

        <div className={styles.urlBox}>
          <span className={styles.urlText}>{studentUrl}</span>
          <button className={styles.copyBtn} onClick={copyLink} title="Copier le lien">
            📋
          </button>
        </div>

        <p className={styles.hint}>
          Ce QR code est permanent et unique. Imprimez-le sur la carte scolaire de l'élève.
        </p>
      </div>
    </Modal>
  );
}
