import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Overview from "./Overview";

export const metadata = { title: "Overview" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Overview />
      </WithProfile>
    </SignedIn>
  );
}
