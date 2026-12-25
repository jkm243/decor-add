import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import CreationActions from "@/app/components/CreationActions";
import { CustomerPageHeader, CustomerPageIntro } from "@/app/components/CustomerPageChrome";
import { getCurrentUserId } from "@/app/lib/user-session";
import { prisma } from "@/app/lib/prisma";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";

export const dynamic = "force-dynamic";

export default async function CreationPage({ params }: { params: { id: string } }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/mes-creations");
  const creation = await prisma.creation.findFirst({
    where: { id: params.id, userId },
    select: {
      id: true,
      mediaUrl: true,
      mediaType: true,
      template: { select: { title: true } },
    },
  });
  if (!creation) notFound();

  return (
    <main className="simple-page creation-page">
      <CustomerPageHeader page="my-creations" />
      <section className="creation-result">
        <div className="creation-preview" data-photo-protect>
          {creation.mediaType === "VIDEO"
            ? <video src={creation.mediaUrl} controls playsInline crossOrigin="anonymous" controlsList="nodownload noremoteplayback" disablePictureInPicture />
            : <Image src={creation.mediaUrl} alt={creation.template.title} width={720} height={1280} unoptimized crossOrigin="anonymous" />}
        </div>
        <div className="creation-copy">
          <CustomerPageIntro page="creation" title={creation.template.title} />
          <CreationActions creationId={creation.id} title={creation.template.title} mediaType={creation.mediaType} />
        </div>
      </section>
      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
