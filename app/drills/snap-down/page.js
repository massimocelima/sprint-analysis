import { SignedIn } from "../../AppShell";
import SnapDown from "./SnapDown";

export const metadata = { title: "Snap-down" };

export default function Page() {
  return (
    <SignedIn>
      <SnapDown />
    </SignedIn>
  );
}
