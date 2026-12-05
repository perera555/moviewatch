import type { Metadata } from "next";
import { Field, Select } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <>
      <h1 className="mb-8 font-display text-5xl tracking-wide text-white">Profile</h1>
      <Card className="max-w-2xl p-8">
        <form className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" name="name" autoComplete="name" />
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Select label="Country" name="country" options={["Sri Lanka", "India", "United Kingdom", "Australia", "Canada", "United States", "Other"]} />
          <Select label="Display language" name="language" options={["English", "සිංහල", "தமிழ்", "हिन्दी"]} />
          <div className="sm:col-span-2">
            <Button type="button" size="lg">Save changes</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
