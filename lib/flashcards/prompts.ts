// The prompts shown on /applications/flashcards/make. Keep the "file shape"
// sentence in step with what the Mobile Flashcards app accepts.

const instructions = `Make 25-30 cards that test understanding, not just recall. If the topic is technical, mix theory with code: about half the cards should show code ("what does this do?", "spot the bug", "which property or function?") and the rest should cover concepts and why things work.

File shape: {"id", "title", "passMark" (1-100), "questions": [{"id", "question", "answer", "hint" (optional)}]}. Valid JSON only. Every "id" is a unique UUID v4. "question", "answer" and "hint" are Markdown; put code in fenced blocks that name the language (\`\`\`css, \`\`\`js).`;

export const pagePrompt = `I've just read the page below. Turn it into a flashcard deck and generate it as a downloadable file named [topic-name].json (lowercase, hyphens).

${instructions}

The page:
[paste the page text here, or its link]`;

export const conversationPrompt = `Turn what we've discussed into a flashcard deck and generate it as a downloadable file named [topic-name].json (lowercase, hyphens).

${instructions}`;
