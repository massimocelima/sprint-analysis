import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import LongJumps from "./LongJumps";

export const metadata = { title: "Standing long jump" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <LongJumps />
      </WithProfile>
    </SignedIn>
  );
}
