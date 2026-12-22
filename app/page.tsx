import HomePage from "@/app/components/HomePage";
import { getPublicFeedItems } from "@/app/lib/public-data";
import type { PublicFeedItem } from "@/app/lib/public-data";

export default async function Page() {
  let initialFeedItems: PublicFeedItem[] = [];
  try {
    initialFeedItems = await getPublicFeedItems();
  } catch {
    initialFeedItems = [];
  }

  return <HomePage initialFeedItems={initialFeedItems} />;
}
