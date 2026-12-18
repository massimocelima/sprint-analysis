import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import { TimesProgress } from "../Times";

export const metadata = { title: "Sprint times progress" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <TimesProgress />
      </WithProfile>
    </SignedIn>
  );
}
