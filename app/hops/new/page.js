import NewRecording from "../../acceleration/new/NewRecording";
import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";

export const metadata = { title: "New 10-5 hop test" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <NewRecording test="hop" />
      </WithProfile>
    </SignedIn>
  );
}
