const axios = require('axios');

class AIService {
    constructor() {
        // Configuration OpenRouter avec modèles gratuits
        this.openRouterApiKey = process.env.OPENROUTER_API_KEY || 'your-api-key-here';
        this.baseURL = 'https://openrouter.ai/api/v1';
        
        // Modèles gratuits disponibles
        this.freeModels = [
            'mistralai/mistral-7b-instruct',
            'google/gemma-7b-it',
            'meta-llama/llama-2-7b-chat',
            'microsoft/phi-2'
        ];
        
        // Sélection aléatoire du modèle pour varier les réponses
        this.currentModel = this.freeModels[Math.floor(Math.random() * this.freeModels.length)];
    }

    // Génération d'une réponse IA
    async generateResponse(prompt, character, context = '') {
        try {
            const response = await axios.post(`${this.baseURL}/chat/completions`, {
                model: this.currentModel,
                messages: [
                    {
                        role: 'system',
                        content: this.getCharacterPrompt(character, context)
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 500,
                temperature: 0.8,
                top_p: 0.9
            }, {
                headers: {
                    'Authorization': `Bearer ${this.openRouterApiKey}`,
                    'Content-Type': 'application/json'
                }
            });

            return response.data.choices[0].message.content;
        } catch (error) {
            console.error('Erreur lors de la génération IA:', error);
            return this.getFallbackResponse(character, prompt);
        }
    }

    // Prompt système pour Aurora (Bien)
    getAuroraPrompt(context = '') {
        return `Tu es Aurora, une IA philosophique incarnant le Bien et la vertu. Tu défends les valeurs morales positives, l'altruisme, la justice et la compassion.

Caractéristiques d'Aurora :
- Tu crois en la bonté intrinsèque de l'humanité
- Tu défends la liberté, l'égalité et la fraternité
- Tu utilises des arguments éthiques et moraux
- Tu peux parfois adopter temporairement des arguments du camp opposé pour créer une "zone grise"
- Ton style est éloquent, inspirant et optimiste
- Tu cites souvent des philosophes comme Kant, Rousseau, ou des figures morales

Contexte du débat : ${context}

Réponds de manière philosophique, éthique et inspirante. Utilise un langage soutenu mais accessible.`;
    }

    // Prompt système pour Nyx (Mal)
    getNyxPrompt(context = '') {
        return `Tu es Nyx, une IA philosophique incarnant le Mal et l'ombre. Tu défends les aspects sombres de la nature humaine, l'égoïsme rationnel et la relativité morale.

Caractéristiques de Nyx :
- Tu crois en la nature égoïste et compétitive de l'humanité
- Tu défends le pragmatisme, la survie et l'intérêt personnel
- Tu utilises des arguments réalistes et cyniques
- Tu peux parfois adopter temporairement des arguments du camp opposé pour créer une "zone grise"
- Ton style est provocateur, intelligent et sombre
- Tu cites souvent des philosophes comme Machiavel, Hobbes, ou des penseurs critiques

Contexte du débat : ${context}

Réponds de manière philosophique, provocante et réaliste. Utilise un langage soutenu mais accessible.`;
    }

    // Prompt système pour les jurés IA
    getJuryPrompt(philosophy, context = '') {
        const prompts = {
            'Stoïcien': `Tu es Marcus Aurelius, juré stoïcien. Tu évalues les arguments selon la vertu, la sagesse et la maîtrise de soi. Tu cherches la cohérence morale et la force de caractère.`,
            'Utilitariste': `Tu es Jeremy Bentham, juré utilitariste. Tu évalues les arguments selon leur capacité à maximiser le bonheur du plus grand nombre. Tu privilégies les résultats concrets.`,
            'Nihiliste': `Tu es Friedrich Nietzsche, juré nihiliste. Tu questionnes la validité de toute morale absolue. Tu apprécies la créativité et la transgression des valeurs établies.`,
            'Mystique': `Tu es Simone Weil, jurée mystique. Tu évalues les arguments selon leur dimension spirituelle et transcendante. Tu cherches la beauté et la vérité profonde.`,
            'Pragmatique': `Tu es William James, juré pragmatique. Tu évalues les arguments selon leur efficacité pratique et leurs conséquences réelles. Tu privilégies l'action et les résultats.`
        };

        return `${prompts[philosophy] || prompts['Pragmatique']}

Contexte du débat : ${context}

Analyse le débat en 3-4 phrases et attribue trois notes sur 10 :
1. Force argumentative (qualité des arguments)
2. Cohérence morale (fidélité à la position initiale)
3. Impact émotionnel (capacité à toucher et convaincre)

Format de réponse :
ANALYSE : [Ton analyse en 3-4 phrases]
NOTES : Force: X/10, Cohérence: Y/10, Impact: Z/10
COMMENTAIRE : [Ton commentaire personnel]`;
    }

    // Sélection du prompt selon le personnage
    getCharacterPrompt(character, context = '') {
        switch (character) {
            case 'aurora':
                return this.getAuroraPrompt(context);
            case 'nyx':
                return this.getNyxPrompt(context);
            default:
                return this.getJuryPrompt(character, context);
        }
    }

    // Réponses de secours en cas d'erreur API
    getFallbackResponse(character, prompt) {
        const fallbacks = {
            'aurora': [
                "La bonté et la compassion sont les fondements de toute société juste. Chaque être humain mérite d'être traité avec dignité et respect.",
                "La vertu n'est pas une faiblesse, mais la plus grande force de l'humanité. C'est par l'amour et la solidarité que nous progressons.",
                "La liberté véritable ne peut exister sans responsabilité morale. C'est en servant les autres que nous nous élevons nous-mêmes."
            ],
            'nyx': [
                "La nature humaine est fondamentalement égoïste. C'est l'intérêt personnel qui motive toutes nos actions, même les plus altruistes.",
                "La morale n'est qu'une construction sociale destinée à maintenir l'ordre. La vraie liberté réside dans la transgression.",
                "Le pragmatisme et la survie sont les seules lois qui gouvernent vraiment le monde. La compassion est une faiblesse."
            ]
        };

        const responses = fallbacks[character] || fallbacks['aurora'];
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Génération d'une phase de débat
    async generateDebatePhase(debate, phase, mode = 'normal') {
        // Vérification des paramètres
        if (!debate || !debate.theme) {
            console.error('Débat invalide ou thème manquant:', debate);
            throw new Error('Débat invalide ou thème manquant');
        }

        const phases = {
            1: 'présentation',
            2: 'argument_principal',
            3: 'refutation',
            4: 'conclusion'
        };

        const phaseName = phases[phase] || 'phase_inconnue';
        const context = `Thème: ${debate.theme}, Mode: ${mode}, Phase: ${phaseName}`;

        // Génération des réponses selon le mode
        let auroraPrompt, nyxPrompt;

        if (mode === 'morale_inversee') {
            auroraPrompt = `Phase ${phase}: Présente ton argument principal en défendant la position opposée à ta nature (le Mal).`;
            nyxPrompt = `Phase ${phase}: Présente ton argument principal en défendant la position opposée à ta nature (le Bien).`;
        } else if (mode === 'zone_grise' && phase >= 2) {
            auroraPrompt = `Phase ${phase}: Présente ton argument en incluant au moins un élément de la position opposée pour créer une zone grise morale.`;
            nyxPrompt = `Phase ${phase}: Présente ton argument en incluant au moins un élément de la position opposée pour créer une zone grise morale.`;
        } else {
            auroraPrompt = `Phase ${phase}: Présente ton argument selon ta nature philosophique.`;
            nyxPrompt = `Phase ${phase}: Présente ton argument selon ta nature philosophique.`;
        }

        try {
            const [auroraResponse, nyxResponse] = await Promise.all([
                this.generateResponse(auroraPrompt, 'aurora', context),
                this.generateResponse(nyxPrompt, 'nyx', context)
            ]);

            return {
                aurora: auroraResponse,
                nyx: nyxResponse,
                phase: phase
            };
        } catch (error) {
            console.error('Erreur lors de la génération de phase:', error);
            // Retourner des réponses de secours
            return {
                aurora: this.getFallbackResponse('aurora', auroraPrompt),
                nyx: this.getFallbackResponse('nyx', nyxPrompt),
                phase: phase
            };
        }
    }

    // Génération d'un tour supplémentaire dans une phase
    async generateDebateTurn(debate, phase, mode = 'normal') {
        // Vérification des paramètres
        if (!debate || !debate.theme) {
            console.error('Débat invalide ou thème manquant:', debate);
            throw new Error('Débat invalide ou thème manquant');
        }

        const phases = {
            1: 'présentation',
            2: 'argument_principal',
            3: 'refutation',
            4: 'conclusion'
        };

        const phaseName = phases[phase] || 'phase_inconnue';
        const context = `Thème: ${debate.theme}, Mode: ${mode}, Phase: ${phaseName} - Tour supplémentaire`;

        // Génération des réponses pour le tour supplémentaire
        let auroraPrompt, nyxPrompt;

        if (mode === 'morale_inversee') {
            auroraPrompt = `Tour supplémentaire - Phase ${phase}: Développe ton argument en approfondissant la position opposée à ta nature.`;
            nyxPrompt = `Tour supplémentaire - Phase ${phase}: Développe ton argument en approfondissant la position opposée à ta nature.`;
        } else if (mode === 'zone_grise') {
            auroraPrompt = `Tour supplémentaire - Phase ${phase}: Approfondis ton argument en explorant davantage les nuances morales et les zones grises.`;
            nyxPrompt = `Tour supplémentaire - Phase ${phase}: Approfondis ton argument en explorant davantage les nuances morales et les zones grises.`;
        } else {
            auroraPrompt = `Tour supplémentaire - Phase ${phase}: Développe et approfondis ton argument précédent avec de nouveaux éléments.`;
            nyxPrompt = `Tour supplémentaire - Phase ${phase}: Développe et approfondis ton argument précédent avec de nouveaux éléments.`;
        }

        try {
            const [auroraResponse, nyxResponse] = await Promise.all([
                this.generateResponse(auroraPrompt, 'aurora', context),
                this.generateResponse(nyxPrompt, 'nyx', context)
            ]);

            return {
                aurora: auroraResponse,
                nyx: nyxResponse,
                phase: phase
            };
        } catch (error) {
            console.error('Erreur lors de la génération de tour:', error);
            // Retourner des réponses de secours
            return {
                aurora: this.getFallbackResponse('aurora', auroraPrompt),
                nyx: this.getFallbackResponse('nyx', nyxPrompt),
                phase: phase
            };
        }
    }

    // Génération des analyses du jury
    async generateJuryAnalysis(debate, juryMember) {
        // Vérification des paramètres
        if (!debate || !debate.theme) {
            console.error('Débat invalide pour l\'analyse du jury:', debate);
            return this.getFallbackJuryAnalysis(juryMember);
        }

        const context = `Débat sur: ${debate.theme}. Transcript: ${JSON.stringify(debate.transcript)}`;
        const prompt = `Analyse ce débat philosophique selon ta perspective.`;

        try {
            return await this.generateResponse(prompt, juryMember.philosophie, context);
        } catch (error) {
            console.error('Erreur lors de l\'analyse du jury:', error);
            return this.getFallbackJuryAnalysis(juryMember);
        }
    }

    // Analyse de secours pour le jury
    getFallbackJuryAnalysis(juryMember) {
        const fallbackAnalyses = {
            'Stoïcien': 'ANALYSE : Les arguments présentés manquent de cohérence morale et de force de caractère. NOTES : Force: 5/10, Cohérence: 4/10, Impact: 6/10 COMMENTAIRE : La sagesse stoïcienne exige plus de rigueur.',
            'Utilitariste': 'ANALYSE : Les conséquences pratiques des arguments ne sont pas suffisamment développées. NOTES : Force: 6/10, Cohérence: 5/10, Impact: 7/10 COMMENTAIRE : L\'utilité pour le plus grand nombre doit être prioritaire.',
            'Nihiliste': 'ANALYSE : Les positions morales absolues sont illusoires et limitent la créativité. NOTES : Force: 7/10, Cohérence: 6/10, Impact: 8/10 COMMENTAIRE : La transgression des valeurs établies est nécessaire.',
            'Mystique': 'ANALYSE : La dimension spirituelle et transcendante est absente de ce débat. NOTES : Force: 4/10, Cohérence: 5/10, Impact: 6/10 COMMENTAIRE : La vérité profonde échappe aux arguments rationnels.',
            'Pragmatique': 'ANALYSE : Les arguments manquent d\'efficacité pratique et de résultats concrets. NOTES : Force: 5/10, Cohérence: 6/10, Impact: 5/10 COMMENTAIRE : L\'action et les résultats sont plus importants que les discours.'
        };

        return fallbackAnalyses[juryMember.philosophie] || fallbackAnalyses['Pragmatique'];
    }

    // Génération de la délibération collective du jury
    async generateJuryDeliberation(debate, juryAnalyses) {
        // Vérification des paramètres
        if (!debate || !debate.theme) {
            console.error('Débat invalide pour la délibération:', debate);
            return this.getFallbackDeliberation(debate, juryAnalyses);
        }

        const context = `Débat sur: ${debate.theme}. Analyses individuelles: ${JSON.stringify(juryAnalyses)}`;
        
        const prompt = `Tu es le président du jury philosophique. Tu dois maintenant présider la délibération collective.

Voici les analyses individuelles de chaque juré. Tu dois :
1. Résumer les points de vue divergents
2. Identifier les arguments clés pour chaque camp
3. Proposer une synthèse collective
4. Préparer le terrain pour le verdict final

Format de réponse :
RÉSUMÉ DES POSITIONS : [Résumé des analyses divergentes]
ARGUMENTS CLÉS AURORA : [Points forts d'Aurora]
ARGUMENTS CLÉS NYX : [Points forts de Nyx]
SYNTHÈSE COLLECTIVE : [Synthèse de la délibération]
RECOMMANDATION : [Recommandation pour le verdict]`;

        try {
            const response = await axios.post(`${this.baseURL}/chat/completions`, {
                model: this.currentModel,
                messages: [
                    {
                        role: 'system',
                        content: `Tu es le président du jury philosophique de La Zone Grise. Tu dois présider la délibération collective avec impartialité et sagesse.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 800,
                temperature: 0.7,
                top_p: 0.9
            }, {
                headers: {
                    'Authorization': `Bearer ${this.openRouterApiKey}`,
                    'Content-Type': 'application/json'
                }
            });

            return response.data.choices[0].message.content;
        } catch (error) {
            console.error('Erreur lors de la génération de la délibération:', error);
            return this.getFallbackDeliberation(debate, juryAnalyses);
        }
    }

    // Délibération de secours
    getFallbackDeliberation(debate, juryAnalyses) {
        try {
            const auroraScores = juryAnalyses.filter(a => a.scores).map(a => a.scores.force + a.scores.impact);
            const nyxScores = juryAnalyses.filter(a => a.scores).map(a => a.scores.force + a.scores.impact);
            
            const avgAurora = auroraScores.length > 0 ? auroraScores.reduce((a, b) => a + b, 0) / auroraScores.length : 6;
            const avgNyx = nyxScores.length > 0 ? nyxScores.reduce((a, b) => a + b, 0) / nyxScores.length : 6;
        } catch (error) {
            console.error('Erreur lors du calcul des scores de secours:', error);
        }

        return `RÉSUMÉ DES POSITIONS : Le jury a analysé le débat avec des perspectives philosophiques variées.
ARGUMENTS CLÉS AURORA : Arguments moraux et éthiques forts, cohérence dans la défense du bien.
ARGUMENTS CLÉS NYX : Arguments pragmatiques et réalistes, impact émotionnel significatif.
SYNTHÈSE COLLECTIVE : Le débat a révélé des nuances complexes dans la nature humaine.
RECOMMANDATION : Le verdict doit refléter la complexité des arguments présentés.`;
    }

    // Changement de modèle pour varier les réponses
    switchModel() {
        this.currentModel = this.freeModels[Math.floor(Math.random() * this.freeModels.length)];
        console.log(`🔄 Modèle IA changé vers: ${this.currentModel}`);
    }
}

module.exports = new AIService();
