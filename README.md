# La Zone Grise - Débat philosophique IA-Bien vs IA-Mal

Une application web immersive où deux intelligences artificielles s'affrontent sur des thèmes philosophiques profonds. Aurora, incarnation du Bien, et Nyx, avatar du Mal, vous feront questionner les fondements de la morale.

## 🚀 Déploiement sur Render

Cette version a été simplifiée pour le déploiement sur Render avec les fonctionnalités suivantes :

### ✅ Fonctionnalités conservées
- **Débats philosophiques** : Aurora vs Nyx sur des thèmes variés
- **Système de jury IA** : 5 jurés philosophiques (stoïcien, utilitariste, nihiliste, mystique, pragmatique)
- **Modes de débat** : Normal, Morale inversée, Zone Grise, Chaos philosophique
- **Export PDF** : Génération de rapports détaillés des débats
- **Interface moderne** : Design responsive et animations fluides

### ❌ Fonctionnalités supprimées
- **Base de données** : Suppression complète de SQLite
- **Persistance** : Les débats ne sont conservés qu'en mémoire
- **Historique** : Suppression complète de la fonctionnalité d'historique
- **Système de votes** : Suppression des votes manuels du jury

### 📋 Configuration Render

1. **Créez un nouveau Web Service** sur Render
2. **Connectez votre repository GitHub**
3. **Configuration du build** :
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
   - **Environment** : Node

4. **Variables d'environnement** :
   ```
   OPENROUTER_API_KEY=votre_clé_api_openrouter
   PORT=10000
   ```

### 🔧 Configuration locale

1. **Installation des dépendances** :
   ```bash
   npm install
   ```

2. **Configuration de l'API** :
   - Obtenez une clé API gratuite sur [OpenRouter](https://openrouter.ai/)
   - Créez un fichier `.env` avec :
     ```
     OPENROUTER_API_KEY=votre_clé_api
     ```

3. **Démarrage** :
   ```bash
   npm start
   ```

### 🎭 Utilisation

1. **Accueil** : Choisissez de commencer un nouveau débat
2. **Sélection du thème** : Parmi 8 thèmes philosophiques prédéfinis
3. **Mode de débat** : Normal, Morale inversée, Zone Grise, ou Chaos philosophique
4. **Suivi du débat** : 4 phases avec possibilité de tours supplémentaires
5. **Délibération** : Le jury IA analyse et délibère automatiquement
6. **Verdict** : Résultat final avec scores détaillés
7. **Export** : Téléchargement du débat en PDF

### 🏗️ Architecture

```
├── app.js                 # Serveur Express principal
├── controllers/
│   └── debateController.js # Logique des débats (mémoire uniquement)
├── services/
│   ├── aiService.js       # Service IA (OpenRouter)
│   └── pdfService.js      # Génération PDF
├── views/
│   ├── index.ejs          # Page d'accueil
│   ├── new-debate.ejs     # Création de débat
│   ├── debate.ejs         # Interface de débat
│   └── error.ejs          # Page d'erreur
└── package.json           # Dépendances
```

### 🔑 API OpenRouter

L'application utilise OpenRouter pour accéder à des modèles de langage gratuits :
- Mistral 7B Instruct
- Google Gemma 7B
- Meta Llama 2 7B Chat
- Microsoft Phi-2

### 📊 Limitations

- **Pas de persistance** : Les débats sont perdus au redémarrage
- **Mémoire uniquement** : Limitation du nombre de débats simultanés
- **Dépendance API** : Nécessite une connexion internet pour les débats

### 🎯 Fonctionnalités clés

- **Débats immersifs** : Interface moderne avec animations
- **Jury philosophique** : 5 IA spécialisées dans différentes philosophies
- **Zone Grise** : Mode où les IA adoptent temporairement des arguments opposés
- **Export PDF** : Rapports détaillés avec transcript complet
- **Design responsive** : Compatible mobile et desktop

### 🚀 Démarrage rapide

```bash
# Cloner le repository
git clone <votre-repo>

# Installer les dépendances
npm install

# Configurer l'API key
echo "OPENROUTER_API_KEY=votre_clé" > .env

# Démarrer l'application
npm start
```

L'application sera accessible sur `http://localhost:3000`

---

**Note** : Cette version est optimisée pour le déploiement sur Render. Pour une version avec persistance, considérez l'ajout d'une base de données externe comme PostgreSQL ou MongoDB.
