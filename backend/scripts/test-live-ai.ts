import fetch from 'node-fetch';

const questions = [
  "Registration fees?",
  "Important dates?",
  "UG student fee?",
  "Last date for paper submission?",
  "What are T6 topics?",
  "Who is the convenor?",
  "Will papers be indexed in Scopus?",
  "Is there online mode?",
  "Where is NSIT?",
  "Can I get accommodation?",
  "Who is the keynote speaker?",
  "Registration fees kitni hai?",
  "Who won the cricket match?",
  "List all technical tracks",
  "How do I log in?",
  "What file format is allowed for paper upload?",
  "Where do I download my pass?"
];

async function runLiveTests() {
  console.log("=== RUNNING LIVE ETIMS 2027 AI CHAT VERIFICATION ===");
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    try {
      const res = await fetch('https://etims-2027-usai-ten.vercel.app/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          activeKnowledge: [
            { id: '1', title: 'Registration Fees', category: 'Fees', content: 'Faculty 2500/3000, Industry 3500/4000, UG students 800/1000', isActive: true },
            { id: '2', title: 'Important Dates', category: 'Dates', content: 'Full paper submission: 30 March 2027. Conference: 23-24 July 2027. Provisional.', isActive: true },
            { id: '3', title: 'T6 Applied Science', category: 'Tracks', content: 'Applied and condensed-matter physics, photonics, nanomaterials, chemistry, mathematical modelling.', isActive: true },
            { id: '4', title: 'Secretariat Contact', category: 'Custom Notes', content: 'Convenor: Dr. Atif Hussain. Email: etims2027@nsiterp.in. Phone: +91 83402 58426.', isActive: true },
            { id: '5', title: 'Publication and Indexing', category: 'Rules', content: 'The organising committee is exploring publication arrangements. Indexing is NOT confirmed and no guarantee is made.', isActive: true },
            { id: '6', title: 'Venue', category: 'Venue', content: 'NSIT Bihta is located about 30 km west of Patna in physical mode. Limited accommodation on prior request.', isActive: true },
            { id: '7', title: 'Not announced yet', category: 'FAQs', content: 'Exact keynote speakers, detailed timetable, travel details are not announced yet. Contact etims2027@nsiterp.in.', isActive: true },
            { id: '8', title: 'All 8 Technical Tracks', category: 'Tracks', content: 'T1 Computer Science, T2 Civil, T3 Electrical, T4 Mechanical, T5 ECE, T6 Applied Science, T7 Management, T8 Humanities.', isActive: true },
            { id: '9', title: 'Website Help Login', category: 'Rules', content: 'Participants can log in using email and OTP at /participant/login/.', isActive: true },
            { id: '10', title: 'Website Help Paper Upload', category: 'Rules', content: 'Papers uploaded via portal in PDF format ONLY, max 10MB.', isActive: true },
            { id: '11', title: 'Website Help Pass Download', category: 'FAQs', content: 'Download verified Pass and Receipt from Participant Fees page (/participant/fees/).', isActive: true }
          ]
        })
      });
      const data: any = await res.json();
      console.log(`\n[LIVE TEST ${i+1}] Q: "${q}"\nAnswer: ${data.text}\nSource: ${data.sourceLabel}\n---`);
    } catch (e) {
      console.error(`[LIVE TEST ${i+1}] Q: "${q}" failed:`, e);
    }
  }
}

runLiveTests();
