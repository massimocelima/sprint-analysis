import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Planning from "./Planning";

export const metadata = { title: "Planning" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Planning />
      </WithProfile>
    </SignedIn>
  );
}
