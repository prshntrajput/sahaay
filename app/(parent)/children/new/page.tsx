import { Metadata } from "next";
import ChildForm from "@/components/domain/children/child-form";

export const metadata: Metadata = { title: "Add Child — Sahaay" };

export default function NewChildPage() {
  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-[32px] font-semibold leading-tight text-primary mb-1">Add a child</h1>
        <p className="text-base text-muted-foreground">
          We&apos;ll use this to personalise their care plan.
        </p>
      </div>
      <ChildForm />
    </div>
  );
}
