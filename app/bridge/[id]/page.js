import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "One-leg bridge test" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="bridges" />
    </SignedIn>
  );
}
