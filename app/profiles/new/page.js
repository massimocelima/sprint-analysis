import { SignedIn } from "../../AppShell";
import { PageHeader } from "../../bits";
import ProfileForm from "../ProfileForm";

export const metadata = { title: "New profile" };

export default function Page() {
  return (
    <SignedIn>
      <PageHeader title="New profile" text="Only the name is needed. You can add the other details later." />
      <ProfileForm />
    </SignedIn>
  );
}
