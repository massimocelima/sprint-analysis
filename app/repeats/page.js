import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Repeats from "./Repeats";

export const metadata = { title: "Repeat sprints" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Repeats />
      </WithProfile>
    </SignedIn>
  );
}
