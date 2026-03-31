const express = require('express');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const supabase = require('../config/supabase');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Toutes les routes students nécessitent d'être authentifié
router.use(authMiddleware);

/**
 * Génère un token unique pour le QR code
 */
function generateQrToken() {
  return 'tok_' + uuidv4().replace(/-/g, '').slice(0, 20);
}

/**
 * GET /api/students
 * Liste tous les élèves avec le nombre de documents
 */
router.get('/', async (req, res) => {
  try {
    const { data: students, error } = await supabase
      .from('students')
      .select(`
        *,
        documents (count)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ students });
  } catch (err) {
    console.error('GET /students:', err.message);
    res.status(500).json({ error: 'Erreur lors de la récupération des élèves' });
  }
});

/**
 * GET /api/students/:id
 * Détail d'un élève
 */
router.get('/:id', async (req, res) => {
  try {
    const { data: student, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !student) {
      return res.status(404).json({ error: 'Élève non trouvé' });
    }

    res.json({ student });
  } catch (err) {
    console.error('GET /students/:id:', err.message);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/**
 * POST /api/students
 * Créer un nouvel élève (génère automatiquement un qr_token)
 */
router.post('/', async (req, res) => {
  const { nom, prenom, date_naissance, classe } = req.body;

  if (!nom || !prenom || !classe) {
    return res.status(400).json({ error: 'Nom, prénom et classe sont requis' });
  }

  try {
    const qr_token = generateQrToken();

    const { data: student, error } = await supabase
      .from('students')
      .insert([{ nom, prenom, date_naissance, classe, qr_token }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      student,
      message: 'Élève créé avec succès',
    });
  } catch (err) {
    console.error('POST /students:', err.message);
    res.status(500).json({ error: 'Erreur lors de la création de l\'élève' });
  }
});

/**
 * PUT /api/students/:id
 * Modifier un élève (le qr_token ne change jamais)
 */
router.put('/:id', async (req, res) => {
  const { nom, prenom, date_naissance, classe } = req.body;

  try {
    const updateData = {};
    if (nom) updateData.nom = nom;
    if (prenom) updateData.prenom = prenom;
    if (date_naissance) updateData.date_naissance = date_naissance;
    if (classe) updateData.classe = classe;

    const { data: student, error } = await supabase
      .from('students')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !student) {
      return res.status(404).json({ error: 'Élève non trouvé' });
    }

    res.json({ student, message: 'Élève mis à jour' });
  } catch (err) {
    console.error('PUT /students/:id:', err.message);
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
});

/**
 * DELETE /api/students/:id
 * Supprimer un élève et tous ses documents (cascade en DB)
 * Supprime aussi les fichiers dans Supabase Storage
 */
router.delete('/:id', async (req, res) => {
  try {
    // Récupérer les fichiers associés pour les supprimer du storage
    const { data: docs } = await supabase
      .from('documents')
      .select('file_name')
      .eq('student_id', req.params.id);

    // Supprimer les fichiers du storage
    if (docs && docs.length > 0) {
      const fileNames = docs.map(d => d.file_name).filter(Boolean);
      if (fileNames.length > 0) {
        await supabase.storage
          .from('student-documents')
          .remove(fileNames.map(f => `${req.params.id}/${f}`));
      }
    }

    // Supprimer l'élève (cascade supprime les documents en DB)
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Élève supprimé avec succès' });
  } catch (err) {
    console.error('DELETE /students/:id:', err.message);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

/**
 * GET /api/students/:id/qr
 * Génère et retourne le QR code en PNG
 */
router.get('/:id/qr', async (req, res) => {
  try {
    const { data: student, error } = await supabase
      .from('students')
      .select('qr_token, nom, prenom')
      .eq('id', req.params.id)
      .single();

    if (error || !student) {
      return res.status(404).json({ error: 'Élève non trouvé' });
    }

    const baseUrl = process.env.FRONTEND_URL || 'https://app-ecole.com';
    const qrUrl = `${baseUrl}/student/${student.qr_token}`;

    // Format demandé : png ou svg (défaut png)
    const format = req.query.format || 'png';

    if (format === 'svg') {
      const svg = await QRCode.toString(qrUrl, {
        type: 'svg',
        color: { dark: '#1e40af', light: '#ffffff' },
        errorCorrectionLevel: 'M',
        margin: 2,
      });
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('Content-Disposition', `attachment; filename="qr_${student.nom}.svg"`);
      return res.send(svg);
    }

    // PNG par défaut
    const buffer = await QRCode.toBuffer(qrUrl, {
      type: 'png',
      width: 300,
      margin: 2,
      color: { dark: '#1e40af', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    });

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="qr_${student.nom}.png"`);
    res.send(buffer);
  } catch (err) {
    console.error('GET /students/:id/qr:', err.message);
    res.status(500).json({ error: 'Erreur génération QR code' });
  }
});

module.exports = router;
