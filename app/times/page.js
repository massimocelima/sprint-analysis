import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Times from "./Times";

export const metadata = { title: "Sprint times" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Times />
      </WithProfile>
    </SignedIn>
  );
}
