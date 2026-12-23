# Scan Stark — V11

Version statique à publier directement sur GitHub Pages. Aucun build, aucun backend applicatif, aucun compte, aucune clé API. La caméra et les images importées sont analysées dans le navigateur ; l'application n'envoie pas de photo/vidéo à un serveur applicatif.

## Nouveautés V9 (nuit du 22 au 23 décembre 2026)

- **Distance estimée plus crédible** : taille réelle typique par classe (personne 1,70 m, laptop 36 cm de large, téléphone 16 cm…) combinée à la fraction du cadre et à un champ de vision d'environ 70° sur le long côté. Affichée sur l'étiquette, la liste, la fiche cible, le rapport et à la voix (« à quelle distance », « le plus proche »). Lissée dans le temps ; reste une estimation, pas une mesure (pas de LiDAR dans le navigateur).
- **Suivi plus stable** : association des détections sur la position prédite par la vitesse, vitesse et score lissés, zone morte anti-tremblement quand l'objet est immobile, piste conservée un peu plus longtemps en cas de perte brève.
- **Alertes objets à risque** : couteau/ciseaux (tranchant), four/grille-pain (surface possiblement chaude), sèche-cheveux/micro-ondes (chauffant) → cadre orange, bandeau d'alerte avec distance, toast + vibration (1 fois par objet / 30 s). Coupable dans le menu ou à la voix.
- **Mode nuit / contraste** (menu Caméra ou voix « mode nuit ») : image éclaircie et contrastée, HUD ambré, mémorisé. Bouton lampe torche : tentative via l'API caméra, refus honnête sur iOS Safari qui ne l'expose pas.
- **Nouvelles commandes vocales** : distance, plus proche, objet le plus cher, dangers, mode nuit/jour, torche, alertes on/off.

## Pourquoi la V2 bloquait sur iPhone

La V2 attendait MediaPipe avant d'avoir un moteur utilisable. Les tentatives s'enchaînaient : import du SDK, runtime WASM sur deux CDN, initialisation GPU, initialisation CPU, puis seulement COCO-SSD. Les budgets cumulés pouvaient dépasser plusieurs minutes et l'écran restait sur « Modèle téléchargé ».

La V3 inverse cette stratégie : **COCO-SSD Lite est chargé en premier et devient le moteur utilisable**. MediaPipe n'est plus un prérequis. Une fois COCO-SSD prêt, une amélioration MediaPipe est testée en arrière-plan, avec des délais courts et visibles. Si elle échoue, la détection COCO-SSD continue.

## Stratégie de chargement et budgets

### Phase A — modèle rapide, avant toute tentative MediaPipe

| Étape | Budget maximum |
|---|---:|
| TensorFlow.js + COCO-SSD, deux CDN essayés en parallèle, 4,2 s par CDN | 9,5 s |
| Poids COCO-SSD Lite MobileNet V2 | 13 s |
| Backend automatique TensorFlow.js (WebGL si disponible, sinon CPU) | 2,5 s |
| Inférence d'échauffement | 3 s |
| **Budget cumulé théorique avant moteur prêt** | **environ 28 s** |

TensorFlow.js sélectionne automatiquement son backend disponible : WebGL lorsque pris en charge, sinon CPU. La V3 n'ajoute pas le chargement d'un runtime WASM TensorFlow.js au démarrage. Si une étape dépasse son budget, l'application arrête le parcours et affiche une erreur actionnable avec « Réessayer ». L'import d'image reste disponible.

### Phase B — amélioration MediaPipe facultative, après que COCO-SSD fonctionne

| Étape | Budget par tentative |
|---|---:|
| Import du module MediaPipe, deux CDN | 4,2 s chacun |
| Runtime WASM, deux CDN | 4,2 s chacun |
| Initialisation du délégué GPU | 5,2 s |
| Un seul repli CPU/WebAssembly si GPU échoue | 4,5 s |
| Inférence de contrôle | 2,2 s |

Chaque sous-état est affiché et journalisé. Les deux CDN peuvent être essayés l'un après l'autre, mais le moteur rapide continue à analyser la caméra pendant ce temps. Il n'y a donc pas de blocage de l'interface ni de perte de la détection pendant l'amélioration.

Si MediaPipe ne répond pas, la préférence `coco` est mémorisée dans `localStorage` : au lancement suivant, l'application démarre directement COCO-SSD et ne retente pas MediaPipe automatiquement. L'utilisateur peut demander un nouvel essai depuis **Réglages → Réessayer MediaPipe**. Si MediaPipe réussit, la préférence `mediapipe` est mémorisée ; le lancement suivant reste néanmoins rapide (COCO-SSD d'abord), puis retente l'amélioration en arrière-plan.

Le bouton **Passer au modèle rapide** annule immédiatement l'amélioration facultative et mémorise COCO-SSD comme préférence. Lors du tout premier chargement, le moteur rapide est déjà celui qui est en cours de préparation.

## Journal de diagnostic

Le bouton **Journal diagnostic** sur l'écran d'accueil ouvre les dernières étapes, durées et erreurs. Le journal est local, limité aux 80 derniers événements et exportable par copie. Il ne contient ni image, ni vidéo, ni données personnelles de l'appareil.

Pour aider au diagnostic à distance, envoyer le contenu du journal permet de voir le CDN qui a répondu ou échoué, l'étape précise, les durées, le backend et le motif de repli.

## Fonctions conservées depuis V2

- COCO-SSD Lite MobileNet V2 comme moteur prioritaire ; MediaPipe EfficientDet-Lite0 en amélioration facultative.
- Suivi multi-objets, identifiants, interpolation, prédiction courte et hystérésis.
- NMS et seuil de confiance réglable.
- Cadres pseudo-3D, étiquettes françaises, carte centrale, objets hors champ.
- Coordonnées adaptées au `object-fit: cover` pour la caméra et `contain` pour l'image importée.
- Base locale de 80 classes COCO et base préremplie de 12 appareils.
- Statuts honnêtes « À CONNECTER » ; aucun faux état online/offline.
- Historique local des noms, heures et confiances.
- Apprentissage local optionnel MobileNet + kNN dans IndexedDB, fiches personnalisées, import/export JSON.
- Modes Éco / Équilibré / Précis, statistiques FPS et latence, capture annotée, caméra avant/arrière, pause, plein écran et import d'image.
- Interface française, safe areas, portrait et paysage.

## Publication GitHub Pages

1. Décompresser `Scan-Stark-V3.zip`.
2. Remplacer les fichiers du dépôt `RANKOKX/Scan-Stark` par les fichiers de l'archive.
3. Placer les sept fichiers à la racine du dossier publié.
4. Attendre la publication GitHub Pages.
5. Ouvrir `https://rankokx.github.io/Scan-Stark/` en HTTPS.
6. Si l'ancienne version reste visible, fermer l'onglet puis le rouvrir. Les fichiers CSS et JS portent `?v=3.0`.

Aucun npm, bundler ou build n'est nécessaire.

## Tester sur iPhone 14 Safari

1. Ouvrir le site en HTTPS et laisser COCO-SSD se charger.
2. Vérifier les sous-états et que le modèle rapide devient prêt.
3. Appuyer sur « Activer la caméra » pendant le chargement : la permission peut être demandée en parallèle.
4. Vérifier cadres, FPS et latence.
5. Attendre l'essai MediaPipe facultatif. En cas d'échec, la caméra doit continuer à fonctionner avec COCO-SSD.
6. Appuyer sur « Passer au modèle rapide » pendant l'amélioration pour l'annuler.
7. Fermer et rouvrir Safari : après un échec MediaPipe, COCO-SSD doit démarrer directement sans nouvel essai automatique.
8. Dans Réglages, demander « Réessayer MediaPipe ».
9. Tester portrait, paysage, caméra avant/arrière, import image, capture annotée et apprentissage local.
10. En cas de problème, ouvrir le journal diagnostic et copier les dernières étapes.

## Limites honnêtes

- Je n'ai pas exécuté cette V3 sur un iPhone 14 physique. Les budgets sont des limites logicielles de timeout, pas une promesse que le réseau télécharge le modèle en moins de 30 secondes dans toutes les conditions.
- Si les CDN et l'hébergement des poids sont inaccessibles, aucun modèle ne peut être téléchargé ; l'application affiche alors une erreur claire. L'image importée peut toujours être affichée localement, mais la détection nécessite que le modèle soit chargé.
- COCO-SSD détecte des catégories générales, pas l'identité exacte d'un MacBook ou d'une tour PC.
- MediaPipe GPU peut échouer sur Safari iOS ; c'est pourquoi il n'est plus requis.
- Les cadres sont des boîtes approximatives. Le volume pseudo-3D, la taille relative et la profondeur sont visuels/estimés, pas des mesures de distance.
- Le suivi n'est pas un SLAM et ne garantit pas un verrouillage parfait lors de mouvements rapides ou d'occultations.
- L'apprentissage personnalisé est expérimental. Un score de similarité n'est pas une probabilité statistique.
- Les ressources IA sont téléchargées depuis des CDN/hébergeurs de modèles. Le cache est contrôlé par le navigateur et n'est pas garanti.
- Aucun flux caméra ni fichier image n'est envoyé par l'application à un serveur applicatif. Le trafic réseau sert au chargement des bibliothèques et modèles.

## Fichiers

- `index.html` — entrée de l'application.
- `styles.css` — interface.
- `app.js` — chargement, caméra, détection et suivi.
- `objects-db.js` — base des objets.
- `devices-db.js` — base des appareils.
- `learning.js` — apprentissage local facultatif.
- `README.md` — documentation V3.

## V4 — scan approfondi

Bouton **PROFOND** dans le dock : l'image est figée puis analysée par OWL-ViT
(`Xenova/owlvit-base-patch32`, q8, ~155 Mo téléchargés une fois puis mis en cache),
un modèle à vocabulaire ouvert lancé dans un worker via Transformers.js.
Bibliothèque étendue de 165 objets (`deep-labels.js`, requêtes anglaises,
noms français) plus une recherche libre optionnelle. Analyse locale,
quelques secondes, scores naturellement plus bas qu'en mode direct.
Le mode direct COCO-SSD (80 objets, temps réel) reste inchangé.

## V5 — interface téléphone simplifiée

Dock réduit à 4 actions (Pause, Profond, Photo, Menu), menu unique en feuille
basse regroupant toutes les fonctions (scan, apprentissage, bases, historique,
caméra, réglages, diagnostic), panneaux latéraux masqués sur mobile au profit
d'une carte cible compacte et d'un bouton « Objets détectés ». Aucune fonction
supprimée.

## V6 — assistant vocal local

Bouton **VOIX** dans le dock : reconnaissance vocale française du navigateur
(Web Speech API, dictée Apple sur iOS) et réponses parlées avec la voix du
téléphone. Commandes : « qu'est-ce que tu vois », « c'est quoi ça »,
« où est le clavier », « lance le scan approfondi », « prends une photo »,
« apprends cet objet », « aide »… Question écrite possible dans le menu.
Aucune clé API, aucun coût ; les réponses sont calculées localement à partir
des détections.

## V7 — connexion Google et synchronisation

Menu → Compte Google : connexion Firebase Auth (projet `scan-stark`, Spark
gratuit). Firestore (eur3, règles par utilisateur `users/{uid}/**`) sauvegarde
les fiches d'appareils personnalisées, les échantillons d'apprentissage
(empreintes visuelles, aucune image), l'historique et les réglages, puis les
récupère à la connexion sur un autre appareil.

## V8 — registre unique, rapport et prix estimés

Chaque objet repéré reçoit un numéro unique permanent pour la session :
s'il sort du champ puis repasse, il est ré-identifié (même type, taille et
position proches, 2 min) et garde son numéro sans être recompté.
Menu → Rapport des objets : meilleurs objets triés par probabilité,
estimation de prix indicative par objet (`price-db.js`) et valeur totale
estimée, copie du rapport, nouvelle session. Commande vocale « rapport ».

## V9 — distance, suivi stable, alertes, mode nuit

Distance estimée (taille typique par classe + fraction du cadre, lissée),
suivi stabilisé (position prédite, anti-tremblement), alertes objets à
risque (tranchants/chauds, bandeau + vibration), mode nuit/contraste,
bouton lampe torche (refus honnête sur iOS Safari), voix étendue
(distance, plus proche, plus cher, dangers, mode nuit/jour, torche, alertes).

## V10 — inventaire de pièce, comparaison, recherche guidée, partage

Menu → Inventaire de pièce : enregistrer l'inventaire d'une pièce scannée
(nom libre, jusqu'à 20 inventaires, 80 objets chacun), statistiques de
session (durée, objets uniques, catégories, meilleure probabilité,
objets à risque, valeur estimée), comparaison avant/après avec le scan
en cours (nouveau / disparu / toujours là, écart de valeur), partage
natif du rapport et des inventaires (repli copie puis fichier texte).
Inventaires sauvegardés localement et synchronisés sur le compte Google
(Firestore, aucune image). Recherche guidée : « cherche le clavier » ou
menu → CHERCHER — bandeau de recherche, balayage, annonce vocale +
vibration + ciblage dès que l'objet apparaît (90 s max) ; si l'objet
n'est que dans la bibliothèque approfondie, la requête du scan profond
est préparée automatiquement. Voix : « enregistre l'inventaire de la
chambre », « compare avec l'inventaire », « statistiques », « partage le
rapport », « arrête la recherche ».

## V11 — finitions : aide intégrée, erreurs claires, perf mobile

Menu → **Aide & commandes vocales** (ou voix « aide », ou bouton sur
l'accueil) : toutes les commandes classées par thème, à toucher pour les
essayer ou à dire à voix haute, conseils de scan et dépannage pas à pas
(caméra/micro refusés, modèle qui ne charge pas, hors ligne, lenteurs).
Bandeau hors ligne honnête (la détection locale continue si le modèle est
chargé). Messages d'erreur précisés (caméra, micro, modèle, réseau).
Performance mobile : si la latence reste trop élevée, la qualité baisse
d'un cran automatiquement avec un message (modifiable dans Réglages) ;
résolution du HUD plafonnée et ombres coupées quand il y a beaucoup
d'objets. Erreurs inattendues journalisées dans le journal diagnostic.
