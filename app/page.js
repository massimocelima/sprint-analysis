import { SignedIn } from "./AppShell";
import { WithProfile } from "./CurrentProfile";
import Dashboard from "./Dashboard";

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Dashboard />
      </WithProfile>
    </SignedIn>
  );
}
