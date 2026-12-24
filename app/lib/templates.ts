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
  {
    // Cadre réel de la campagne 2027, utilisé en secours si la base est indisponible.
    id: "cmxp5lhts0000l5085voee7r0",
    slug: "hello-2027",
    title: "Hello 2027",
    category: "Nouvel An",
    description: "Un cadre festif et coloré pour souhaiter la nouvelle année.",
    image:
      "https://res.cloudinary.com/dlizai3e7/image/upload/v1797366480/decor-add/templates/653fdd70-f542-4d29-9dcd-bc1765fbcf58.png",
    overlayUrl:
      "https://res.cloudinary.com/dlizai3e7/image/upload/v1797366480/decor-add/templates/653fdd70-f542-4d29-9dcd-bc1765fbcf58.png",
  },
];

