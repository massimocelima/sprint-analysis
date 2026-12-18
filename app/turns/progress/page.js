import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import TestProgress from "../../progress/TestProgress";

export const metadata = { title: "Change of direction progress" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <TestProgress test="turns" />
      </WithProfile>
    </SignedIn>
  );
}
