# UI Brief: NoteProof

## Product and audience
- **Primary user:** A student studying at home with class notes.
- **Their most important task:** Check whether they can retrieve facts from the notes, then see the proof.
- **Demo moment:** Within 10 seconds the judge sees notes on the left, a **Make quiz** button, and the promise that every answer is cited.

## Main flow
1. **Start:** Seeded notes are already loaded. The student can paste, photograph, dictate, or upload notes.
2. **Work:** **Make quiz** builds 5, 10, or 20 questions. The student answers them.
3. **Result:** Score, correct answers, and the source sentence for each item. Missed sentences highlight in the notes.

## Screen and content hierarchy
- **Primary screen:** Split view: notes | quiz.
- **Primary action:** Make quiz, then Check answers.
- **Supporting information:** Citation text under each result.
- **Remove for the demo:** Settings, accounts, history pages.

## Visual direction
- **Mood and references:** Cozy study desk. Warm lamp light, paper texture, note and tool icons, rounded cards, friendly type.
- **Color and type:** Cream background, near-black text, green brand, rust for misses. Nunito, large readable sizes.
- **Layout:** Notes take the left half. Quiz takes the right half. On a narrow screen, notes stack above the quiz.
- **Data presentation:** Score as `4 / 5`. Each result is a short card with the question, the student's answer, and the cited sentence.

## States and accessibility
- [ ] Loading state says the quiz is being built from the notes.
- [ ] Empty notes show a clear prompt. Errors say what to fix.
- [ ] Main flow works at desktop and mobile widths.
- [ ] Correct and incorrect states use text labels, not color alone.
- [ ] Buttons and inputs have labels, focus rings, and keyboard support.
- [ ] Motion is limited to highlighting a cited sentence.

## Demo readiness
- [ ] Seeded photosynthesis notes make the golden path reliable with no paid keys.
- [ ] A failed generate keeps the notes on screen.
- [ ] No secrets appear in screenshots.
- **Known limitation to explain:** Without a model key, questions come from the local citation engine. Every question still has to quote the notes.
