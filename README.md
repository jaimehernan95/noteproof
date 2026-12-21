# NoteProof

Turn lecture notes into a quiz that cites every answer.

NoteProof is a study tool for SLAY HACKS. A student pastes notes, answers a short quiz, and sees the exact source sentence for each item.

- Makes a quiz from lecture notes
- Grounds every question in a cited sentence
- Grades answers and highlights misses in the notes

## Demo

- Live: local demo at `http://127.0.0.1:3000`
- Video: TBD

## Install / run

```sh
git clone https://github.com/OWNER/REPO.git
cd noteproof
node server.js
```

Requires Node 18 or newer. Demo mode works with no paid keys. If `ADAPTION_API_KEY`, `GEMINI_API_KEY`, or `OPENAI_API_KEY` is set, the server tries that model first and falls back to the local citation engine.

## Use

1. Load the sample photosynthesis notes.
2. Click **Make quiz**.
3. Answer the questions and click **Check answers**. The score and cited proof appear on the same screen.

## How it works

The browser sends notes to a small Node server. The server builds multiple-choice questions, stores the quiz in memory, and grades answers. Every citation must appear in the original notes. If a model key is present, model questions are kept only when the citation is an exact quote from the notes.

## Limitations

- Paste-only notes. PDF upload is out of scope.
- Quizzes live in memory and disappear when the server restarts.
- Without a model key, questions come from the local citation engine.

## Security

Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

MIT
