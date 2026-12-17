import { SignedIn } from "../../AppShell";
import SledSprints from "./SledSprints";

export const metadata = { title: "Sled sprints" };

export default function Page() {
  return (
    <SignedIn>
      <SledSprints />
    </SignedIn>
  );
}
