import { SignedIn } from "../../AppShell";
import SledPushes from "./SledPushes";

export const metadata = { title: "Sled pushes" };

export default function Page() {
  return (
    <SignedIn>
      <SledPushes />
    </SignedIn>
  );
}
