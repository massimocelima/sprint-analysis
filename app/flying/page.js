import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Flying from "./Flying";

export const metadata = { title: "Top speed" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Flying />
      </WithProfile>
    </SignedIn>
  );
}
