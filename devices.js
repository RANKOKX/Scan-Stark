/* Configuration des appareils connus.
   Les futures données online/offline, CPU, RAM et batterie seront injectées ici
   par un mini-agent authentifié. En V1, aucune donnée fictive n'est affichée. */
window.STARK_DEVICES = [
  { id: "gabriel-pc", name: "Tour PC de Gabriel", kind: "desktop", icon: "▣", status: "À CONNECTER", telemetry: null },
  { id: "gabriel-mac", name: "MacBook de Gabriel", kind: "laptop", icon: "▱", status: "À CONNECTER", telemetry: null }
];

/* Point d'extension futur : remplacer le statut par des données signées reçues
   d'un agent local. Ne jamais considérer l'absence de réponse comme ONLINE. */
