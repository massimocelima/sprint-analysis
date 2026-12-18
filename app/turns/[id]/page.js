import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "505 test" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="turns" />
    </SignedIn>
  );
}
