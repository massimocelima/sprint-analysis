import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Hops from "./Hops";

export const metadata = { title: "10-5 hop test" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Hops />
      </WithProfile>
    </SignedIn>
  );
}
