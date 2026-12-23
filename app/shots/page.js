import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Shots from "./Shots";

export const metadata = { title: "Shooting" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Shots />
      </WithProfile>
    </SignedIn>
  );
}
