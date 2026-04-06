import { ComposeXDashboard } from "@/components/composex-dashboard";
import { trackedAccounts } from "@/lib/tracked-accounts";

export default function Home() {
  return <ComposeXDashboard posts={[]} accounts={trackedAccounts} />;
}
