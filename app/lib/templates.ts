export type CampaignTemplate = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  image: string;
  overlayUrl: string;
};

export const featuredTemplates: CampaignTemplate[] = [
  {
    id: "winter-wishes",
    slug: "winter-wishes",
    title: "Vœux d’hiver",
    category: "Noël",
    description: "Un cadre lumineux pour vos vœux de saison.",
    image: "/frames/winter-wishes.svg",
    overlayUrl: "/frames/winter-wishes.svg",
  },
  {
    id: "midnight-spark",
    slug: "midnight-spark",
    title: "Minuit étincelant",
    category: "Nouvel An",
    description: "Célébrez la nouvelle année avec une touche dorée.",
    image: "/frames/midnight-spark.svg",
    overlayUrl: "/frames/midnight-spark.svg",
  },
  {
    id: "evergreen-greetings",
    slug: "evergreen-greetings",
    title: "Esprit de fête",
    category: "Noël",
    description: "Un cadre élégant aux accents de saison.",
    image: "/frames/evergreen-greetings.svg",
    overlayUrl: "/frames/evergreen-greetings.svg",
  },
];

