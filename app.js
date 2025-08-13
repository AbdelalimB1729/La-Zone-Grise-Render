const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Import des modules
const debateController = require('./controllers/debateController');
const aiService = require('./services/aiService');
const pdfService = require('./services/pdfService');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration des middlewares
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
    secret: 'la-zone-grise-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));

// Routes principales
app.get('/', (req, res) => {
    res.render('index', { 
        title: 'La Zone Grise - Débat philosophique IA-Bien vs IA-Mal',
        themes: [
            'La liberté individuelle vs la sécurité collective',
            'La vérité absolue vs la relativité morale',
            'L\'altruisme vs l\'égoïsme rationnel',
            'La justice vs la compassion',
            'La tradition vs le progrès',
            'L\'ordre vs le chaos créatif',
            'La responsabilité personnelle vs les déterminismes',
            'La beauté vs l\'utilité'
        ]
    });
});

// Routes pour les débats
app.get('/debate/new', (req, res) => {
    res.render('new-debate', { 
        title: 'Nouveau débat',
        themes: [
            'La liberté individuelle vs la sécurité collective',
            'La vérité absolue vs la relativité morale',
            'L\'altruisme vs l\'égoïsme rationnel',
            'La justice vs la compassion',
            'La tradition vs le progrès',
            'L\'ordre vs le chaos créatif',
            'La responsabilité personnelle vs les déterminismes',
            'La beauté vs l\'utilité'
        ]
    });
});

app.post('/debate/start', async (req, res) => {
    try {
        const { theme, mode } = req.body;
        const debateId = await debateController.startDebate(theme, mode);
        res.json({ success: true, debateId });
    } catch (error) {
        console.error('Erreur lors du démarrage du débat:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/debate/:id', async (req, res) => {
    try {
        const debate = await debateController.getDebate(req.params.id);
        if (!debate) {
            return res.status(404).render('error', { message: 'Débat non trouvé' });
        }
        res.render('debate', { debate, title: `Débat: ${debate.theme}` });
    } catch (error) {
        console.error('Erreur lors de la récupération du débat:', error);
        res.status(500).render('error', { message: 'Erreur serveur' });
    }
});

app.post('/debate/:id/next-phase', async (req, res) => {
    try {
        const result = await debateController.nextPhase(req.params.id);
        res.json(result);
    } catch (error) {
        console.error('Erreur lors du passage à la phase suivante:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});



// Route pour l'export PDF
app.get('/debate/:id/pdf', async (req, res) => {
    try {
        const debate = await debateController.getDebate(req.params.id);
        if (!debate) {
            return res.status(404).json({ error: 'Débat non trouvé' });
        }
        
        const pdfBuffer = await pdfService.generateDebatePDF(debate);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="debat-${debate.id}.pdf"`);
        res.send(pdfBuffer);
    } catch (error) {
        console.error('Erreur lors de la génération du PDF:', error);
        res.status(500).json({ error: 'Erreur lors de la génération du PDF' });
    }
});

// Route de debug pour voir les données d'un débat
app.get('/debug/debate/:id', async (req, res) => {
    try {
        const debate = await debateController.getDebate(req.params.id);
        if (!debate) {
            return res.status(404).json({ error: 'Débat non trouvé' });
        }
        res.json({ success: true, debate });
    } catch (error) {
        console.error('Erreur lors de la récupération du débat:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Route pour forcer l'affichage du verdict
app.post('/debate/:id/force-verdict', async (req, res) => {
    try {
        const result = await debateController.forceShowVerdict(req.params.id);
        res.json(result);
    } catch (error) {
        console.error('Erreur lors de l\'affichage forcé du verdict:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Route pour supprimer un débat
app.delete('/debate/:id/delete', async (req, res) => {
    try {
        const result = await debateController.deleteDebate(req.params.id);
        res.json(result);
    } catch (error) {
        console.error('Erreur lors de la suppression du débat:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});



// Gestion des erreurs
app.use((req, res) => {
    res.status(404).render('error', { message: 'Page non trouvée' });
});

app.use((error, req, res, next) => {
    console.error('Erreur serveur:', error);
    res.status(500).render('error', { message: 'Erreur serveur interne' });
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`🚀 La Zone Grise est en ligne sur http://localhost:${PORT}`);
    console.log('🎭 Prêt pour les débats philosophiques Aurora vs Nyx');
    console.log('👥 Système de jury avec délibération activé');
    console.log('📊 Limitation des tours: 4 phases × 2 tours maximum');
    console.log('💾 Mode mémoire uniquement - pas de persistance');
});
