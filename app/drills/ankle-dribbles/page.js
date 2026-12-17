import { SignedIn } from "../../AppShell";
import AnkleDribbles from "./AnkleDribbles";

export const metadata = { title: "Ankle dribbles" };

export default function Page() {
  return (
    <SignedIn>
      <AnkleDribbles />
    </SignedIn>
  );
}
