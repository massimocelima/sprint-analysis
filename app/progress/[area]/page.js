import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import Area from "./Area";

export const metadata = { title: "Progress" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Area />
      </WithProfile>
    </SignedIn>
  );
}
