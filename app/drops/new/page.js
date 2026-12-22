import NewRecording from "../../acceleration/new/NewRecording";
import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";

export const metadata = { title: "New drop jump" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <NewRecording test="drop" />
      </WithProfile>
    </SignedIn>
  );
}
