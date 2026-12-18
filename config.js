// ============================================================
//  CONFIGURATION DU SITE BM PAYSAGES
//  C'est le SEUL fichier a modifier. Remplace les valeurs entre guillemets.
// ============================================================
window.SITE_CONFIG = {
  // --- Supabase (Project Settings > API dans ton projet Supabase) ---
  // Ces deux valeurs sont faites pour etre publiques : la securite vient des regles SQL.
  SUPABASE_URL: "https://mjmmmioiszwtowfnkhod.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_7R08NrukWxX9PHV9ofgWPQ_ebCCPbm-",

  // --- Alerte par e-mail a chaque nouvelle demande (service gratuit Web3Forms) ---
  // Cle a obtenir sur web3forms.com (elle arrive par e-mail). Laisse vide ("") pour desactiver.
  cle_alerte: "d7eeb17a-64b4-4ee0-8ad2-28f52c11d27a",

  // --- Page contact : tes liens (laisse "" tant que tu ne les as pas) ---
  lien_facebook: "https://www.facebook.com/BMpaysage",
  lien_avis_google: "https://share.google/QhVwUtAhGWGb3Zldq",
  lien_laisser_avis: "https://www.google.com/search?q=B.M+paysages&si=AE1YtOpq69kQPYJq7TIn_jext5SiMwQcb6Hqfr7QepP6tJJpj3yX8eOZs5Tpf0REwu9jxH2L7p6ibhBah9nm7HbuERNhlzQnXxRebMVyM1j_AsE_hm3MvfM%3D",
  note_google: "",            // ta vraie note, ex. "4,9"
  nombre_avis: "",            // ton vrai nombre d'avis, ex. "27"

  // --- Ton entreprise ---
  entreprise: "BM Paysages",
  dirigeant: "Bastien Mathieu",
  telephone: "07 75 71 74 78",          // affiche sur le site
  email: "bmpaysagiste@gmail.com",
  zone: "Gandelu et ses environs (Aisne)",
  // Zone d'intervention : centre (Gandelu) et rayon en km. Au-dela, le formulaire est bloque.
  centre_lat: 49.09292,
  centre_lon: 3.183737,
  rayon_km: 30,
  siren: "907 677 959",                 // obligatoire dans les mentions legales
  adresse: "Gandelu (02810)",
  hebergeur: "GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA",

  // --- Tes services, en 3 parties (ajoute, enleve ou modifie les lignes ; "icone" = un emoji) ---
  categories: [
    {
      titre: "Création & aménagement", couleur: "vert",
      intro: "On imagine et on crée votre extérieur, du massif à la clôture.",
      services: [
        { icone: "🌷", titre: "Création de massifs", texte: "Massifs fleuris, bordures, paillage : des espaces plantés qui durent." },
        { icone: "🪵", titre: "Clôtures", texte: "Grillage rigide, lames composites, panneaux occultants, portillons." },
        { icone: "💧", titre: "Arrosage automatique", texte: "Un arrosage enterré et programmé, pour un jardin vert sans corvée." },
        { icone: "🧱", titre: "Maçonnerie paysagère", texte: "Murets, bordures, dallages et marches qui structurent le jardin." },
        { icone: "🌳", titre: "Plantation d'arbres et arbustes", texte: "Haies, arbres fruitiers ou d'ornement, arbustes : choisis et plantés pour durer." }
      ]
    },
    {
      titre: "Entretien", couleur: "jaune", impot: true,
      intro: "Un jardin propre toute l'année, sans y penser.",
      services: [
        { icone: "🌱", titre: "Tonte", texte: "Tonte régulière ou ponctuelle, bordures et ramassage compris." },
        { icone: "✂️", titre: "Taille", texte: "Haies, arbustes et petits arbres taillés proprement." },
        { icone: "🌿", titre: "Désherbage", texte: "Massifs, allées et cours remis au propre." },
        { icone: "📅", titre: "Contrat d'entretien", texte: "Des passages réguliers toute l'année, à un tarif fixé à l'avance." }
      ]
    },
    {
      titre: "Terrassement & gros travaux", couleur: "orange",
      intro: "Les chantiers qui demandent des bras et des machines.",
      services: [
        { icone: "🚜", titre: "Terrassement", texte: "Nivellement, préparation de terrain, évacuation de terre." },
        { icone: "🐟", titre: "Création de bassin", texte: "Bassin d'agrément creusé, bâché et aménagé." },
        { icone: "🪓", titre: "Dessouchage", texte: "Souches retirées pour libérer la place et replanter." },
        { icone: "🛤️", titre: "Création d'allées", texte: "Allées en gravier, pavés ou dalles, bien stables et bien drainées." }
      ]
    }
  ]
};
