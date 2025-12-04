# API Avancée – Authentification Utilisateur & Gestion de Produits
-- Mr Scolari

## 📌 Description

API REST construite avec Express.js, intégrant un système complet d'authentification JWT, une gestion avancée des utilisateurs et un catalogue de produits avec pagination, filtrage et tri.

## 🚀 Fonctionnalités

- 🔐 Authentification & inscription utilisateur
- 🔑 Access & Refresh Tokens (JWT)
- 🛡️ Routes protégées via middleware
- 📦 Catalogue produits : pagination, tri, filtres, sélection de champs, inclusion (category)
- 🗄️ Base de données MySQL
- 🔒 Hachage des mots de passe (bcryptjs)

## 📥 Installation

### Prérequis

- Node.js 14+
- MySQL
- npm

### Étapes

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd TP_API-AVANCE
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Créer un fichier .env**
   ```env
   PORT=3000
   HOSTNAME=127.0.0.1
   NODE_ENV=development

   DB_HOST=localhost
   DB_PORT=3306
   DB_DATABASE=tp_api_db_avance
   DB_USER=root
   DB_PASSWORD=your_password
   ```

4. **Créer la base de données et les tables**
   ```sql
   CREATE DATABASE tp_api_db_avance;
   USE tp_api_db_avance;

   CREATE TABLE users (
       id INT AUTO_INCREMENT PRIMARY KEY,
       email VARCHAR(255) UNIQUE NOT NULL,
       username VARCHAR(100),
       password_hash VARCHAR(255) NOT NULL,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );

   CREATE TABLE refresh_tokens (
       id INT AUTO_INCREMENT PRIMARY KEY,
       token VARCHAR(500) NOT NULL,
       user_id INT NOT NULL,
       expires_at DATETIME,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
   );

   CREATE TABLE category (
       id INT AUTO_INCREMENT PRIMARY KEY,
       name VARCHAR(100) NOT NULL
   );

   CREATE TABLE product (
       id INT AUTO_INCREMENT PRIMARY KEY,
       name VARCHAR(255) NOT NULL,
       price DECIMAL(10,2) NOT NULL,
       stock INT DEFAULT 0,
       category_id INT,
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       FOREIGN KEY (category_id) REFERENCES category(id)
   );

   -- Données de test
   INSERT INTO category (name) VALUES ('Electronics'), ('Clothing'), ('Books');

   INSERT INTO product (name, price, stock, category_id) VALUES
   ('Laptop', 999.99, 10, 1),
   ('Smartphone', 599.99, 25, 1),
   ('T-Shirt', 19.99, 50, 2),
   ('Jeans', 79.99, 30, 2),
   ('Programming Book', 49.99, 15, 3);
   ```

5. **Lancer l'API**
   ```bash
   npm run dev
   ```

## 📚 Guide de Test de l'API

### URL de Base
```
http://127.0.0.1:3000/api
```

### 🩺 1. Vérification de Santé
```http
GET http://127.0.0.1:3000/api/ping
```

### 👤 2. Authentification

#### Inscription
```http
POST http://127.0.0.1:3000/api/register
```
**Headers :**
- Content-Type: application/json

**Body (raw/JSON) :**
```json
{
  "email": "test@example.com",
  "password": "password123",
  "username": "testuser"
}
```


#### Connexion (Récupération des tokens)
```http
POST http://127.0.0.1:3000/api/login
```
**Headers :**
- Content-Type: application/json

**Body (raw/JSON) :**
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```


#### Profil utilisateur
```http
GET http://127.0.0.1:3000/api/profile
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN

### 📦 3. API Produits

#### Liste des produits
```http
GET http://127.0.0.1:3000/api/products
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN


#### Pagination
```http
GET http://127.0.0.1:3000/api/products?page=1&limit=5
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN


#### Tri
```http
GET http://127.0.0.1:3000/api/products?sort=-price
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN


#### Filtres
```http
GET http://127.0.0.1:3000/api/products?category=1&price_gt=50
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN


#### Sélection de champs
```http
GET http://127.0.0.1:3000/api/products?fields=id,name,price
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN


#### Relations (Inclusion de catégorie)
```http
GET http://127.0.0.1:3000/api/products?include=category
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN


#### Produit individuel
```http
GET http://127.0.0.1:3000/api/products/1
```
**Headers :**
- Authorization: Bearer YOUR_ACCESS_TOKEN


### 🔄 4. Gestion des Tokens

#### Actualisation du token
```http
POST http://127.0.0.1:3000/api/token
```
**Headers :**
- Content-Type: application/json

**Body (raw/JSON) :**
```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```


#### Déconnexion
```http
POST http://127.0.0.1:3000/api/logout
```
**Headers :**
- Content-Type: application/json

**Body (raw/JSON) :**
```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

## 🛠️ Structure du Projet

```
TP_API-AVANCE/
├── routes/
├── middlewares/
├── models/
├── config/
├── .env
├── package.json
└── README.md
```

## 👤 Auteur

**Amadou Diop**  
LinkedIn : [https://www.linkedin.com/in/amadou-diop-3a5258316/](https://www.linkedin.com/in/amadou-diop-3a5258316/)