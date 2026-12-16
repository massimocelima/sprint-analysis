import { SignedIn } from "../../AppShell";
import Recording from "./Recording";

export const metadata = { title: "Recording" };

export default function Page() {
  return (
    <SignedIn>
      <Recording />
    </SignedIn>
  );
}
