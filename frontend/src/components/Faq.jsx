const QUESTIONS = [
  ["How does booking work?", "Pick an event, choose how many seats and confirm. The booking is immediate and the seat count drops right away."],
  ["Can I cancel my tickets?", "Yes, free of charge any time before the event starts. The seats go back on sale immediately."],
  ["Will my ticket price ever change after booking?", "No. A booking keeps the price you paid when you confirmed it."],
  ["Where do I find my ticket pass / QR code?", "Every confirmed pass and its QR code is under My bookings."],
];

export default function Faq() {
  return (
    <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-4 pb-16">
      <h2 id="faq-title" className="headline text-2xl">
        Questions
      </h2>
      <div className="mt-4 space-y-2">
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} className="rounded-2xl border border-amber-200/15 bg-[#1c1214]">
            <summary className="cursor-pointer px-4 py-3 font-bold">{question}</summary>
            <p className="px-4 pb-4 text-sm text-cream">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
