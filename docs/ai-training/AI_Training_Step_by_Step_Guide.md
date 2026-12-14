# ETIMS 2027 AI Assistant - Training Guide (for tomorrow's presentation)

## Part 1 - Simple explanation for your teacher (RAG)
RAG = Retrieval-Augmented Generation. The AI does not guess. Flow:
1. Admin uploads brochure data -> split into small chunks (records) in the database.
2. Visitor asks a question (typed or by voice).
3. Backend finds the most relevant chunks (retrieval).
4. Backend sends chunks + question to the Gemini API (free key).
5. Gemini answers ONLY from those chunks (grounded) -> shown as text and spoken (text-to-speech).
Say: "Our chatbot is RAG-grounded, so it cannot invent dates or fees. Anything not in the knowledge base gets a safe 'not announced yet' answer."

## Part 2 - Upload the data (2 ways, do either)
A) FASTEST: Admin -> AI Knowledge Base -> "Upload File / Document" -> choose ETIMS2027_AI_Knowledge_Base.md -> wait for indexing.
B) MANUAL (better if file upload fails): "Add New Knowledge Record". For each "## [CATEGORY: X] Title" block in the file: Title = heading, Category = X, Content = paragraph, tick "Active & Enabled", Save.

## Part 3 - What to add (gaps vs your current 12 records)
You already have: About/Venue, Tracks (one record), Registration, Sponsors, Volunteers, Fees, Dates, Payment/QR, Paper format, Certificates, Venue directions, Secretariat contact.
Add these NEW ones (all are in the file):
1. T1 to T8 as eight separate records (one per track; the single big Tracks record retrieves badly)
2. Which track should I choose?
3. Review process
4. Publication and indexing (do-not-promise rule)
5. Who can attend
6. Awards and recognition
7. Organising committee + Advisory committee
8. About NSIT + Departments
9. Accommodation
10. Not announced yet (fallback)
Why many small records: RAG works best when one record = one topic.

## Part 4 - Add your website-help records yourself
The brochure does not describe your website features. Write short records only for things you really built, e.g. login with email OTP, PDF-only paper upload (10 MB), payment, downloading Pass and Receipt, Verify Certificate page. Check each against the live site before saving (teachers are strict, no invented facts).

## Part 5 - Gemini system prompt (paste in backend)
You are the ETIMS 2027 AI Assistant for the 1st National Conference at NSIT Bihta, Patna. Answer ONLY using the provided context. If the answer is not in the context, say it has not been announced yet and give etims2027@nsiterp.in and +91 83402 58426. Never invent dates, fees, speakers, indexing or publisher names. Dates are tentative/provisional. Reply in the user's language (English or Hindi). Keep answers short (3-5 sentences) so they sound natural when spoken aloud. Do not use markdown symbols in replies.

## Part 6 - Backend checklist (RAG)
- GEMINI_API_KEY set in Vercel environment variables (free key from Google AI Studio).
- Retrieval: top 3-5 active records by keyword/embedding match; send only those as context.
- Voice input: browser SpeechRecognition (mic button). Voice output: browser speechSynthesis; set lang en-IN / hi-IN. The Stop button should call speechSynthesis.cancel().
- Disabled records must be excluded from retrieval (the "AI ON/OFF" toggle already exists).

## Part 7 - Test before presenting (tick each)
1. Registration fees? -> 5 categories with early/regular.
2. Important dates? -> 7 dates, "provisional".
3. UG student fee? -> Rs 800 early / Rs 1,000 regular.
4. Last date for paper submission? -> 30 March 2027.
5. What are T6 topics? -> physics, chemistry, maths list.
6. Who is the convenor? -> Dr. Atif Hussain + email/phone.
7. Will papers be indexed in Scopus? -> NOT confirmed, no guarantee.
8. Is there online mode? -> Physical mode only announced.
9. Where is NSIT? -> Amhara, Bihta, ~30 km west of Patna.
10. Can I get accommodation? -> Limited, on prior request.
11. Who is the keynote speaker? -> not announced yet.
12. Hindi question, e.g. "Registration fees kitni hai?" -> answers in Hindi/Hinglish.
13. Tap the speaker icon -> reads the answer; Stop works.
14. Ask something random ("who won the cricket match") -> polite refusal / not about ETIMS.
If any test fails, edit that record (use the pencil icon) and retest.

## Part 8 - Demo script (60 seconds)
Open the chatbot -> ask "Registration fees?" -> use the mic for "T1 topics" -> play the voice reply -> ask the Scopus question to show it refuses to guess -> open Admin -> AI Knowledge Base -> show the AI ON/OFF toggle and records -> explain RAG in one line.
