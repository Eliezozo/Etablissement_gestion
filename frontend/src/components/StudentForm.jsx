import { useState, useEffect } from 'react';
import { Modal, Button, Input, Select } from './UI.jsx';

const CLASSES = [
  '6ème A', '6ème B', '6ème C',
  '5ème A', '5ème B', '5ème C',
  '4ème A', '4ème B', '4ème C',
  '3ème A', '3ème B', '3ème C',
];

const EMPTY_FORM = { nom: '', prenom: '', date_naissance: '', classe: '6ème A' };

export default function StudentForm({ isOpen, onClose, onSave, student }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const isEditing = !!student;

  useEffect(() => {
    if (isOpen) {
      setForm(student
        ? { nom: student.nom, prenom: student.prenom, date_naissance: student.date_naissance || '', classe: student.classe }
        : EMPTY_FORM
      );
      setErrors({});
    }
  }, [isOpen, student]);

  function validate() {
    const errs = {};
    if (!form.prenom.trim()) errs.prenom = 'Prénom requis';
    if (!form.nom.trim()) errs.nom = 'Nom requis';
    if (!form.classe) errs.classe = 'Classe requise';
    return errs;
  }

  async function handleSubmit() {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setErrors({ global: err.message });
    } finally {
      setLoading(false);
    }
  }

  function set(field) {
    return (e) => {
      setForm(f => ({ ...f, [field]: e.target.value }));
      setErrors(err => ({ ...err, [field]: '' }));
    };
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Modifier — ${student.prenom} ${student.nom}` : 'Nouvel élève'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Annuler</Button>
          <Button variant="primary" onClick={handleSubmit} loading={loading}>
            {isEditing ? 'Enregistrer' : 'Créer l\'élève'}
          </Button>
        </>
      }
    >
      {errors.global && (
        <div style={{ background: 'var(--red-50)', color: 'var(--red-800)', padding: '10px 14px', borderRadius: 'var(--radius)', fontSize: '0.875rem', marginBottom: '1rem' }}>
          {errors.global}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <Input
          label="Prénom"
          value={form.prenom}
          onChange={set('prenom')}
          placeholder="ex : Alice"
          error={errors.prenom}
          autoFocus
        />
        <Input
          label="Nom"
          value={form.nom}
          onChange={set('nom')}
          placeholder="ex : Dupont"
          error={errors.nom}
        />
        <Input
          label="Date de naissance"
          type="date"
          value={form.date_naissance}
          onChange={set('date_naissance')}
        />
        <Select label="Classe" value={form.classe} onChange={set('classe')} error={errors.classe}>
          {CLASSES.map(c => <option key={c}>{c}</option>)}
        </Select>
      </div>
    </Modal>
  );
}
