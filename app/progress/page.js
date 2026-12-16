import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import Progress from "./Progress";

export const metadata = { title: "Progress" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <Progress />
      </WithProfile>
    </SignedIn>
  );
}
