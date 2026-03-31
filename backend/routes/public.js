const express = require('express');
const supabase = require('../config/supabase');

const router = express.Router();

/**
 * GET /api/public/student/:token
 * Point d'entrée pour la page publique (scan QR code)
 * Accessible sans authentification — lecture seule
 */
router.get('/student/:token', async (req, res) => {
  try {
    // Récupérer l'élève par son token QR
    const { data: student, error } = await supabase
      .from('students')
      .select('id, nom, prenom, date_naissance, classe, created_at')
      // On ne retourne PAS le qr_token dans la réponse publique
      .eq('qr_token', req.params.token)
      .single();

    if (error || !student) {
      return res.status(404).json({ error: 'Profil introuvable. QR code invalide.' });
    }

    // Récupérer les documents de l'élève
    const { data: documents, error: docsError } = await supabase
      .from('documents')
      .select('id, type, file_url, description, date_upload')
      .eq('student_id', student.id)
      .order('date_upload', { ascending: false });

    if (docsError) {
      console.warn('GET /public/student — docs error:', docsError.message);
    }

    res.json({
      student,
      documents: documents || [],
    });
  } catch (err) {
    console.error('GET /public/student/:token:', err.message);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
