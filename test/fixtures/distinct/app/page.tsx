const rows = [
  { id: "INV-0841", client: "Harborline Logistics", due: "2026-03-04", amount: "12,480.00", state: "overdue" },
  { id: "INV-0840", client: "Petrus & Sons BV", due: "2026-03-19", amount: "3,905.50", state: "open" },
  { id: "INV-0839", client: "Northgate Co-op", due: "2026-03-28", amount: "847.00", state: "open" },
  { id: "INV-0838", client: "Kestrel Rail Authority", due: "2026-02-11", amount: "56,200.00", state: "disputed" },
];

export default function Ledger() {
  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <div className="grid grid-cols-12">
        <aside className="col-span-2 border-r border-[var(--rule)] py-6 pr-3 pl-4">
          <p className="font-[family-name:var(--font-data)] text-[11px] uppercase tracking-[0.18em] text-[var(--ink-3)]">
            Ledger
          </p>
          <ul className="mt-6 space-y-3 font-[family-name:var(--font-data)] text-[12px]">
            {["Unpaid", "Drafts", "Clients", "Exports"].map((item, index) => (
              <li key={item} className={index === 0 ? "border-l-2 border-[var(--signal)] pl-2" : "pl-[10px]"}>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-10 font-[family-name:var(--font-data)] text-[11px] leading-5 text-[var(--ink-3)]">
            Book updated 08:14
            <br />
            by A. Ferreira
          </p>
        </aside>

        <section className="col-span-10 grid grid-cols-12 divide-x divide-[var(--rule)]">
          <div className="col-span-7 px-8 py-6">
            <h1 className="font-[family-name:var(--font-figures)] text-3xl leading-none">
              4 unpaid, 1 overdue 47 days
            </h1>
            <p className="mt-3 max-w-[54ch] text-[13px] leading-6 text-[var(--ink-2)]">
              Harborline has not answered the March reminder. Kestrel filed a dispute against the
              February invoice, so the total on the book is short by 56,200.
            </p>

            <table className="mt-8 w-full border-t border-[var(--rule)] text-[13px] tabular-nums">
              <thead>
                <tr className="font-[family-name:var(--font-data)] text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
                  <th className="py-2 text-left font-normal">Doc</th>
                  <th className="py-2 text-left font-normal">Client</th>
                  <th className="py-2 text-left font-normal">Due</th>
                  <th className="py-2 text-right font-normal">Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-[var(--rule)] align-baseline">
                    <td className="py-3 font-[family-name:var(--font-data)]">{row.id}</td>
                    <td className="py-3 pr-3">{row.client}</td>
                    <td className="py-3 font-[family-name:var(--font-data)]">{row.due}</td>
                    <td
                      className={
                        row.state === "overdue"
                          ? "py-3 text-right text-[var(--alarm)]"
                          : "py-3 text-right"
                      }
                    >
                      {row.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="col-span-3 px-6 py-6">
            <p className="font-[family-name:var(--font-data)] text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
              Aging
            </p>
            <dl className="mt-4 space-y-3 text-[13px] tabular-nums">
              <div className="flex items-baseline justify-between border-b border-dotted border-[var(--rule)] pb-2">
                <dt className="text-[var(--ink-2)]">0 to 30</dt>
                <dd className="font-[family-name:var(--font-figures)]">4,752</dd>
              </div>
              <div className="flex items-baseline justify-between border-b border-dotted border-[var(--rule)] pb-2">
                <dt className="text-[var(--ink-2)]">31 to 60</dt>
                <dd className="font-[family-name:var(--font-figures)] text-[var(--alarm)]">12,480</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-[var(--ink-2)]">60 plus</dt>
                <dd className="font-[family-name:var(--font-figures)]">0</dd>
              </div>
            </dl>
            <p className="mt-8 text-[12px] leading-5 text-[var(--ink-3)]">
              Two clients pay by bank transfer and never use the portal. Ask Ferreira before
              sending a reminder by hand.
            </p>
          </div>

          <div className="col-span-2 py-6 pr-6 pl-5">
            <p className="font-[family-name:var(--font-data)] text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
              Next
            </p>
            <ol className="mt-4 space-y-4 text-[12px] leading-5">
              <li>Chase Harborline by phone; email bounces.</li>
              <li>Wait on Kestrel dispute review, opens 4 Mar.</li>
              <li>Export the co-op invoices for the accountant.</li>
            </ol>
            <p className="mt-10 font-[family-name:var(--font-data)] text-[11px] text-[var(--ink-3)]">
              Nothing here posts to the book automatically.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
