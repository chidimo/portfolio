import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader } from "components/page-header";
import { getMetadata, myEmail } from "lib/constants";

export const metadata = getMetadata({
  title: "Mobile Flashcards Privacy Policy",
  path: "/applications/flashcards/privacy",
  description:
    "Privacy policy for the Mobile Flashcards app: what stays on your device, what optional cloud sync stores, and how to delete it.",
});

const effectiveDate = "6 December 2026";
const lastUpdated = "6 December 2026";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-10">
    <h2 className="font-serif text-2xl font-bold">{title}</h2>
    <div className="mt-3 space-y-4 text-muted">{children}</div>
  </section>
);

const List = ({ children }: { children: ReactNode }) => (
  <ul className="list-disc space-y-2 pl-5">{children}</ul>
);

const Email = () => (
  <a href={`mailto:${myEmail}`} className="a-link">
    {myEmail}
  </a>
);

export default function FlashcardsPrivacyPage() {
  return (
    <div className="max-w-prose">
      <PageHeader
        kicker="Mobile Flashcards"
        title="Privacy Policy"
        intro={
          <>
            Effective {effectiveDate}. Last updated {lastUpdated}. Back to{" "}
            <Link href="/applications/flashcards" className="a-link">
              Mobile Flashcards
            </Link>
            .
          </>
        }
      />

      <Section title="Who we are">
        <p>
          Mobile Flashcards is an Android app made by Chidi Orji. You can reach
          me at <Email />.
        </p>
      </Section>

      <Section title="What stays on your device">
        <p>
          Your decks, cards, hints, pass marks, quiz scores and settings are
          stored on your device only. There are no accounts and no developer
          servers. The app has no analytics, advertising or crash-reporting
          services.
        </p>
      </Section>

      <Section title="Optional sync (off unless you turn it on)">
        <p>
          In Settings you can connect Google Drive, Dropbox or OneDrive to sync
          your decks across devices.
        </p>
        <List>
          <li>
            <strong className="text-ink">What is stored there:</strong> one file
            per deck with its title, cards, hints, pass mark, scores and
            timestamps, and a small marker file when you delete a deck.
          </li>
          <li>
            <strong className="text-ink">Where:</strong> a hidden folder only
            this app can use (the Google Drive &ldquo;app data&rdquo; folder,
            the Dropbox &ldquo;App folder&rdquo;, or the OneDrive &ldquo;app
            folder&rdquo;). The app cannot see your other files.
          </li>
          <li>
            <strong className="text-ink">Access:</strong> you sign in with your
            own account. The app asks for the minimum permission: Google Drive{" "}
            <code>drive.appdata</code>, Dropbox <code>files.content.read</code>{" "}
            and <code>files.content.write</code> in its own app folder, and
            OneDrive <code>Files.ReadWrite.AppFolder</code>.
          </li>
          <li>
            <strong className="text-ink">Sign-in tokens</strong> are kept in
            your device&rsquo;s secure storage (Keychain or Keystore), never on
            our servers.
          </li>
          <li>
            <strong className="text-ink">
              The developer cannot read your decks.
            </strong>{" "}
            Data goes between your device and your own cloud account.
          </li>
        </List>
      </Section>

      <Section title="Web deck maker">
        <p>
          The{" "}
          <Link href="/applications/flashcards/make" className="a-link">
            deck maker page
          </Link>{" "}
          on this website can send a deck you paste into your own Google Drive.
        </p>
        <List>
          <li>
            Signing in with Google happens in your browser. The access token is
            kept in memory only, is never stored, and is discarded when you
            close or reload the page or choose &ldquo;Disconnect Google&rdquo;.
          </li>
          <li>
            The deck goes from your browser straight to the app&rsquo;s hidden
            folder in your own Drive, using the same minimum permission as the
            app (<code>drive.appdata</code>).
          </li>
          <li>
            Nothing is sent to the developer. The text you paste is checked
            in your browser and never leaves it, except as the deck file saved
            to your own Drive when you press &ldquo;Send to my app&rdquo;.
          </li>
          <li>
            This page sets no cookies, stores nothing in your browser and uses
            no analytics.
          </li>
        </List>
      </Section>

      <Section title="Google API Services User Data Policy">
        <p>
          Mobile Flashcards&rsquo; use and transfer to any other app of
          information received from Google APIs will adhere to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="a-link"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
      </Section>

      <Section title="We do not sell or share your data">
        <p>
          No third party receives your data, other than the storage service you
          chose.
        </p>
      </Section>

      <Section title="Backup files">
        <p>
          &ldquo;Export all decks&rdquo; creates a file you choose where to save
          or share. Importing reads a file you pick. Nothing is uploaded by the
          app for this.
        </p>
      </Section>

      <Section title="Your choices and deleting your data">
        <List>
          <li>
            Disconnect sync in Settings at any time. Your decks on the device
            stay.
          </li>
          <li>
            Settings has &ldquo;Delete synced data&rdquo;, which removes the
            sync files from your cloud storage and disconnects.
          </li>
          <li>
            You can also remove it from the provider: Google Drive &rarr;
            Settings &rarr; Manage apps &rarr; Mobile Flashcards &rarr; Delete
            hidden app data; Dropbox &rarr; Settings &rarr; Connected apps;
            Microsoft account &rarr; Privacy / app permissions.
          </li>
          <li>Deleting the app removes the on-device data.</li>
        </List>
      </Section>

      <Section title="Children">
        <p>
          The app is not directed at children under 13, and it collects no
          personal information.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          Updates are posted on this page with a new date at the top.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about this policy: <Email />.
        </p>
      </Section>
    </div>
  );
}
