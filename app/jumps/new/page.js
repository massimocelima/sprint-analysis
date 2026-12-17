import NewRecording from "../../acceleration/new/NewRecording";
import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";

export const metadata = { title: "New jump test" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <NewRecording test="jump" />
      </WithProfile>
    </SignedIn>
  );
}
