import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Profiles from "./Profiles";

export const metadata = { title: "Profiles" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Profiles />
      </WithProfile>
    </SignedIn>
  );
}
