import Link from "next/link";
import { PageHeader } from "components/page-header";
import { MakeDeck } from "components/flashcards/make-deck";
import { getMetadata } from "lib/constants";

export const metadata = getMetadata({
  title: "Make a Mobile Flashcards deck from a page you read",
  path: "/applications/flashcards/make",
  description:
    "Turn something you read into a Mobile Flashcards deck with any AI chat, then send it to your phone through your own Google Drive.",
});

export default function MakeDeckPage() {
  return (
    <div className="max-w-prose">
      <PageHeader
        kicker="Mobile Flashcards"
        title="Make a deck from what you read"
        intro={
          <>
            Copy a prompt, paste it into your AI chat with the page, then paste
            the deck it gives you back here. Everything is checked in your
            browser. Back to{" "}
            <Link href="/applications/flashcards" className="a-link">
              Mobile Flashcards
            </Link>
            .
          </>
        }
      />
      <MakeDeck />
    </div>
  );
}
