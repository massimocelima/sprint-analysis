import { SignedIn } from "../../AppShell";
import Drills from "../Drills";

export const metadata = { title: "Drills" };

export default function Page() {
  return (
    <SignedIn>
      <Drills />
    </SignedIn>
  );
}
