const express = require('express');
const supabase = require('../config/supabase');
const authMiddleware = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Toutes les routes documents nécessitent d'être authentifié
router.use(authMiddleware);

const BUCKET = 'student-documents';

/**
 * GET /api/documents/:studentId
 * Liste les documents d'un élève
 */
router.get('/:studentId', async (req, res) => {
  try {
    const { data: documents, error } = await supabase
      .from('documents')
      .select('*')
      .eq('student_id', req.params.studentId)
      .order('date_upload', { ascending: false });

    if (error) throw error;

    res.json({ documents });
  } catch (err) {
    console.error('GET /documents/:studentId:', err.message);
    res.status(500).json({ error: 'Erreur récupération documents' });
  }
});

/**
 * POST /api/documents/:studentId
 * Upload un PDF et l'associe à un élève
 * 
 * Body (multipart/form-data) :
 *   - file       : fichier PDF
 *   - type       : 'bulletin' | 'planning'
 *   - description: texte libre
 */
router.post('/:studentId', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Aucun fichier PDF fourni' });
  }

  const { type, description } = req.body;

  if (!type || !['bulletin', 'planning'].includes(type)) {
    return res.status(400).json({ error: 'Type invalide : bulletin ou planning' });
  }

  try {
    // Vérifier que l'élève existe
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('id', req.params.studentId)
      .single();

    if (studentError || !student) {
      return res.status(404).json({ error: 'Élève non trouvé' });
    }

    // Nom unique du fichier dans le storage
    const timestamp = Date.now();
    const safeFileName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${req.params.studentId}/${timestamp}_${safeFileName}`;

    // Upload vers Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, req.file.buffer, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      throw new Error('Erreur upload Supabase Storage: ' + uploadError.message);
    }

    // Récupérer l'URL publique
    const { data: urlData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(storagePath);

    const file_url = urlData.publicUrl;

    // Enregistrer en base de données
    const { data: document, error: dbError } = await supabase
      .from('documents')
      .insert([{
        student_id: req.params.studentId,
        type,
        file_url,
        file_name: storagePath,
        file_size: req.file.size,
        description: description || req.file.originalname,
      }])
      .select()
      .single();

    if (dbError) throw dbError;

    res.status(201).json({
      document,
      message: 'Document uploadé avec succès',
    });
  } catch (err) {
    console.error('POST /documents:', err.message);
    res.status(500).json({ error: err.message || 'Erreur upload document' });
  }
});

/**
 * DELETE /api/documents/:id
 * Supprimer un document (base + storage)
 */
router.delete('/:id', async (req, res) => {
  try {
    // Récupérer le document pour connaître le chemin storage
    const { data: doc, error: findError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (findError || !doc) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    // Supprimer du storage
    if (doc.file_name) {
      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([doc.file_name]);

      if (storageError) {
        console.warn('Storage delete warning:', storageError.message);
        // On continue quand même pour supprimer la référence en DB
      }
    }

    // Supprimer de la base
    const { error: dbError } = await supabase
      .from('documents')
      .delete()
      .eq('id', req.params.id);

    if (dbError) throw dbError;

    res.json({ message: 'Document supprimé' });
  } catch (err) {
    console.error('DELETE /documents/:id:', err.message);
    res.status(500).json({ error: 'Erreur suppression document' });
  }
});

module.exports = router;
