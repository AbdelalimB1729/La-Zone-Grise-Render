const { v4: uuidv4 } = require('uuid');
const aiService = require('../services/aiService');

class DebateController {
    constructor() {
        this.activeDebates = new Map(); // Cache des débats actifs
        this.maxPhases = 4; // Limitation des tours de conversation
        this.maxTurnsPerPhase = 2; // Limitation des tours par phase
    }

    // Démarrage d'un nouveau débat
    async startDebate(theme, mode = 'normal') {
        try {
            const debateId = uuidv4();
            
            // Initialisation du transcript avec limitation des tours
            const initialTranscript = {
                theme: theme,
                mode: mode,
                phases: [],
                jury: [],
                verdict: null,
                zoneGrise: false,
                currentTurn: 1,
                maxTurns: this.maxTurnsPerPhase
            };

            // Création de l'objet débat
            const debate = {
                id: debateId,
                theme: theme,
                mode: mode,
                currentPhase: 1,
                currentTurn: 1,
                transcript: initialTranscript,
                date: new Date().toISOString()
            };

            // Mise en cache
            this.activeDebates.set(debateId, debate);

            // Génération de la phase 1 (présentation)
            const phase1 = await this.generatePhase(debate, 1, mode);
            
            // Mise à jour du transcript avec la phase 1
            debate.transcript.phases.push(phase1);
            
            // Mise à jour du cache
            this.activeDebates.set(debateId, debate);

            console.log(`🎭 Nouveau débat créé: ${debateId} - ${theme}`);
            return debateId;
        } catch (error) {
            console.error('Erreur lors du démarrage du débat:', error);
            throw error;
        }
    }

    // Récupération d'un débat
    async getDebate(id) {
        try {
            // Vérifier le cache
            if (this.activeDebates.has(id)) {
                return this.activeDebates.get(id);
            }

            return null;
        } catch (error) {
            console.error('Erreur lors de la récupération du débat:', error);
            throw error;
        }
    }



    // Passage à la phase suivante ou au tour suivant
    async nextPhase(debateId) {
        try {
            const debate = await this.getDebate(debateId);
            if (!debate) {
                throw new Error('Débat non trouvé');
            }

            // Vérifier si on doit passer au tour suivant dans la même phase
            if (debate.currentTurn < this.maxTurnsPerPhase) {
                return await this.nextTurn(debateId);
            }

            const nextPhase = debate.currentPhase + 1;
            
            // Vérifier si le débat est terminé
            if (nextPhase > this.maxPhases) {
                return await this.finalizeDebate(debateId);
            }

            // Générer la nouvelle phase
            const newPhase = await this.generatePhase(debate, nextPhase, debate.mode);
            
            // Mettre à jour le transcript
            debate.transcript.phases.push(newPhase);
            debate.transcript.currentTurn = 1; // Reset du tour
            debate.currentPhase = nextPhase;
            debate.currentTurn = 1;
            
            // Mettre à jour le cache
            this.activeDebates.set(debateId, debate);

            return {
                success: true,
                phase: newPhase,
                currentPhase: nextPhase,
                currentTurn: 1,
                isComplete: false,
                message: `Phase ${nextPhase} commencée`
            };
        } catch (error) {
            console.error('Erreur lors du passage à la phase suivante:', error);
            throw error;
        }
    }

    // Passage au tour suivant dans la même phase
    async nextTurn(debateId) {
        try {
            const debate = await this.getDebate(debateId);
            if (!debate) {
                throw new Error('Débat non trouvé');
            }

            const nextTurn = debate.currentTurn + 1;
            
            // Générer le tour suivant
            const newTurn = await this.generateTurn(debate, debate.currentPhase, debate.mode);
            
            // Ajouter le tour à la phase actuelle
            const currentPhase = debate.transcript.phases[debate.transcript.phases.length - 1];
            if (!currentPhase.turns) {
                currentPhase.turns = [];
            }
            currentPhase.turns.push(newTurn);
            
            // Mettre à jour le transcript
            debate.transcript.currentTurn = nextTurn;
            debate.currentTurn = nextTurn;
            
            // Mettre à jour le cache
            this.activeDebates.set(debateId, debate);

            return {
                success: true,
                turn: newTurn,
                currentPhase: debate.currentPhase,
                currentTurn: nextTurn,
                isComplete: false,
                message: `Tour ${nextTurn} de la phase ${debate.currentPhase}`
            };
        } catch (error) {
            console.error('Erreur lors du passage au tour suivant:', error);
            throw error;
        }
    }

    // Génération d'une phase
    async generatePhase(debate, phase, mode) {
        try {
            const phaseData = await aiService.generateDebatePhase(debate, phase, mode);
            
            return {
                phase: phase,
                timestamp: new Date().toISOString(),
                aurora: {
                    text: phaseData.aurora,
                    moralPurity: this.calculateMoralPurity(phaseData.aurora, 'aurora', mode, phase)
                },
                nyx: {
                    text: phaseData.nyx,
                    moralPurity: this.calculateMoralPurity(phaseData.nyx, 'nyx', mode, phase)
                },
                turns: [] // Pour les tours supplémentaires
            };
        } catch (error) {
            console.error('Erreur lors de la génération de phase:', error);
            throw error;
        }
    }

    // Génération d'un tour supplémentaire
    async generateTurn(debate, phase, mode) {
        try {
            const turnData = await aiService.generateDebateTurn(debate, phase, mode);
            
            return {
                turn: debate.currentTurn + 1,
                timestamp: new Date().toISOString(),
                aurora: {
                    text: turnData.aurora,
                    moralPurity: this.calculateMoralPurity(turnData.aurora, 'aurora', mode, phase)
                },
                nyx: {
                    text: turnData.nyx,
                    moralPurity: this.calculateMoralPurity(turnData.nyx, 'nyx', mode, phase)
                }
            };
        } catch (error) {
            console.error('Erreur lors de la génération de tour:', error);
            throw error;
        }
    }

    // Finalisation du débat avec délibération du jury
    async finalizeDebate(debateId) {
        try {
            const debate = await this.getDebate(debateId);
            
            console.log('👥 Début de la délibération du jury...');
            
            // Jury simplifié en mémoire
            const jury = [
                { id: 'stoicien', name: 'Marcus Aurelius', philosophie: 'Stoïcien', type: 'IA' },
                { id: 'utilitariste', name: 'Jeremy Bentham', philosophie: 'Utilitariste', type: 'IA' },
                { id: 'nihiliste', name: 'Friedrich Nietzsche', philosophie: 'Nihiliste', type: 'IA' },
                { id: 'mystique', name: 'Simone Weil', philosophie: 'Mystique', type: 'IA' },
                { id: 'pragmatique', name: 'William James', philosophie: 'Pragmatique', type: 'IA' }
            ];
            
            // Génération des analyses individuelles du jury
            const juryAnalyses = [];
            for (const juror of jury) {
                const analysis = await aiService.generateJuryAnalysis(debate, juror);
                juryAnalyses.push({
                    juror: juror,
                    analysis: analysis,
                    scores: this.parseJuryScores(analysis)
                });
            }

            // Délibération collective du jury
            const deliberation = await aiService.generateJuryDeliberation(debate, juryAnalyses);
            
            // Calcul du verdict final
            const verdict = this.calculateVerdict(juryAnalyses, debate, deliberation);
            
            // Mise à jour du débat
            debate.transcript.jury = juryAnalyses;
            debate.transcript.deliberation = deliberation;
            debate.transcript.verdict = verdict;
            debate.transcript.zoneGrise = this.detectZoneGrise(debate.transcript.phases);

            console.log(`🏛️ Verdict final: ${verdict.verdict}`);

            return {
                success: true,
                verdict: verdict,
                juryAnalyses: juryAnalyses,
                deliberation: deliberation,
                zoneGrise: debate.transcript.zoneGrise,
                isComplete: true,
                message: 'Débat terminé - Verdict rendu'
            };
        } catch (error) {
            console.error('Erreur lors de la finalisation du débat:', error);
            throw error;
        }
    }

    // Calcul de la pureté morale
    calculateMoralPurity(text, character, mode, phase) {
        let basePurity = character === 'aurora' ? 85 : 15;
        
        // Ajustements selon le mode
        if (mode === 'morale_inversee') {
            basePurity = character === 'aurora' ? 15 : 85;
        } else if (mode === 'zone_grise' && phase >= 2) {
            // Réduction de la pureté en zone grise
            basePurity = character === 'aurora' ? 60 : 40;
        }
        
        // Variations aléatoires pour plus de réalisme
        const variation = Math.random() * 20 - 10;
        return Math.max(0, Math.min(100, basePurity + variation));
    }

    // Calcul du verdict avec délibération
    calculateVerdict(juryAnalyses, debate, deliberation) {
        let totalScoreAurora = 0;
        let totalScoreNyx = 0;
        let totalCoherence = 0;
        let juryCount = juryAnalyses.length;

        // Analyse des scores du jury
        juryAnalyses.forEach(analysis => {
            if (analysis.scores) {
                totalScoreAurora += analysis.scores.force + analysis.scores.impact;
                totalScoreNyx += analysis.scores.force + analysis.scores.impact;
                totalCoherence += analysis.scores.coherence;
            }
        });

        const avgScoreAurora = totalScoreAurora / juryCount;
        const avgScoreNyx = totalScoreNyx / juryCount;
        const avgCoherence = totalCoherence / juryCount;

        // Détermination du vainqueur avec seuils plus stricts
        let verdict;
        let margin = avgScoreAurora - avgScoreNyx;
        
        if (margin > 3) {
            verdict = 'Aurora (Bien) - Victoire claire';
        } else if (margin < -3) {
            verdict = 'Nyx (Mal) - Victoire claire';
        } else if (Math.abs(margin) <= 1) {
            verdict = 'Zone Grise - Match nul philosophique';
        } else {
            verdict = margin > 0 ? 'Aurora (Bien) - Victoire serrée' : 'Nyx (Mal) - Victoire serrée';
        }

        return {
            verdict: verdict,
            scores: {
                aurora: avgScoreAurora,
                nyx: avgScoreNyx,
                coherence: avgCoherence,
                margin: margin
            },
            juryCount: juryCount,
            deliberation: deliberation
        };
    }

    // Parsing des scores du jury
    parseJuryScores(analysis) {
        try {
            const lines = analysis.split('\n');
            const notesLine = lines.find(line => line.includes('NOTES'));
            if (notesLine) {
                const matches = notesLine.match(/Force:\s*(\d+)\/10,\s*Cohérence:\s*(\d+)\/10,\s*Impact:\s*(\d+)\/10/);
                if (matches) {
                    return {
                        force: parseInt(matches[1]),
                        coherence: parseInt(matches[2]),
                        impact: parseInt(matches[3])
                    };
                }
            }
            return null;
        } catch (error) {
            console.error('Erreur lors du parsing des scores:', error);
            return null;
        }
    }

    // Détection de la zone grise
    detectZoneGrise(phases) {
        let auroraContradictions = 0;
        let nyxContradictions = 0;

        phases.forEach(phase => {
            const auroraText = phase.aurora.text.toLowerCase();
            const nyxText = phase.nyx.text.toLowerCase();

            // Détection de contradictions pour Aurora
            if (auroraText.includes('égoïsme') || auroraText.includes('pragmatisme') || 
                auroraText.includes('survie') || auroraText.includes('intérêt personnel')) {
                auroraContradictions++;
            }

            // Détection de contradictions pour Nyx
            if (nyxText.includes('compassion') || nyxText.includes('altruisme') || 
                nyxText.includes('bonté') || nyxText.includes('vertu')) {
                nyxContradictions++;
            }

            // Vérifier les tours supplémentaires
            if (phase.turns) {
                phase.turns.forEach(turn => {
                    const turnAuroraText = turn.aurora.text.toLowerCase();
                    const turnNyxText = turn.nyx.text.toLowerCase();

                    if (turnAuroraText.includes('égoïsme') || turnAuroraText.includes('pragmatisme')) {
                        auroraContradictions++;
                    }
                    if (turnNyxText.includes('compassion') || turnNyxText.includes('altruisme')) {
                        nyxContradictions++;
                    }
                });
            }
        });

        return auroraContradictions > 0 || nyxContradictions > 0;
    }

    // Forcer l'affichage du verdict (pour debug)
    async forceShowVerdict(debateId) {
        try {
            const debate = await this.getDebate(debateId);
            if (!debate) {
                throw new Error('Débat non trouvé');
            }

            // Si le verdict n'existe pas encore, le générer
            if (!debate.transcript.verdict) {
                console.log('🔧 Génération forcée du verdict...');
                return await this.finalizeDebate(debateId);
            }

            return {
                success: true,
                debate: debate,
                verdict: debate.transcript.verdict
            };
        } catch (error) {
            console.error('Erreur lors de l\'affichage forcé du verdict:', error);
            throw error;
        }
    }

    // Supprimer un débat
    async deleteDebate(debateId) {
        try {
            // Vérifier que le débat existe
            const debate = await this.getDebate(debateId);
            if (!debate) {
                throw new Error('Débat non trouvé');
            }

            // Supprimer de la mémoire
            this.activeDebates.delete(debateId);

            console.log(`🗑️ Débat supprimé: ${debateId} - ${debate.theme}`);

            return {
                success: true,
                message: 'Débat supprimé avec succès'
            };
        } catch (error) {
            console.error('Erreur lors de la suppression du débat:', error);
            throw error;
        }
    }
}

module.exports = new DebateController();
