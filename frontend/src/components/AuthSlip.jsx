/** Box-office poster with a ticket slip printing out of the dispenser; holds the auth forms. */
export default function AuthSlip({ title, children }) {
  return (
    <main className="on-red flex min-h-screen flex-col items-center bg-crimson px-4 py-10">
      <p className="display text-center text-6xl text-paper sm:text-8xl">
        You are
        <br />
        invited
      </p>
      <div className="mt-8 w-full max-w-md">
        <div className="relative z-10 rounded-lg border border-black/20 bg-linear-to-b from-neutral-200 to-neutral-400 p-4 shadow-lg">
          <div className="h-2.5 rounded-full bg-ink" />
        </div>
        <div className="-mt-5 overflow-hidden px-5">
          <div className="paper serrated print bg-paper px-6 pt-10 pb-12">
            <h1 className="display mb-6 border-b-2 border-ink pb-3 text-center text-4xl">{title}</h1>
            {children}
          </div>
        </div>
      </div>
      <p className="mt-6 font-mono text-sm font-bold text-paper">ADMIT ONE</p>
    </main>
  );
}
