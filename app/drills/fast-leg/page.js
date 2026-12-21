import { SignedIn } from "../../AppShell";
import FastLeg from "./FastLeg";

export const metadata = { title: "Fast leg" };

export default function Page() {
  return (
    <SignedIn>
      <FastLeg />
    </SignedIn>
  );
}
