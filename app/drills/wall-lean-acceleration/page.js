import { SignedIn } from "../../AppShell";
import WallAcceleration from "./WallAcceleration";

export const metadata = { title: "Wall-lean acceleration" };

export default function Page() {
  return (
    <SignedIn>
      <WallAcceleration />
    </SignedIn>
  );
}
