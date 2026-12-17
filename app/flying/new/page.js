import NewRecording from "../../acceleration/new/NewRecording";
import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";

export const metadata = { title: "New flying 10 m" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <NewRecording test="flying" />
      </WithProfile>
    </SignedIn>
  );
}
