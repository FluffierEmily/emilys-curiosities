// One plain sentence per map arrow, keyed `${from}>${to}` like map-layout ROUTES.
// Each note restates research/policy-proposal.md (and content.ts); no new facts or numbers.
export const flowNotes: Record<string, string> = {
  'P3>ACCOUNT': 'The tax on company profits above a normal return is the account’s main source of money.',
  'P2>ACCOUNT': 'Each year the citizen wealth fund pays a fixed 3% of its value into the account, under a protected payout rule.',
  'P5>ACCOUNT': 'Taxes on future rises in land value and on energy, mineral and water rents flow into the account.',
  'P7>ACCOUNT': 'Only in a late phase, if AI systems come to own and run much of the economy: a small yearly charge on that AI capital.',
  'ACCOUNT>P1': 'The account pays out its normal yearly inflow, as estimated by an independent panel. A reserve covers good and bad years, so the dividend doesn’t swing with profits.',
  'P9>P1': 'An independent board may add a little newly created money to keep incomes on track. It pauses when inflation leaves its 1–3% target band.',
  'P1>HOUSEHOLDS': 'Every citizen gets the same payment.',
  'P8>HOUSEHOLDS': 'A voluntary job guarantee, retraining and wage insurance bridge the years before the dividend and fund grow.',
  'HOUSEHOLDS>FIRMS': 'People spend the dividend, and firms compete for that spending.',
  'FIRMS>HOUSEHOLDS': 'When firms compete, the lowest-cost producer wins, so AI’s savings reach people as lower prices.',
  'P4>FIRMS': 'Antitrust, price caps on natural monopolies and public options push firms to pass cost savings on.',
  'P3>P4': 'The rent tax measures excess profit. Markets where it persists trigger a competition study.',
  'FIRMS>P2': 'Each year large companies give the citizen fund new non-voting shares equal to 1% of their shares.',
  'P6>P5': 'Building more housing, power and grid shrinks the scarcity that land and resource taxes would otherwise have to capture.',
};
