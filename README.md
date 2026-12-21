# NoteProof

Turn lecture notes into a quiz that cites every answer.

NoteProof is a study tool for SLAY HACKS. A student pastes notes, answers a short quiz, and sees the exact source sentence for each item.

![NoteProof demo: sample notes, a cited quiz, graded answers, and highlighted proof](docs/demo.gif)

- Makes a 5, 10, or 20 question quiz from lecture notes
- Accepts pasted notes, a photo, dictation, a public cloud link, or a TXT, PDF, CSV, or Excel file
- Lets the student flag a question, say what to improve, and refine the quiz
- Grounds every question in a cited sentence
- Grades answers, highlights misses, and lets you review or retry
- Saves the current quiz in the browser so a refresh does not wipe it
- Shares the live quiz with a QR code, copy link, or social buttons

## Demo

- Live: [https://noteproof-93sg.onrender.com](https://noteproof-93sg.onrender.com)
- Local: `http://127.0.0.1:3000`
- Video: TBD
- Share: the page includes a QR code, copy link, and social buttons for the live demo.

## Install / run

```sh
git clone https://github.com/jaimehernan95/noteproof.git
cd noteproof
node server.js
```

Requires Node 18 or newer. Demo mode works with no paid keys. If `ADAPTION_API_KEY`, `GEMINI_API_KEY`, or `OPENAI_API_KEY` is set, the server tries that model first and falls back to the local citation engine.

## Use

1. Load the sample notes, or paste, photograph, dictate, or upload your own. Choose 5, 10, or 20 questions.
2. Click **Make quiz**. Review each question and its proof, then mark it or leave feedback.
3. Answer the questions, improve the quiz, or check answers. This browser remembers recent scores and feedback.

## How it works

The browser sends notes to a small Node server. The server builds multiple-choice questions, stores the quiz in memory, and grades answers. Every citation must appear in the original notes. If a model key is present, model questions are kept only when the citation is an exact quote from the notes.

## Limitations

- Photo reading uses a Gemini key when one is set, otherwise Tesseract on the computer running the server. A picture can be notes, a labeled diagram, or a machine part. The quiz still cites the extracted sentences.
- Cloud links must be public Google Drive, Google Docs, or Dropbox files. Private files need to be shared as anyone with the link, or downloaded and uploaded.
- PDFs need selectable text. A scanned PDF should be photographed instead.
- Excel works as `.xlsx` or CSV. Old `.xls` files should be saved as CSV, or the cells can be copied.
- Dictation needs a browser speech API, such as Chrome.
- Progress is saved in this browser only. Clearing site data removes it.
- Without a model key, questions come from the local citation engine.

## Security

Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

MIT
