# BUG HUNTER

Application web éducative interactive dédiée à Docker, Docker Hub et Kubernetes.

## Installation

```bash
npm install
npm run dev
```

L'application est disponible sur l'adresse indiquée par Vite.

## Construction

```bash
npm run build
npm run preview
```

## Tests

```bash
npm test
```

## Fonctionnalités

- contenu pédagogique issu exclusivement du chapitre 3 fourni
- quatre missions verrouillées progressivement
- modes Challenge et Training
- chronomètre, score, streak et feedback immédiat
- banque Challenge de 40 questions techniques
- banque Training distincte, avec des questions et situations différentes
- seuil de réussite centralisé à 70 %
- progrès, meilleurs scores, historique et trophées persistés dans localStorage
- tableau de bord calculé à partir des tentatives réelles
- analyse des notions à réviser
- bilan détaillé des réponses correctes et incorrectes

## Structure

- `src/App.jsx` : navigation, progression, quiz, résultats et tableau de bord
- `src/data/questions.json` : banque de questions modifiable
- `src/data/trainingQuestions.json` : banque d'entraînement distincte
- `src/styles.css` : identité visuelle et responsive design
