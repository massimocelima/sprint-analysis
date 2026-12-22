import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import TestProgress from "../../progress/TestProgress";

export const metadata = { title: "10-5 hop test progress" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <TestProgress test="hops" />
      </WithProfile>
    </SignedIn>
  );
}
