import { Desktop } from "@/components/desktop/Desktop";
import { getSiteContent } from "@/lib/content/loader";

export default function Home() {
  const content = getSiteContent();
  return <Desktop content={content} />;
}
