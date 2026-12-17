// ============================================================
//  CONFIGURATION DU SITE BM PAYSAGES
//  C'est le SEUL fichier a modifier. Remplace les valeurs entre guillemets.
// ============================================================
window.SITE_CONFIG = {
  // --- Supabase (Project Settings > API dans ton projet Supabase) ---
  // Ces deux valeurs sont faites pour etre publiques : la securite vient des regles SQL.
  SUPABASE_URL: "https://mjmmmioiszwtowfnkhod.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_7R08NrukWxX9PHV9ofgWPQ_ebCCPbm-",

  // --- Alerte par e-mail a chaque nouvelle demande (service gratuit FormSubmit) ---
  // Laisse vide ("") pour desactiver.
  email_alerte: "bmpaysagiste@gmail.com",

  // --- Ton entreprise ---
  entreprise: "BM Paysages",
  dirigeant: "Bastien Mathieu",
  telephone: "07 75 71 74 78",          // affiche sur le site
  email: "bmpaysagiste@gmail.com",
  zone: "Gandelu et ses environs (Aisne)",
  siren: "907 677 959",                 // obligatoire dans les mentions legales
  adresse: "Gandelu (02810)",
  hebergeur: "GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA",

  // --- Tes services (ajoute, enleve ou modifie les lignes ; "icone" = un emoji) ---
  services: [
    { icone: "🌱", titre: "Entretien de jardin", texte: "Tonte, taille de haies, désherbage, ramassage des feuilles. Ponctuel ou à l'année." },
    { icone: "🌷", titre: "Création & aménagement", texte: "Plantations, massifs, engazonnement, aménagement complet de votre extérieur." },
    { icone: "✂️", titre: "Taille & élagage", texte: "Taille d'arbres et d'arbustes, élagage, mise en forme." },
    { icone: "🌾", titre: "Débroussaillage", texte: "Remise en état de terrains, débroussaillage, évacuation des déchets verts." },
    { icone: "🪵", titre: "Clôtures & bordures", texte: "Pose de clôtures, bordures et petits aménagements." },
    { icone: "📅", titre: "Contrat d'entretien annuel", texte: "Un jardin toujours propre, sans y penser : passages réguliers toute l'année." }
  ]
};
