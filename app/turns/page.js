import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Turns from "./Turns";

export const metadata = { title: "Change of direction" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Turns />
      </WithProfile>
    </SignedIn>
  );
}
