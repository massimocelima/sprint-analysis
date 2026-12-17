import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Jumps from "./Jumps";

export const metadata = { title: "Jump" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Jumps />
      </WithProfile>
    </SignedIn>
  );
}
