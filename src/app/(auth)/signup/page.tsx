import { redirect } from "next/navigation";

// There is no public sign-up: people get their login from the Members page.
// Old links to /signup go to the login page instead.
export default function SignupPage() {
  redirect("/login");
}
