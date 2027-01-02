import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Sides from "./Sides";

export const metadata = { title: "Left against right" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Sides />
      </WithProfile>
    </SignedIn>
  );
}
