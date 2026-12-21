# NoteProof

Turn lecture notes into a quiz that cites every answer.

## Inspiration

Study tools often stop at "here is a quiz." A student can re-read the same notes for an hour and still not know which facts they can actually retrieve. A generic AI quiz can make that worse: it may sound confident and still invent an answer that is not in the notes.

I wanted a smaller, stricter loop. The student brings their own notes. The app asks a short quiz. Every answer has to point back to a sentence that is already on the page. If the proof is missing, the question does not belong in the quiz.

That idea also fits people who study from more than a typed page: a science diagram, an architecture sketch, or a photo of a machine part. They still need the same check. What is this? What is wrong here? Show me the sentence that supports the answer.

## What it does

NoteProof turns a student's own notes into a cited quiz.

1. The student adds notes by pasting, photographing a page or diagram, dictating, uploading a TXT, PDF, CSV, or Excel file, or loading a public Google Drive, Google Docs, or Dropbox link.
2. They choose 5, 10, or 20 questions and click **Make quiz**.
3. Each question is multiple choice. The answer must appear in a cited sentence from those notes.
4. The student can mark a question **Looks right** or **Needs improvement**, type or speak what should change, and refine the quiz.
5. After **Check answers**, NoteProof shows the score, the correct choice, and the source sentence. Missed sentences highlight in the notes.
6. The student can review, retry the same quiz up to 3 times, make a new quiz that prefers unused questions, or clear and start again. The current quiz stays in the browser after a refresh.

The product rule is simple. Let $N$ be the notes, $c$ the citation, and $a$ the answer. A question is kept only when

$$
c \subseteq N \quad \text{and} \quad a \in c
$$

If a model writes a question whose citation is not an exact quote from the notes, NoteProof drops it.

## How we built it

NoteProof is a small web app with no extra npm packages.

- The browser UI is HTML, CSS, and JavaScript. It keeps the current quiz in `localStorage` and a short study memory of recent scores, misses, and feedback.
- A Node HTTP server exposes `/api/quiz`, `/api/grade`, `/api/extract`, `/api/ocr`, `/api/link`, and `/api/refine`.
- The local citation engine splits the notes into sentences and builds fill-in-the-blank and true/false questions from those sentences.
- If `GEMINI_API_KEY`, `ADAPTION_API_KEY`, or `OPENAI_API_KEY` is set, the server can ask that model for questions. Model items survive only when the citation check passes. If the model fails, the local engine still builds the quiz.
- File upload uses a small extractor for TXT, CSV, PDF text, and `.xlsx`.
- A photo first tries Gemini vision when a key is present, then falls back to Tesseract OCR. The extracted sentences become the notes, and the quiz still has to cite them.
- Public cloud links are rewritten to a download or export URL. Only Google Drive, Google Docs, and Dropbox hosts are allowed.
- Refine uses the student's flags and spoken or typed notes. Gemini can rewrite the quiz when a key is present. Otherwise the citation engine prefers the requested topics and can skip true/false items.

The demo path works with no paid key. Sample photosynthesis notes are included so a judge can make a quiz immediately.

## Challenges we ran into

The hard part was keeping the quiz honest after every new input path.

Model questions often failed the citation check. A fluent prompt is not enough if the quoted sentence is not exactly in the notes. The fix was to treat the local engine as the real fallback, not as a demo stub.

Gemini model names also moved. Some flash models returned 404 or 503. The working default became `gemini-3.1-flash-lite`, with a retry and a local fallback when the model is busy.

Photos and diagrams were messy. OCR can scramble a page. A vision model can read labels, then add extra sentences about the image itself. NoteProof now asks for plain study sentences, strips leftover bullets, and still tells the student to check the extracted text before making a quiz.

Cloud links looked simple and were not. A public Google Doc export redirects to a `googleusercontent.com` host. The first allowlist rejected that redirect. Private files still fail, which is the correct result: the student has to share the file or upload it.

The quiz also had to survive real study behavior. Students asked for 10 and 20 questions, fewer repeats, retries, review, refresh restore, and a way to say "this question needs work." Those features had to keep the same citation rule.

## Accomplishments that we're proud of

- A working cited quiz: every kept answer points to a sentence from the student's notes.
- A demo that runs with `node server.js` and no paid API key.
- More than one way to bring notes in: paste, photo, voice, file, and public cloud link.
- A human review step. The student can flag a weak question, say what to improve by text or voice, and refine the quiz.
- A study loop that remembers progress in the browser: longer quizzes, unused-question preference, retries, review, clear, and back to top.
- A public repo with tests for quiz length, unused questions, file extract, feedback, and cloud-link rewriting: [github.com/jaimehernan95/noteproof](https://github.com/jaimehernan95/noteproof).

## What we learned

A study quiz is useful when the student can check the proof. The citation rule did more for trust than a longer prompt.

A model is helpful for rewrite, photo reading, and variety. It is not the source of truth. The notes are.

Fallbacks are part of the product. Keys fail, model names change, OCR is imperfect, and a cloud file may be private. The app has to say what happened and keep the student on a path that still works.

Human review belongs in the loop. The student is the one who knows whether a question is fair. Agents can draft and refine. The person studying still decides.

## What's next for NoteProof

The live demo is already at [https://noteproof-93sg.onrender.com](https://noteproof-93sg.onrender.com). Next, the review loop can grow into a small set of specialist jobs: import the notes, plan the quiz, check every citation, and refine flagged items. A planner can split the work. A reviewer can catch unsupported questions before the student sees them. Later, those jobs can be exposed over MCP so another agent can ask NoteProof for a cited quiz and get the proof back.

Private Google Drive files will need a real sign-in flow. Diagram and machine-part photos need tighter reading, because a wrong label should never become a quiz fact. The same rule stays in place: if the sentence is not in the notes, the question does not ship.
