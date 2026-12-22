import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Drops from "./Drops";

export const metadata = { title: "Drop jump" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Drops />
      </WithProfile>
    </SignedIn>
  );
}
