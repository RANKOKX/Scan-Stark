# Scan Stark — V2

Assistant visuel expérimental, interface HUD bleu/cyan, détection et suivi d'objets dans le navigateur. Projet statique, sans compilation, sans compte, sans backend applicatif et sans clé API.

## Contenu de l'archive

- `index.html` — écran de démarrage, caméra, HUD et fenêtres de gestion.
- `styles.css` — interface futuriste responsive, verre dépoli, portrait/paysage et safe areas iPhone.
- `app.js` — chargement robuste, caméra, inférence, NMS, suivi multi-objets, rendu et historique.
- `objects-db.js` — base locale des 80 classes COCO, traductions, synonymes, catégories et descriptions.
- `devices-db.js` — inventaire prérempli des appareils personnels.
- `learning.js` — module facultatif d'empreintes visuelles MobileNet + kNN, IndexedDB, import/export JSON.
- `README.md` — documentation.

Tous les fichiers sont à la racine du ZIP. Les CSS et JavaScript sont référencés avec `?v=2.0` pour éviter de réutiliser les anciens fichiers en cache.

## Choix du modèle : MediaPipe EfficientDet-Lite0

### Moteur principal

La V2 essaie d'abord **MediaPipe Tasks Vision 0.10.22 + EfficientDet-Lite0**. C'est un détecteur généraliste conçu pour la vision sur appareil, avec une API Web pour les images et les flux vidéo. Le modèle est issu de la famille EfficientDet-Lite et couvre les catégories COCO. Le runtime Web utilise WebAssembly ; le délégué GPU est essayé en premier, puis le chargement retombe sur le chemin CPU/WebAssembly si le délégué GPU ne fonctionne pas.

Le modèle Float16 est essayé pour le chemin GPU. Si le délégué GPU échoue, la V2 essaie le modèle Float32 sur le chemin CPU. Ordres de grandeur indicatifs des poids : environ 7 Mo en Float16 et environ 14 Mo en Float32. Les bibliothèques et le runtime WebAssembly ajoutent du téléchargement. Les chiffres réels peuvent varier selon le navigateur et le cache.

### Repli automatique

Si MediaPipe, son runtime ou le modèle EfficientDet ne se charge pas, la V2 essaie **TensorFlow.js 4.22.0 + COCO-SSD 2.2.3**, d'abord `lite_mobilenet_v2`, puis `mobilenet_v2` si nécessaire. Pour ce moteur de secours, les backends sont essayés dans cet ordre : WebGPU si l'API et le backend TensorFlow.js sont réellement disponibles, WebGL, WASM, puis CPU.

Les CDN jsDelivr et unpkg sont essayés pour les bibliothèques. Le modèle EfficientDet et les poids COCO-SSD sont hébergés séparément ; si leur hébergeur de poids est inaccessible, le modèle concerné ne peut pas être téléchargé et le message d'erreur invite à réessayer.

### Pourquoi pas YOLOv8n / ONNX Runtime Web ou Transformers.js en principal ?

- **ONNX Runtime Web + YOLOv8n** : très intéressant pour des modèles optimisés et des backends variés, mais son tableau de compatibilité publié indique WebAssembly sur Safari iOS et pas de WebGPU sur Safari iOS. Le prétraitement, le post-traitement et les sorties dépendent aussi du modèle ONNX exact. Ce n'est pas le chemin le plus prévisible pour cette V2 sans build.
- **Transformers.js** : polyvalent et capable de faire de la détection d'objets dans le navigateur, mais s'appuie sur ONNX Runtime Web. L'accélération WebGPU varie selon le navigateur et la version de Safari.
- **MediaPipe Tasks Vision** : fournit une API dédiée aux tâches de vision, prend en charge les navigateurs modernes avec WebAssembly et expose un détecteur pour les images et la vidéo. C'est le meilleur compromis retenu ici pour la première tentative.
- **COCO-SSD** : conservé comme repli connu, simple à intégrer par script CDN et doté d'une API directe de boîtes/classes/scores. La variante Lite MobileNet est la plus petite et la plus rapide des variantes COCO-SSD documentées.

Références techniques :
- MediaPipe Web : https://developers.google.com/edge/mediapipe/solutions/setup_web
- MediaPipe Object Detector : https://developers.google.com/edge/mediapipe/solutions/vision/object_detector
- COCO-SSD : https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd
- ONNX Runtime Web : https://onnxruntime.ai/docs/get-started/with-javascript/web.html
- Transformers.js : https://huggingface.co/docs/transformers.js

### Confidentialité

Les images de la caméra et les images importées sont traitées dans le navigateur ; aucun flux vidéo ou fichier image n'est envoyé par Scan Stark à un serveur applicatif. Le téléchargement initial des bibliothèques et des poids IA nécessite Internet. Les ressources peuvent être conservées dans le cache du navigateur, mais ce cache est géré par Safari/Chrome et n'est pas garanti.

Note : la documentation MediaPipe indique que le SDK peut transmettre des métriques d'utilisation et de performance de l'API. Ces métriques ne sont pas les images ou la vidéo analysées. Si l'exigence devient « aucun appel réseau après installation », il faudra intégrer et héberger localement les ressources et examiner/remplacer ce runtime.

## Publication GitHub Pages

1. Décompressez `Scan-Stark-V2.zip`.
2. Déposez **tous les fichiers à la racine** du dépôt GitHub Scan-Stark, en remplaçant les fichiers V1.
3. Vérifiez que `index.html` est à la racine de la branche/dossier publié.
4. Dans GitHub, ouvrez **Settings → Pages**, puis vérifiez la branche et le dossier de publication.
5. Ouvrez `https://rankokx.github.io/Scan-Stark/` après la fin du déploiement.
6. Si l'ancienne interface reste visible, effectuez un rechargement forcé ou fermez/réouvrez l'onglet. Les références `styles.css?v=2.0` et `app.js?v=2.0` différencient les ressources V2.

Aucune commande npm, aucun bundler et aucune compilation ne sont nécessaires.

## Tester sur iPhone 14

1. Ouvrez l'adresse GitHub Pages en **HTTPS** dans Safari.
2. Attendez les étapes « Bibliothèques chargées », « Modèle téléchargé », « Moteur IA prêt » et « Échauffement terminé ».
3. Le temps écoulé reste visible. L'application n'invente pas de progression : chaque étape passe à « terminé » lorsque son opération a réellement abouti.
4. Il est possible de toucher « Activer la caméra » pendant le chargement : la permission et le flux caméra peuvent être préparés en parallèle. La détection commence lorsque le moteur est prêt.
5. Autorisez l'accès caméra et testez la caméra arrière. Le bouton CAMÉRA bascule entre avant et arrière.
6. Testez le portrait et le paysage. Réglez la qualité et le seuil de confiance.
7. Si la caméra est refusée, utilisez « Importer une image » après le chargement du modèle.

La caméra nécessite **HTTPS ou localhost**. Un fichier ouvert directement avec `file://` ne fournit généralement pas le contexte sécurisé nécessaire.

## Fonctions V2

- Détecteur MediaPipe EfficientDet-Lite0 avec repli COCO-SSD.
- Étapes de chargement explicites, temps écoulé, délais maximums et bouton de nouvelle tentative.
- Acquisition caméra possible pendant le chargement IA.
- Détection locale, suppression des doublons par NMS et seuil réglable.
- Suivi multi-objets par association IoU/proximité, identifiants persistants, lissage et prédiction courte.
- Hystérésis : les cadres ne disparaissent pas après une seule inférence manquée.
- Rendu des cadres à chaque animation d'écran, même si les inférences sont plus lentes.
- Adaptation du lissage au mouvement commun observé dans les pistes. Il s'agit d'une compensation visuelle approximative, pas d'une stabilisation optique ni d'un suivi SLAM.
- Cadres pseudo-3D décoratifs. La profondeur et la distance ne sont jamais mesurées : les informations relatives sont marquées « estimation ».
- Cible centrale, liste sélectionnable, repères pour pistes hors champ.
- Modes Éco / Équilibré / Précis, mémorisés dans le navigateur.
- Statistiques : FPS d'affichage, cadence réelle des inférences, durée de l'inférence et backend.
- Base d'objets intégrée : 80 classes, traductions françaises, synonymes, catégories et descriptions.
- Base d'appareils préremplie : Tour PC, MacBook Neo, MacBook Pro 2017, iPhone 14, Meta Quest 3S, volant/pédales, écran, clavier, souris, routeur/box, console et imprimante.
- Historique local des libellés, heures et confiances, avec statistiques et effacement.
- Apprentissage facultatif : empreintes MobileNet, kNN cosinus, IndexedDB, export/import JSON et fiches personnalisées.
- Capture annotée, plein écran, caméra avant/arrière et import d'image.

## Apprentissage personnalisé : fonctionnement et limites

Le module `learning.js` est séparé et ne charge pas MobileNet tant que l'utilisateur n'ouvre pas l'apprentissage et ne demande pas un échantillon. Le module extrait une empreinte visuelle (embedding) avec MobileNet, puis compare les nouvelles empreintes aux exemples sauvegardés dans IndexedDB avec une recherche kNN simple.

Pour commencer :
1. Ouvrez le panneau **Apprendre un objet**.
2. Choisissez un appareil connu ou créez une fiche.
3. Placez l'objet dans le champ et sélectionnez-le dans la liste des pistes si plusieurs objets sont visibles.
4. Capturez un échantillon.
5. Recommencez sous plusieurs angles, avec des distances et éclairages différents.
6. Exportez la base JSON pour en garder une copie.

Une correspondance n'est affichée comme nom appris que si la similarité cosinus atteint le seuil prudent de 0,84. Le pourcentage de ressemblance est un score de similarité interne, pas une probabilité statistique calibrée. La classification personnalisée est expérimentale : elle peut confondre deux objets ressemblants, dépend du cadrage et ne remplace pas une évaluation avec un jeu de test indépendant. L'apprentissage n'ajoute pas de nouvelles classes au détecteur de base et ne permet pas de reconnaître un appareil qui n'est pas visible/détecté dans une boîte.

Les échantillons sont des vecteurs numériques stockés localement, pas des photos archivées. L'utilisateur peut effacer les échantillons d'une fiche ou exporter/importer les vecteurs.

## Appareils et statuts

Les fiches de l'inventaire commencent toutes à **À CONNECTER**, avec zéro échantillon. Scan Stark ne sait pas si la Tour PC, le MacBook ou les autres appareils sont en ligne. Il ne prétend pas identifier précisément un appareil à partir de sa seule classe générique.

Le modèle peut dire « ordinateur portable » ; « MacBook possible » reste une hypothèse de catégorie. Un nom personnalisé ne s'affiche qu'après une correspondance d'apprentissage au-dessus du seuil choisi, et reste une ressemblance visuelle, pas une preuve d'identité.

Un futur mini-agent devra fournir des données authentifiées pour les statuts ONLINE/OFFLINE, CPU, RAM et batterie. Cette V2 n'inclut aucun agent.

## Limites honnêtes

- Les détecteurs sont génériques et limités aux catégories de leur jeu de données COCO.
- Les objets petits, cachés, flous, sombres ou hors champ peuvent être manqués.
- Les cadres sont des boîtes approximatives ; ils ne décrivent pas la forme exacte de l'objet.
- Le pseudo-volume 3D est graphique. Il n'y a pas de capteur de profondeur, de mesure métrique ni de SLAM.
- Le lissage et la prédiction réduisent les tremblements, mais ne garantissent pas un verrouillage parfait lorsque le téléphone bouge vite ou que l'objet est occulté.
- Les FPS dépendent du modèle réellement chargé, du backend, du navigateur, de la température et des ressources du téléphone.
- Le comportement Safari iOS doit être testé sur l'appareil réel.
- L'historique et l'apprentissage sont locaux au navigateur/appareil. Effacer les données du site peut les supprimer.
- Le SDK MediaPipe peut transmettre des métriques d'usage/performance, mais pas les images ou vidéos analysées par l'application.

## Contrôles à effectuer sur le vrai iPhone 14

Je n'ai pas accès à un iPhone 14 physique dans cet environnement et ne prétends pas avoir validé le comportement matériel réel. À vérifier après publication :
- chargement du modèle sur Wi-Fi et comportement du CDN de secours ;
- affichage du backend réellement retenu (GPU ou CPU/WASM) ;
- autorisation caméra dans Safari et retour après refus ;
- cadrage des boîtes en portrait, paysage et après rotation ;
- stabilité des identifiants quand plusieurs objets se déplacent ;
- fluidité du HUD et température après plusieurs minutes ;
- capture annotée, import d'image, plein écran et changement de caméra ;
- création d'échantillons, persistance IndexedDB, import/export JSON et suppression ;
- absence d'envoi d'image/vidéo en inspectant le trafic réseau du navigateur.

## Prochaines étapes

1. Mini-agent authentifié pour les états et la télémétrie réels des appareils.
2. Constitution d'un jeu d'échantillons contrôlé pour améliorer l'identification des appareils de Gabriel.
3. Caméras externes et sélection multi-source.
4. Stabilisation visuelle plus avancée (suivi de points/flux optique), puis éventuelle estimation de profondeur uniquement avec une méthode explicitement calibrée.
5. Hébergement local versionné des bibliothèques et modèles si un mode sans dépendance CDN est souhaité.
