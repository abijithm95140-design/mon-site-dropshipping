# 🎓 Coach BTS MCO – DRCV

Un assistant IA qui t'aide à préparer ton épreuve **E4 – DRCV** (Développement de la Relation Client et Vente) du BTS MCO.

L'agent fonctionne comme un **prof de BTS** qui te corrige, te guide et te questionne sur :
- ✏️ Tes **fiches descriptives** (les 4 CRA)
- 📎 Les **annexes** à joindre
- 🖼️ Le **plan de diaporama** pour l'oral
- 🎤 La **simulation d'entretien jury**

---

## 🚀 Démarrage rapide

### 1. Obtenir une clé API Mistral (gratuite)

1. Va sur [console.mistral.ai](https://console.mistral.ai)
2. Crée un compte (email + mot de passe)
3. Une fois connecté, va dans **API Keys** dans le menu de gauche
4. Clique sur **Create new key**, donne-lui un nom (ex: "Coach BTS")
5. **Copie la clé immédiatement** (elle ne sera plus affichée après)

> 💡 Le tier gratuit (modèle `mistral-small-latest`) est largement suffisant pour s'entraîner.

### 2. Lancer l'application

#### Option A — En local (le plus simple)
1. Télécharge ce dossier
2. Double-clique sur `index.html`
3. Ça s'ouvre dans ton navigateur, c'est parti

#### Option B — En ligne avec GitHub Pages
1. Va dans les **Settings** de ton repo GitHub
2. Section **Pages** → **Source** : choisis la branche `main` et le dossier `/ (root)`
3. Sauvegarde, GitHub te donne une URL en `https://<ton-pseudo>.github.io/mon-site-dropshipping/`
4. Tu peux y accéder depuis n'importe où

### 3. Première utilisation
1. Au premier lancement, colle ta **clé API Mistral**
2. Choisis le modèle (laisse `mistral-small-latest` pour démarrer)
3. Sélectionne la **CRA** (1, 2, 3 ou 4) sur laquelle tu veux travailler
4. Choisis un **mode** (corriger / rédiger / annexes / diaporama / jury)
5. Discute avec le prof !

---

## 📋 Les 5 modes

| Mode | À quoi ça sert |
|------|----------------|
| ✏️ **Corriger ma fiche** | Tu colles ta fiche, le prof te fait une correction structurée avec note sur 20 |
| 📝 **M'aider à rédiger** | Le prof te questionne et rédige ta fiche avec toi |
| 📎 **Conseil annexes** | Il te propose 4-6 annexes pertinentes adaptées à ta situation |
| 🖼️ **Plan diaporama** | Plan slide par slide pour ton oral de 10 min |
| 🎤 **Simulation jury** | Le prof joue le jury et te pose les vraies questions de l'oral |

> 🧠 Chaque mode + chaque CRA a son propre historique de conversation. Tu peux passer de l'un à l'autre sans perdre tes échanges.

---

## 📁 Formats de fichiers acceptés

Tu peux uploader tes fiches existantes :
- `.txt` — texte brut
- `.md` — markdown
- `.pdf` — PDF (texte extrait automatiquement)
- `.docx` — Word

---

## 🔒 Confidentialité

- Ta clé API est stockée **uniquement dans ton navigateur** (`localStorage`)
- Tes conversations sont stockées **uniquement dans ton navigateur**
- Les messages sont envoyés directement à l'API Mistral, sans serveur intermédiaire
- Si tu utilises l'app sur un ordi public, pense à cliquer sur **⚙️ Réglages** pour vider la config

---

## 🛠️ Stack technique

- **HTML / CSS / JS vanilla** (aucune dépendance à installer)
- [pdf.js](https://mozilla.github.io/pdf.js/) pour lire les PDF
- [mammoth.js](https://github.com/mwilliamson/mammoth.js) pour lire les DOCX
- [marked](https://marked.js.org/) pour le rendu Markdown
- API [Mistral](https://docs.mistral.ai/) pour l'IA

---

## 🆘 Problèmes courants

**"Clé API invalide"**  
Va dans `⚙️ Réglages` (en bas de la sidebar) et recolle ta clé.

**"Trop de requêtes"**  
Le tier gratuit a une limite : attends 30 secondes et réessaie.

**Le PDF n'est pas lu correctement**  
Si c'est un PDF scanné (image), pdf.js ne peut pas extraire le texte. Tape ton contenu directement dans le chat.

**Le prof donne des réponses trop génériques**  
Donne-lui plus de contexte ! Nom de l'enseigne, ton poste, la situation précise, des chiffres si tu en as.

---

Bon courage pour l'oral ! 💪
