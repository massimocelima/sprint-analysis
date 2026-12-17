import { SignedIn } from "../../AppShell";
import WallKneeDrive from "./WallKneeDrive";

export const metadata = { title: "Wall-lean knee drive" };

export default function Page() {
  return (
    <SignedIn>
      <WallKneeDrive />
    </SignedIn>
  );
}
