import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "Standing long jump" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="longJumps" />
    </SignedIn>
  );
}
