import { SignedIn } from "../../AppShell";
import SingleLegBounds from "./SingleLegBounds";

export const metadata = { title: "Single-leg bounds" };

export default function Page() {
  return (
    <SignedIn>
      <SingleLegBounds />
    </SignedIn>
  );
}
