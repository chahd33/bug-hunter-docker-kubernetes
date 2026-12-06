# 🐞 Bug Hunter

### Apprendre Docker, Docker Hub et Kubernetes à travers des défis interactifs

## 📌 Présentation du projet

**Bug Hunter** est une application web éducative interactive conçue pour faciliter l'apprentissage de Docker, Docker Hub et Kubernetes à travers des défis techniques et des missions progressives.

L'application propose une expérience d'apprentissage ludique basée sur des quiz, des mises en situation, des retours immédiats et un suivi des performances.

L'objectif est de permettre aux apprenants de consolider leurs connaissances des concepts fondamentaux de la conteneurisation et de l'orchestration des conteneurs.

## ✨ Fonctionnalités principales

- **Missions progressives :** quatre missions débloquées progressivement selon la progression de l'utilisateur.
- **Mode Challenge :** tester ses connaissances à travers des questions techniques.
- **Mode Training :** s'entraîner avec une banque de questions distincte.
- **Apprentissage interactif :** recevoir un feedback immédiat après chaque réponse.
- **Système de score :** suivre les scores, les séries de bonnes réponses et le temps écoulé.
- **Suivi de progression :** conserver les progrès, les meilleurs scores et l'historique des tentatives.
- **Système de trophées :** débloquer des récompenses selon les performances.
- **Tableau de bord :** visualiser les résultats et identifier les notions à améliorer.
- **Bilan détaillé :** consulter les réponses correctes et incorrectes.

## 🛠️ Technologies utilisées

| Technologie | Utilisation |
|---|---|
| React 19 | Développement de l'interface utilisateur |
| JavaScript | Logique de l'application |
| Vite | Environnement de développement et de compilation |
| CSS | Mise en forme et design responsive |
| Docker | Conteneurisation de l'application |
| Nginx | Serveur web de production |
| Docker Hub | Hébergement de l'image Docker |
| Kubernetes | Orchestration des conteneurs |
| Killercoda | Environnement de test Kubernetes |

## 📁 Structure du projet

```text
bug-hunter/
│
├── src/
│   ├── data/
│   │   ├── questions.json
│   │   └── trainingQuestions.json
│   │
│   ├── App.jsx
│   ├── gameLogic.js
│   ├── gameLogic.test.js
│   ├── main.jsx
│   └── styles.css
│
├── Dockerfile
├── .dockerignore
├── .gitignore
├── package.json
├── package-lock.json
├── index.html
└── README.md
└── Guide_Docker_Kubernetes_Killercoda.pdf

```

## 💻 Installation et exécution en local

### Prérequis

- Node.js
- npm

### 1. Cloner le repository

```bash
git clone https://github.com/chahd33/bug-hunter-docker-kubernetes.git
```

### 2. Accéder au dossier du projet

```bash
cd bug-hunter-docker-kubernetes
```

### 3. Installer les dépendances

```bash
npm install
```

### 4. Lancer l'application

```bash
npm run dev
```

L'application est accessible à l'adresse locale indiquée par Vite dans le terminal.

## 🐳 Conteneurisation avec Docker

L'application est conteneurisée à l'aide d'un **Dockerfile multi-stage**.

Deux étapes sont utilisées :

- **Étape de construction :** Node.js installe les dépendances et génère la version optimisée de l'application.
- **Étape de production :** Nginx sert les fichiers statiques générés.

### 1. Construire l'image Docker

```bash
docker build -t bug-hunter:1.0 .
```

### 2. Créer et démarrer un conteneur

```bash
docker run -d -p 8080:80 --name bug-hunter-container bug-hunter:1.0
```

### 3. Accéder à l'application

Ouvrir dans le navigateur :

```text
http://localhost:8080
```

### 4. Vérifier le conteneur

```bash
docker ps
```

### 5. Arrêter le conteneur

```bash
docker stop bug-hunter-container
```

## 📦 Publication sur Docker Hub

L'image Docker de l'application est publiée sur Docker Hub.

**Lien Docker Hub :** https://hub.docker.com/repository/docker/chahd2006/bug-hunter

Pour télécharger l'image :

```bash
docker pull chahd2006/bug-hunter:1.0
```

Pour lancer un conteneur à partir de cette image :

```bash
docker run -d -p 8080:80 chahd2006/bug-hunter:1.0
```

## ☸️ Déploiement avec Kubernetes

L'application a été déployée et testée dans un environnement Kubernetes à l'aide de **Killercoda**, une plateforme interactive permettant de pratiquer Kubernetes directement depuis un navigateur.

Les principales opérations réalisées :

- Création d'un Deployment Kubernetes.
- Gestion des Pods exécutant l'application.
- Exposition de l'application à travers un Service Kubernetes.
- Configuration des ressources Kubernetes à l'aide de fichiers YAML.
- Vérification du déploiement et du fonctionnement de l'application.

### Ressources Kubernetes utilisées

| Ressource | Rôle |
|---|---|
| Deployment | Gérer les réplicas de l'application |
| Pod | Exécuter le conteneur de l'application |
| Service | Exposer l'application dans le cluster |

**Environnement de déploiement :** Killercoda Kubernetes Playground.

## 🧪 Tests

Exécuter les tests du projet avec :

```bash
npm test
```

## 🏗️ Compilation de l'application

Générer la version optimisée pour la production :

```bash
npm run build
```

## 🎯 Objectifs pédagogiques du projet

Ce projet a été réalisé dans le but de :

- Mettre en pratique les concepts fondamentaux de Docker et Kubernetes.
- Comprendre le processus de conteneurisation d'une application web.
- Apprendre à construire et publier une image Docker.
- Découvrir l'orchestration des conteneurs avec Kubernetes.
- Manipuler les ressources Deployments, Pods et Services.
- Associer le développement web aux pratiques fondamentales du DevOps.

## 👩‍💻 Auteur

**Chahd Belkahla**

Étudiante en 3ème année Licence en Sciences Informatiques – Génie Logiciel.

- GitHub : [@chahd33](https://github.com/chahd33)

---

🐞 **Bug Hunter – Apprendre le DevOps en pratiquant !**
