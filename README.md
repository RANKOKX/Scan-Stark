# Scan Stark — V1

Assistant visuel expérimental, au style HUD bleu/cyan, qui détecte des objets dans le navigateur. La V1 fonctionne sans compte, sans serveur applicatif et sans clé API.

## Contenu

- `index.html` — structure de l’application et chargement des bibliothèques.
- `styles.css` — interface responsive, HUD, animations et zones de sécurité iPhone.
- `app.js` — caméra, détection, suivi temporel, rendu des cadres, import d’image et capture.
- `devices.js` — configuration des appareils connus et point d’extension pour un futur agent.
- `README.md` — documentation.

## Modèle IA choisi

La V1 utilise **TensorFlow.js 4.22.0 + COCO-SSD 2.2.3**, avec la variante `lite_mobilenet_v2`. COCO-SSD est un détecteur généraliste pré-entraîné sur COCO : il reconnaît notamment les personnes, véhicules, meubles, écrans, ordinateurs portables, claviers, souris et téléphones. La variante Lite MobileNet est un compromis adapté à un usage navigateur et à des appareils mobiles. Les versions sont épinglées via jsDelivr.

Le modèle est téléchargé depuis le CDN lors du premier chargement, puis l’inférence s’effectue localement dans le navigateur. Les images et vidéos de la caméra ne sont pas envoyées à un serveur. Une connexion Internet reste nécessaire pour récupérer les bibliothèques et les poids du modèle, sauf mise en cache préalable du navigateur.

## Publication sur GitHub Pages

1. Décompressez `Scan-Stark-V1.zip`.
2. Déposez les fichiers directement à la racine d’un dépôt GitHub (ou dans la branche/dossier configuré pour Pages).
3. Dans **Settings → Pages**, choisissez la branche et le dossier contenant `index.html`.
4. Attendez la publication puis ouvrez l’URL `https://…github.io/…`.

Aucune étape de compilation n’est nécessaire.

## Tester sur iPhone

1. Ouvrez l’URL GitHub Pages en **HTTPS** dans Safari.
2. Attendez l’état **« Modèle prêt »**. Le premier chargement peut prendre un peu de temps.
3. Touchez **« ACTIVER LA CAMÉRA »**, puis autorisez l’accès à la caméra.
4. Le navigateur demande idéalement la caméra arrière. Le bouton **CAMÉRA** permet de basculer entre l’avant et l’arrière.
5. Testez en portrait puis en paysage. Utilisez les contrôles pour mettre en pause, régler le seuil, masquer les étiquettes et capturer une image annotée.

La caméra nécessite un contexte sécurisé : **HTTPS ou localhost**. Un simple fichier ouvert en `file://` ne permet généralement pas l’accès caméra.

Sur ordinateur, une webcam compatible peut être utilisée. Le bouton **Tester avec une image** permet aussi d’importer une image sans activer la caméra.

## Classes reconnues

COCO-SSD détecte les classes de son jeu COCO. L’interface traduit notamment : personne, vélo, voiture, moto, bus, train, camion, bateau, feu de circulation, sac à dos, parapluie, sac à main, valise, bouteille, verre, tasse, fourchette, couteau, cuillère, bol, chaise, canapé, plante, lit, table, télévision/écran, ordinateur portable, souris, télécommande, clavier, téléphone, micro-ondes, four, grille-pain, évier, réfrigérateur, livre, horloge, ciseaux, ours en peluche et brosse à dents. Les autres classes COCO disponibles ont aussi un libellé de secours.

Une détection est une estimation visuelle avec un score de confiance, pas une identification certaine. Une personne est uniquement étiquetée **« Personne »** : aucune reconnaissance faciale ou identification de personne n’est réalisée.

## Appareils de Gabriel : limites honnêtes

Le modèle générique peut reconnaître la classe « ordinateur portable ». L’étiquette **« MacBook possible »** est une simple indication de catégorie, jamais une identification du MacBook de Gabriel. La V1 ne sait pas reconnaître précisément sa tour PC ni son MacBook.

Le panneau Appareils affiche :
- Tour PC de Gabriel — **À CONNECTER**
- MacBook de Gabriel — **À CONNECTER**

Ces statuts ne sont pas simulés. Les états réels ONLINE/OFFLINE, le processeur, la RAM et la batterie nécessiteront un mini-agent installé et configuré sur chaque appareil, avec un protocole d’échange sécurisé. La structure de `devices.js` prépare ce branchement sans prétendre qu’il existe déjà.

## Limites de la V1

- Détection générique COCO-SSD : elle ne reconnaît pas un modèle précis d’appareil, une marque ou un propriétaire.
- COCO-SSD ne connaît que ses classes pré-entraînées ; il ne détectera pas tout objet possible.
- Les performances dépendent du navigateur, du téléphone, de la lumière et de la taille des objets. Le nombre FPS affiché est une mesure de la durée réelle des inférences récentes, pas une garantie de fluidité vidéo.
- Les bibliothèques et le modèle sont servis par CDN. Sans réseau au premier chargement, le moteur IA ne sera pas disponible.
- La V1 ne comprend ni mini-agent, ni caméra externe réseau, ni télémétrie d’appareils.
- Le comportement exact de Safari iOS, les autorisations caméra et le plein écran doivent être validés sur le téléphone réel.

## Vérifications et tests à effectuer

Vérifications de cohérence prévues dans cette livraison :
- séparation HTML/CSS/JavaScript et chemins relatifs compatibles GitHub Pages ;
- versions CDN explicitement épinglées ;
- suivi sans inférences simultanées ;
- calcul des cadres qui reproduit `object-fit: cover` : facteur `max(viewport/source)` et décalage de recadrage centré ;
- canvas dimensionné en pixels physiques avec `devicePixelRatio` (plafonné pour limiter la charge) ;
- arrêt des pistes caméra lors d’un changement de caméra ou du retour à l’accueil.

Je n’ai pas exécuté cette application sur un véritable iPhone 14 dans cette livraison. Gabriel devra tester l’autorisation caméra, la fluidité, le cadrage en portrait/paysage, le changement de caméra et le téléchargement de capture sur son appareil. Les performances réelles ne peuvent pas être garanties par une vérification statique.

## Prochaines étapes prévues

1. Mini-agent local authentifié pour les statuts et la télémétrie des appareils.
2. Constitution d’un jeu d’images et apprentissage/ajustement pour distinguer précisément la tour PC et le MacBook de Gabriel.
3. Ajout de plusieurs sources caméra et de caméras externes, avec gestion explicite des permissions.
4. Mise en cache contrôlée des bibliothèques et poids du modèle pour un usage hors-ligne après premier téléchargement.
