import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import History from "./History";

export const metadata = { title: "Sprint acceleration" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <History />
      </WithProfile>
    </SignedIn>
  );
}
