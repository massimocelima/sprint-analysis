import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import EditProfile from "./EditProfile";

export const metadata = { title: "Profile" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <EditProfile />
      </WithProfile>
    </SignedIn>
  );
}
