import Link from "next/link";
import { PageHeader } from "components/page-header";
import { getMetadata, myEmail } from "lib/constants";
import { flashcardsPlayUrl } from "lib/applications";

export const metadata = getMetadata({
  title: "Mobile Flashcards",
  path: "/applications/flashcards",
  description:
    "Mobile Flashcards: build flashcard decks, quiz yourself, and track your scores. An Android app by Chidi Orji.",
});

const features = [
  "Create decks and cards (Markdown, code blocks with syntax colours).",
  "Quizzes with pass marks and a scoreboard per deck.",
  "Import decks from a file, or ask an AI chat to make one with the built-in prompt.",
  "Search across all decks and cards; archive decks you are not using.",
  "Export all decks to one backup file and import it back.",
  "Optional sync across devices through your own Google Drive, Dropbox or OneDrive.",
];

const shots = [
  { theme: "light", file: "01-home", alt: "Deck list (light theme)" },
  { theme: "dark", file: "08-quiz-question", alt: "A quiz question (dark theme)" },
];

export default function FlashcardsPage() {
  return (
    <div className="max-w-prose">
      <PageHeader
        kicker="Application"
        title="Mobile Flashcards"
        intro="Build flashcard decks, quiz yourself, and track your scores."
      />

      <a
        href={flashcardsPlayUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block"
      >
        <img
          src="/GetItOnGooglePlay_Badge_Web_color_English.png"
          alt="Get Mobile Flashcards on Google Play"
          width={478}
          height={142}
          className="h-14 w-auto"
        />
      </a>

      <h2 className="mt-12 font-serif text-2xl font-bold">What it does</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
        {features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <h2 className="mt-12 font-serif text-2xl font-bold">
        Make a deck from what you read
      </h2>
      <p className="mt-4 text-muted">
        Copy a ready-made prompt, paste it into your AI chat with the page you
        just read, and send the deck it gives you to your phone through your
        own Google Drive.
      </p>
      <Link href="/applications/flashcards/make" className="btn btn-fill mt-5">
        Make a deck from a page you read
      </Link>

      <h2 className="mt-12 font-serif text-2xl font-bold">Screenshots</h2>
      <ul className="mt-5 flex gap-4">
        {shots.map((s) => (
          <li key={s.file} className="w-36 sm:w-44">
            <img
              src={`/images/flashcards/${s.theme}/${s.file}.jpg`}
              alt={s.alt}
              width={540}
              height={1200}
              loading="lazy"
              className="h-auto w-full border border-rule"
            />
          </li>
        ))}
      </ul>

      <h2 className="mt-12 font-serif text-2xl font-bold">Your data</h2>
      <p className="mt-4 text-muted">
        Your decks live on your device. Sync is optional and goes to your own
        cloud storage. Nothing is sent to the developer. Read the full{" "}
        <Link href="/applications/flashcards/privacy" className="a-link">
          privacy policy
        </Link>
        .
      </p>

      <h2 className="mt-12 font-serif text-2xl font-bold">Contact</h2>
      <p className="mt-4 text-muted">
        Questions or support requests:{" "}
        <a href={`mailto:${myEmail}`} className="a-link">
          {myEmail}
        </a>
        .
      </p>
    </div>
  );
}
