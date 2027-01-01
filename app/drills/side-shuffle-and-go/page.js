import { SignedIn } from "../../AppShell";
import SideShuffle from "./SideShuffle";

export const metadata = { title: "Side shuffle and go" };

export default function Page() {
  return (
    <SignedIn>
      <SideShuffle />
    </SignedIn>
  );
}
