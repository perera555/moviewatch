import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";

export const metadata: Metadata = { title: "User guide" };

export default function UserGuidePage() {
  return (
    <ProsePage
      eyebrow="Help"
      title="User guide"
      description="Everything you can do on CINEFLIX, section by section."
      sections={[
        {
          heading: "Home",
          body: [
            "The home page opens with a featured title. Press Watch now to play it, or More info for details.",
            "Scroll the rows — Stream now on CINEFLIX, Top 10, Popular, Series, New releases and Coming soon. Swipe or scroll sideways on each row, and use See all to open the full list.",
            "Cards marked STREAM are licensed and play in your region. A gold star shows the rating.",
          ],
        },
        {
          heading: "Search any movie",
          body: [
            "Use the search box at the top of every page, or open Search. Search by title, actor, director, genre or keyword.",
            "Each result shows its status: Watch now (plays on CINEFLIX), Coming soon, Not in your region, or Not streaming.",
            "If a film isn't streaming yet, open it and press Request this title — requests help us decide what to license next.",
          ],
        },
        {
          heading: "Movies, Series & Categories",
          body: [
            "Movies and Series let you filter by genre and language (English, Sinhala, Tamil, Hindi). Use Next / Previous to page through the full catalogue.",
            "Trending, Popular and Latest show curated lists. Latest updates automatically as new films release, and lists upcoming release dates.",
            "Categories lets you jump straight into a genre or language.",
          ],
        },
        {
          heading: "Title pages",
          body: [
            "A title page shows the synopsis, rating, runtime, language, cast and director, plus More like this.",
            "Series pages list every season and episode — tap an episode to play it.",
            "Buttons: Watch now · Watchlist (save for later) · Download (when the licence allows offline viewing).",
          ],
        },
        {
          heading: "Watching & the player",
          body: [
            "Play/pause: click the video, press Space or K. Skip: −10 / +10 buttons or the ← → keys. Mute: M.",
            "Fullscreen: the fullscreen button, double-click the video, or press F. Press F or Esc to exit.",
            "Settings (gear) changes playback speed from 0.5× to 2×.",
            "Your position is saved automatically — come back any time and the player resumes where you stopped.",
          ],
        },
        {
          heading: "Subtitles",
          body: [
            "Subtitles turn on automatically in your device's language (Sinhala, Tamil, Hindi or English) when the title's audio is in a different language. A short message confirms which language was chosen.",
            "Change or turn off subtitles with the subtitles button in the player. CINEFLIX remembers your choice next time.",
          ],
        },
        {
          heading: "Watchlist, Continue watching & History",
          body: [
            "Watchlist: press Watchlist on any title. Find everything under Account → Watchlist.",
            "Continue watching: titles you started, with a progress bar. History: everything you've watched, with a button to clear it.",
          ],
        },
        {
          heading: "Offline downloads",
          body: [
            "On titles whose licence allows it, press Download. The title is stored on this device.",
            "With no internet, CINEFLIX shows an offline screen with your downloads — press Play to watch. Manage storage in Account → Downloads.",
            "Downloads stay on the device that saved them. Removing a download frees the space.",
          ],
        },
        {
          heading: "Install the app (Windows, Mac, iPhone, Android)",
          body: [
            "Windows / Android / Chrome on Mac: press Install app (on the Get the app page) or the install icon in the address bar.",
            "iPhone & iPad: open CINEFLIX in Safari → Share → Add to Home Screen.",
            "Mac Safari: File → Add to Dock. The installed app opens full screen and supports offline downloads.",
          ],
        },
        {
          heading: "Plans & payment",
          body: [
            "Free: selected titles with ads. Standard and Premium unlock more of the catalogue, fewer or no ads, and higher quality.",
            "Choose a plan on Plans → you'll go to Checkout. Pay by card (secure Stripe checkout) or by bank transfer.",
            "Bank transfer: send the amount to the account shown, using your unique CFX- reference exactly, then upload the receipt. Your plan is activated once our team verifies it (usually within one business day).",
          ],
        },
        {
          heading: "Your account",
          body: [
            "Profile: name, email, country and display language. Profiles: separate profiles for family members, with age limits and an optional PIN.",
            "Devices: where you're signed in. Settings: automatic subtitles, autoplay, Wi-Fi-only downloads and privacy choices.",
          ],
        },
        {
          heading: "Why isn't a title available?",
          body: "Streaming rights are licensed per country and time period. A title may be Coming soon, limited to other regions, or not yet licensed. We never stream titles without permission — request the ones you want to see.",
        },
      ]}
    />
  );
}
