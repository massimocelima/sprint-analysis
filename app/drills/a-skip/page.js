import { SignedIn } from "../../AppShell";
import ASkip from "./ASkip";

export const metadata = { title: "A-skip" };

export default function Page() {
  return (
    <SignedIn>
      <ASkip />
    </SignedIn>
  );
}
