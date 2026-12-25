import RecoveryForm from "@/app/components/RecoveryForm";
import MyCreations from "@/app/components/MyCreations";
import { CustomerPageHeader, CustomerPageIntro } from "@/app/components/CustomerPageChrome";
import { getCurrentUserId } from "@/app/lib/user-session";
import { effectiveStorageLimit } from "@/app/lib/storage";
import { prisma } from "@/app/lib/prisma";
import EditorialFooter, { EditorialCallToAction } from "@/app/components/EditorialFooter";

export const dynamic = "force-dynamic";

export default async function MyCreationsPage() {
  const userId = await getCurrentUserId();
  const user = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: {
          storageUsed: true,
          storageLimit: true,
          creations: {
            orderBy: { createdAt: "desc" },
            select: { id: true, mediaType: true, mediaUrl: true, fileSize: true, createdAt: true, template: { select: { title: true } } },
          },
        },
      })
    : null;

  return (
    <main className="simple-page">
      <CustomerPageHeader page="my-creations" />
      <section className="simple-content">
        <CustomerPageIntro page="creations" />
        {user ? (
          <MyCreations
            storageUsed={user.storageUsed}
            storageLimit={effectiveStorageLimit(user.storageLimit)}
            initialCreations={user.creations.map((creation) => ({
              id: creation.id,
              mediaType: creation.mediaType,
              mediaUrl: creation.mediaUrl,
              fileSize: creation.fileSize,
              createdAt: creation.createdAt.toISOString(),
              templateTitle: creation.template.title,
            }))}
          />
        ) : <RecoveryForm />}
      </section>
      <EditorialCallToAction />
      <EditorialFooter />
    </main>
  );
}
