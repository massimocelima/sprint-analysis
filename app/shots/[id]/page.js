import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "Shooting test" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="shots" />
    </SignedIn>
  );
}
