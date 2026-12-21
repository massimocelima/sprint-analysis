import { SignedIn } from "../../AppShell";
import StraightLegBounds from "./StraightLegBounds";

export const metadata = { title: "Straight-leg bounds" };

export default function Page() {
  return (
    <SignedIn>
      <StraightLegBounds />
    </SignedIn>
  );
}
