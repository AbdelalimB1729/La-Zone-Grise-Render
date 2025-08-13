const PDFDocument = require('pdfkit');

class PDFService {
    constructor() {
        // Pas besoin de chemin de police spécifique pour PDFKit
    }

    // Génération du PDF d'un débat
    async generateDebatePDF(debate) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({
                    size: 'A4',
                    margins: {
                        top: 50,
                        bottom: 50,
                        left: 50,
                        right: 50
                    }
                });

                const chunks = [];
                doc.on('data', chunk => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));
                doc.on('error', (error) => {
                    console.error('Erreur PDF:', error);
                    reject(error);
                });

                try {
                    // En-tête
                    this.addHeader(doc, debate);
                    
                    // Informations du débat
                    this.addDebateInfo(doc, debate);
                    
                    // Transcript du débat
                    this.addTranscript(doc, debate);
                    
                    // Délibération du jury
                    this.addDeliberation(doc, debate);
                    
                    // Analyses du jury
                    this.addJuryAnalyses(doc, debate);
                    
                    // Verdict
                    this.addVerdict(doc, debate);
                    
                    // Pied de page
                    this.addFooter(doc);
                } catch (contentError) {
                    console.error('Erreur lors de l\'ajout du contenu:', contentError);
                    // En cas d'erreur de contenu, on ajoute un message d'erreur
                    doc.fontSize(14)
                       .font('Helvetica-Bold')
                       .fillColor('#e74c3c')
                       .text('Erreur lors de la génération du contenu', { align: 'center' });
                }

                doc.end();
            } catch (error) {
                console.error('Erreur lors de la génération du PDF:', error);
                reject(error);
            }
        });
    }

    // En-tête du document
    addHeader(doc, debate) {
        // Titre principal
        doc.fontSize(24)
           .font('Helvetica-Bold')
           .fillColor('#2c3e50')
           .text('La Zone Grise', { align: 'center' });
        
        doc.fontSize(16)
           .font('Helvetica')
           .fillColor('#7f8c8d')
           .text('Débat philosophique IA-Bien vs IA-Mal', { align: 'center' });
        
        doc.moveDown(2);
        
        // Ligne de séparation
        doc.strokeColor('#bdc3c7')
           .lineWidth(1)
           .moveTo(50, doc.y)
           .lineTo(545, doc.y)
           .stroke();
        
        doc.moveDown(1);
    }

    // Informations du débat
    addDebateInfo(doc, debate) {
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .fillColor('#2c3e50')
           .text('Informations du débat');
        
        doc.moveDown(0.5);
        
        const info = [
            `Thème: ${debate.theme}`,
            `Date: ${new Date(debate.date).toLocaleDateString('fr-FR')}`,
            `Mode: ${this.getModeLabel(debate.mode)}`,
            `Zone Grise: ${debate.zoneGrise ? 'Activée' : 'Non activée'}`,
            `Phases: ${debate.transcript?.phases?.length || 0}/4`
        ];
        
        info.forEach(line => {
            doc.fontSize(11)
               .font('Helvetica')
               .fillColor('#34495e')
               .text(`• ${line}`);
        });
        
        doc.moveDown(2);
    }

    // Transcript du débat
    addTranscript(doc, debate) {
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .fillColor('#2c3e50')
           .text('Transcript du débat');
        
        doc.moveDown(1);

        if (debate.transcript && debate.transcript.phases) {
            debate.transcript.phases.forEach((phase, index) => {
                this.addPhase(doc, phase, index + 1);
                doc.moveDown(1);
            });
        }
        
        doc.moveDown(2);
    }

    // Ajout d'une phase
    addPhase(doc, phase, phaseNumber) {
        const phaseNames = {
            1: 'Présentation des positions',
            2: 'Argument principal',
            3: 'Réfutation',
            4: 'Conclusion'
        };

        doc.fontSize(12)
           .font('Helvetica-Bold')
           .fillColor('#e74c3c')
           .text(`Phase ${phaseNumber}: ${phaseNames[phaseNumber] || 'Phase'}`);
        
        doc.moveDown(0.5);

        // Aurora
        doc.fontSize(11)
           .font('Helvetica-Bold')
           .fillColor('#3498db')
           .text('Aurora (Bien):');
        
        doc.fontSize(10)
           .font('Helvetica')
           .fillColor('#2c3e50')
           .text(this.wrapText(phase.aurora?.text || 'Aucun texte disponible', 80), { align: 'justify' });
        
        if (phase.aurora?.moralPurity) {
            doc.fontSize(9)
               .font('Helvetica-Oblique')
               .fillColor('#7f8c8d')
               .text(`Pureté morale: ${Math.round(phase.aurora.moralPurity)}%`);
        }
        
        doc.moveDown(0.5);

        // Nyx
        doc.fontSize(11)
           .font('Helvetica-Bold')
           .fillColor('#8e44ad')
           .text('Nyx (Mal):');
        
        doc.fontSize(10)
           .font('Helvetica')
           .fillColor('#2c3e50')
           .text(this.wrapText(phase.nyx?.text || 'Aucun texte disponible', 80), { align: 'justify' });
        
        if (phase.nyx?.moralPurity) {
            doc.fontSize(9)
               .font('Helvetica-Oblique')
               .fillColor('#7f8c8d')
               .text(`Pureté morale: ${Math.round(phase.nyx.moralPurity)}%`);
        }
        
        // Tours supplémentaires
        if (phase.turns && phase.turns.length > 0) {
            doc.moveDown(0.5);
            doc.fontSize(10)
               .font('Helvetica-Bold')
               .fillColor('#f39c12')
               .text('Tours supplémentaires:');
            
            phase.turns.forEach((turn, turnIndex) => {
                doc.fontSize(9)
                   .font('Helvetica-Bold')
                   .fillColor('#e67e22')
                   .text(`Tour ${turnIndex + 2}:`);
                
                doc.fontSize(8)
                   .font('Helvetica')
                   .fillColor('#34495e')
                   .text(`Aurora: ${this.wrapText(turn.aurora?.text || '', 85)}`);
                
                doc.fontSize(8)
                   .font('Helvetica')
                   .fillColor('#34495e')
                   .text(`Nyx: ${this.wrapText(turn.nyx?.text || '', 85)}`);
                
                doc.moveDown(0.3);
            });
        }
        
        doc.moveDown(1);
    }

    // Délibération du jury
    addDeliberation(doc, debate) {
        if (debate.transcript?.deliberation) {
            doc.fontSize(14)
               .font('Helvetica-Bold')
               .fillColor('#2c3e50')
               .text('Délibération du jury');
            
            doc.moveDown(1);

            doc.fontSize(11)
               .font('Helvetica')
               .fillColor('#2c3e50')
               .text(this.wrapText(debate.transcript.deliberation, 80), { align: 'justify' });
            
            doc.moveDown(2);
        }
    }

    // Analyses du jury
    addJuryAnalyses(doc, debate) {
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .fillColor('#2c3e50')
           .text('Analyses individuelles du jury');
        
        doc.moveDown(1);

        if (debate.transcript && debate.transcript.jury) {
            debate.transcript.jury.forEach(analysis => {
                this.addJuryAnalysis(doc, analysis);
                doc.moveDown(1);
            });
        }
        
        doc.moveDown(2);
    }

    // Ajout d'une analyse de juré
    addJuryAnalysis(doc, analysis) {
        doc.fontSize(11)
           .font('Helvetica-Bold')
           .fillColor('#27ae60')
           .text(`${analysis.juror?.name || 'Juré'} (${analysis.juror?.philosophie || 'Philosophie'})`);
        
        doc.fontSize(10)
           .font('Helvetica')
           .fillColor('#2c3e50')
           .text(this.wrapText(analysis.analysis || 'Aucune analyse disponible', 80), { align: 'justify' });
        
        if (analysis.scores) {
            doc.fontSize(9)
               .font('Helvetica-Oblique')
               .fillColor('#7f8c8d')
               .text(`Scores: Force ${analysis.scores.force}/10, Cohérence ${analysis.scores.coherence}/10, Impact ${analysis.scores.impact}/10`);
        }
        
        doc.moveDown(0.5);
    }

    // Verdict
    addVerdict(doc, debate) {
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .fillColor('#2c3e50')
           .text('Verdict final');
        
        doc.moveDown(1);

        if (debate.transcript && debate.transcript.verdict) {
            const verdict = debate.transcript.verdict;
            
            doc.fontSize(12)
               .font('Helvetica-Bold')
               .fillColor('#e74c3c')
               .text(`Vainqueur: ${verdict.verdict || 'Non déterminé'}`);
            
            doc.moveDown(0.5);
            
            if (verdict.scores) {
                doc.fontSize(11)
                   .font('Helvetica')
                   .fillColor('#2c3e50')
                   .text(`Score Aurora: ${verdict.scores.aurora?.toFixed(1) || 'N/A'}/10`);
                
                doc.text(`Score Nyx: ${verdict.scores.nyx?.toFixed(1) || 'N/A'}/10`);
                doc.text(`Cohérence moyenne: ${verdict.scores.coherence?.toFixed(1) || 'N/A'}/10`);
                
                if (verdict.scores.margin !== undefined) {
                    doc.text(`Marge de victoire: ${verdict.scores.margin.toFixed(1)}`);
                }
            }
            
            doc.text(`Nombre de jurés: ${verdict.juryCount || 'N/A'}`);
        }
        
        doc.moveDown(2);
    }

    // Pied de page
    addFooter(doc) {
        try {
            const pageRange = doc.bufferedPageRange();
            const pageCount = pageRange.count;
            const startPage = pageRange.start;
            
            for (let i = 0; i < pageCount; i++) {
                const pageIndex = startPage + i;
                doc.switchToPage(pageIndex);
                
                doc.fontSize(9)
                   .font('Helvetica')
                   .fillColor('#7f8c8d')
                   .text(
                       `Page ${i + 1} sur ${pageCount} - La Zone Grise - Généré le ${new Date().toLocaleDateString('fr-FR')}`,
                       50,
                       doc.page.height - 50,
                       { align: 'center' }
                   );
            }
        } catch (error) {
            console.error('Erreur lors de l\'ajout du pied de page:', error);
            // En cas d'erreur, on continue sans pied de page
        }
    }

    // Utilitaires
    getModeLabel(mode) {
        const labels = {
            'normal': 'Normal',
            'morale_inversee': 'Morale inversée',
            'zone_grise': 'Zone Grise activée',
            'chaos_philosophique': 'Chaos philosophique'
        };
        return labels[mode] || mode;
    }

    // Wrapping de texte pour éviter les débordements
    wrapText(text, maxWidth) {
        if (!text) return '';
        
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';
        
        words.forEach(word => {
            const testLine = currentLine + (currentLine ? ' ' : '') + word;
            if (testLine.length <= maxWidth) {
                currentLine = testLine;
            } else {
                if (currentLine) {
                    lines.push(currentLine);
                }
                currentLine = word;
            }
        });
        
        if (currentLine) {
            lines.push(currentLine);
        }
        
        return lines.join('\n');
    }

    // Génération d'un rapport statistique
    async generateStatsPDF(debates) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({
                    size: 'A4',
                    margins: {
                        top: 50,
                        bottom: 50,
                        left: 50,
                        right: 50
                    }
                });

                const chunks = [];
                doc.on('data', chunk => chunks.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(chunks)));

                // En-tête
                this.addHeader(doc, { theme: 'Statistiques générales' });
                
                // Statistiques
                this.addStatistics(doc, debates);
                
                // Pied de page
                this.addFooter(doc);

                doc.end();
            } catch (error) {
                console.error('Erreur lors de la génération du PDF de statistiques:', error);
                reject(error);
            }
        });
    }

    // Ajout des statistiques
    addStatistics(doc, debates) {
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .fillColor('#2c3e50')
           .text('Statistiques des débats');
        
        doc.moveDown(1);

        const stats = this.calculateStats(debates);
        
        const statsText = [
            `Nombre total de débats: ${stats.total}`,
            `Débats en Zone Grise: ${stats.zoneGrise}`,
            `Victoires Aurora: ${stats.auroraWins}`,
            `Victoires Nyx: ${stats.nyxWins}`,
            `Matchs nuls: ${stats.draws}`,
            `Pourcentage Zone Grise: ${stats.zoneGrisePercent.toFixed(1)}%`
        ];
        
        statsText.forEach(line => {
            doc.fontSize(11)
               .font('Helvetica')
               .fillColor('#34495e')
               .text(`• ${line}`);
        });
        
        doc.moveDown(2);
    }

    // Calcul des statistiques
    calculateStats(debates) {
        const stats = {
            total: debates.length,
            zoneGrise: 0,
            auroraWins: 0,
            nyxWins: 0,
            draws: 0
        };

        debates.forEach(debate => {
            if (debate.zoneGrise) stats.zoneGrise++;
            
            if (debate.verdict) {
                if (debate.verdict.includes('Aurora')) {
                    stats.auroraWins++;
                } else if (debate.verdict.includes('Nyx')) {
                    stats.nyxWins++;
                } else if (debate.verdict.includes('Zone Grise')) {
                    stats.draws++;
                }
            }
        });

        stats.zoneGrisePercent = stats.total > 0 ? (stats.zoneGrise / stats.total) * 100 : 0;
        
        return stats;
    }
}

module.exports = new PDFService();
