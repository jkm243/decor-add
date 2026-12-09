const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const templates = [
    {
      slug: "winter-wishes",
      title: "Vœux d’hiver",
      category: "Noël",
      description: "Un cadre lumineux pour vos vœux de saison.",
      overlayUrl: "/frames/winter-wishes.svg",
    },
    {
      slug: "midnight-spark",
      title: "Minuit étincelant",
      category: "Nouvel An",
      description: "Célébrez la nouvelle année avec une touche dorée.",
      overlayUrl: "/frames/midnight-spark.svg",
    },
    {
      slug: "evergreen-greetings",
      title: "Esprit de fête",
      category: "Noël",
      description: "Un cadre élégant aux accents de saison.",
      overlayUrl: "/frames/evergreen-greetings.svg",
    },
  ];

  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: { ...template, isActive: true },
      create: { ...template, isActive: true },
    });
  }
}

main()
  .catch((error) => {
    console.error("Template seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
