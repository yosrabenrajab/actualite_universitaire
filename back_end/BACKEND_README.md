# Backend - Application d'Actualités Universitaires

## Configuration

### Prérequis
- Java 17+
- Maven 3.6+
- MySQL 8.0+

### Installation

1. **Cloner/Accéder au projet**
```bash
cd back_end/back_actualite_new/back_actualite_new
```

2. **Configurer la base de données**
- Créer une base de données MySQL nommée `act_fac`
- Les tables seront créées automatiquement par Hibernate (ddl-auto=update)

3. **Configurer les propriétés** (src/main/resources/application.properties)
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/act_fac
spring.datasource.username=root
spring.datasource.password=
server.port=8090
jwt.secret=your_super_secret_key_change_this_in_production
jwt.expiration=86400000
```

4. **Compiler et démarrer**
```bash
mvn clean install
mvn spring-boot:run
```

Le serveur démarre sur `http://localhost:8090`

---

## Architecture

### Entités JPA
- **User**: Utilisateurs (VIEWER, PUBLISHER, ADMIN)
- **News**: Actualités
- **Category**: Catégories d'actualités
- **Favorite**: Favoris des utilisateurs
- **Notification**: Notifications

### Structure du projet
```
src/main/java/com/example/back_actualite_new/
├── config/           # Configuration (JWT, Security, CORS)
├── controllers/      # Contrôleurs REST
├── dto/             # Data Transfer Objects
├── entities/        # Entités JPA
├── exceptions/      # Gestion des exceptions
├── repositories/    # Interfaces JPA
└── services/        # Logique métier
```

---

## API Endpoints

### Authentification (`/api/auth`)

**POST /api/auth/signup**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "cin": "12345678",
  "email": "john@example.com",
  "password": "password123",
  "role": "VIEWER"
}
```
Réponse: Token JWT + Infos utilisateur

**POST /api/auth/login**
```json
{
  "cin": "12345678",
  "password": "password123"
}
```
Réponse: Token JWT + Infos utilisateur

**POST /api/auth/logout**
Déconnexion

---

### Actualités (`/api/news`)

**GET /api/news?page=0&size=10**
Récupère toutes les actualités (paginées)

**GET /api/news/pinned**
Récupère les actualités épinglées

**GET /api/news/most-viewed?page=0&size=10**
Récupère les actualités les plus vues

**GET /api/news/category/{categoryId}?page=0&size=10**
Récupère les actualités par catégorie

**GET /api/news/publisher/{publisherId}?page=0&size=10**
Récupère les actualités d'un éditeur

**GET /api/news/{id}**
Récupère une actualité (incrémente les vues)

**POST /api/news** (Authentifié - PUBLISHER/ADMIN)
```json
{
  "titre": "Titre de l'actualité",
  "description": "Description détaillée",
  "categoryId": 1,
  "isPinned": false,
  "fileUrl": "https://example.com/file.pdf"
}
```

**PUT /api/news/{id}** (Authentifié - Propriétaire)
Mise à jour d'une actualité

**DELETE /api/news/{id}** (Authentifié - Propriétaire)
Suppression d'une actualité

**POST /api/news/{id}/like**
Ajouter un like

**DELETE /api/news/{id}/like**
Retirer un like

---

### Catégories (`/api/categories`)

**GET /api/categories**
Récupère toutes les catégories

**GET /api/categories/{id}**
Récupère une catégorie

**POST /api/categories** (Authentifié - ADMIN)
```json
{
  "name": "Nouvelle Catégorie",
  "description": "Description"
}
```

**PUT /api/categories/{id}** (Authentifié - ADMIN)
Mise à jour d'une catégorie

**DELETE /api/categories/{id}** (Authentifié - ADMIN)
Suppression d'une catégorie

---

### Favoris (`/api/favorites`)

**GET /api/favorites?page=0&size=10** (Authentifié)
Récupère les favoris de l'utilisateur

**POST /api/favorites/{newsId}** (Authentifié)
Ajouter une actualité aux favoris

**DELETE /api/favorites/{newsId}** (Authentifié)
Retirer une actualité des favoris

**GET /api/favorites/{newsId}/check** (Authentifié)
Vérifier si une actualité est en favori

---

### Notifications (`/api/notifications`)

**GET /api/notifications?page=0&size=10** (Authentifié)
Récupère les notifications de l'utilisateur

**GET /api/notifications/unread?page=0&size=10** (Authentifié)
Récupère les notifications non lues

**GET /api/notifications/unread/list** (Authentifié)
Récupère la liste des notifications non lues

**PUT /api/notifications/{id}/read** (Authentifié)
Marquer une notification comme lue

**PUT /api/notifications/read-all** (Authentifié)
Marquer toutes les notifications comme lues

**DELETE /api/notifications/{id}** (Authentifié)
Supprimer une notification

---

### Utilisateurs (`/api/users`)

**GET /api/users/{id}**
Récupère les infos d'un utilisateur

**GET /api/users/cin/{cin}**
Récupère un utilisateur par CIN

**GET /api/users**
Récupère tous les utilisateurs

**GET /api/users/profile** (Authentifié)
Récupère le profil de l'utilisateur connecté

**PUT /api/users/{id}** (Authentifié - Propriétaire)
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com"
}
```

**PUT /api/users/{id}/deactivate** (Authentifié - Propriétaire)
Désactiver le compte

**PUT /api/users/{id}/activate** (Authentifié - ADMIN)
Activer le compte

---

## Authentification JWT

### Utilisation du Token

Ajouter le header à chaque requête authentifiée:
```
Authorization: Bearer <token>
```

### Structure du Token
```
Header: {
  "alg": "HS512",
  "typ": "JWT"
}

Payload: {
  "sub": "userId",
  "cin": "12345678",
  "role": "VIEWER",
  "iat": 1234567890,
  "exp": 1234654290
}
```

---

## Rôles et Permissions

| Rôle | Permissions |
|------|------------|
| **VIEWER** | Lire les actualités, ajouter aux favoris, lire notifications |
| **PUBLISHER** | VIEWER + Créer/Modifier/Supprimer ses actualités |
| **ADMIN** | Tous les droits |

---

## Gestion des Erreurs

Réponses d'erreur standardisées:
```json
{
  "error": "Message d'erreur",
  "timestamp": 1234567890
}
```

Codes HTTP:
- `200 OK`: Succès
- `201 Created`: Ressource créée
- `400 Bad Request`: Erreur de validation
- `401 Unauthorized`: Non authentifié
- `403 Forbidden`: Non autorisé
- `404 Not Found`: Ressource non trouvée
- `500 Internal Server Error`: Erreur serveur

---

## Notes Importantes

1. **Mot de passe**: Changer `jwt.secret` en production avec une clé forte
2. **CORS**: Configuré pour localhost et ports Expo (19000, 19001)
3. **Données initiales**: Les catégories sont insérées automatiquement via `data.sql`
4. **Pagination**: Par défaut 10 éléments par page

---

## Déploiement

Pour déployer en production:
1. Configurer les variables d'environnement
2. Utiliser une base de données sécurisée
3. Activer HTTPS
4. Configurer les CORS correctement
5. Utiliser une clé JWT forte et sécurisée
