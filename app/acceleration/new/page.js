import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import NewRecording from "./NewRecording";

export const metadata = { title: "New recording" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <NewRecording />
      </WithProfile>
    </SignedIn>
  );
}
