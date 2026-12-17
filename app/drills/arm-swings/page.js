import { SignedIn } from "../../AppShell";
import ArmSwings from "./ArmSwings";

export const metadata = { title: "Arm swings" };

export default function Page() {
  return (
    <SignedIn>
      <ArmSwings />
    </SignedIn>
  );
}
