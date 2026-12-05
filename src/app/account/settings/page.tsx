import type { Metadata } from "next";
import { Toggle } from "@/components/forms/fields";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <h1 className="mb-8 font-display text-5xl tracking-wide text-white">Settings</h1>
      <div className="grid max-w-2xl gap-6">
        <Card>
          <h2 className="font-semibold text-white">Playback</h2>
          <div className="divide-y divide-white/5">
            <Toggle label="Automatic subtitles" description="Turn on subtitles in your device language when available" defaultChecked />
            <Toggle label="Autoplay next episode" defaultChecked />
            <Toggle label="Download on Wi-Fi only" defaultChecked />
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold text-white">Privacy</h2>
          <div className="divide-y divide-white/5">
            <Toggle label="Personalised recommendations" description="Use your viewing history to suggest titles" defaultChecked />
            <Toggle label="Analytics cookies" description="Help us improve CINEFLIX" />
            <Toggle label="New-content emails" description="Hear about new releases" />
          </div>
        </Card>
      </div>
    </>
  );
}
