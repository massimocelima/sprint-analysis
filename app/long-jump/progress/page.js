import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import TestProgress from "../../progress/TestProgress";

export const metadata = { title: "Standing long jump progress" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <TestProgress test="longJumps" />
      </WithProfile>
    </SignedIn>
  );
}
