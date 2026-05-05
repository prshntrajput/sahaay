import { redirect } from "next/navigation";

// This route group page would conflict with app/page.tsx.
// Authenticated parents are redirected to /children by the root page.
export default function ParentGroupRootPage() {
  redirect("/children");
}
