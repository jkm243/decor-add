import { notFound } from "next/navigation";
import MediaEditor from "@/app/components/MediaEditor";
import { findActiveTemplate } from "@/app/lib/template-data";

export const revalidate = 120;

export default async function EditorTemplatePage({
  params,
}: {
  params: { templateId: string };
}) {
  const template = await findActiveTemplate(params.templateId);
  if (!template) notFound();
  return <MediaEditor template={template} />;
}
