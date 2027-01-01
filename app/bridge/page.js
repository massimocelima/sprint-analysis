import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Bridges from "./Bridges";

export const metadata = { title: "One-leg bridge" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Bridges />
      </WithProfile>
    </SignedIn>
  );
}
