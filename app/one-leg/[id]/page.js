import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "One-leg jump" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="oneLegs" />
    </SignedIn>
  );
}
