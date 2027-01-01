import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import TestProgress from "../../progress/TestProgress";

export const metadata = { title: "One-leg bridge progress" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <TestProgress test="bridges" />
      </WithProfile>
    </SignedIn>
  );
}
