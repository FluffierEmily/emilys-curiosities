// What a sceptic asks first about the whole package, with the proposal's answers.
// The text follows research/policy-proposal.md section 7, which sorts the objections into primary and secondary.
import type { Sceptic } from '../landing/page';

export const sceptic: Sceptic = {
  intro: 'What a sceptic asks first, and the honest answers.',
  source: 'proposalRisks',
  primary: [
    {
      question: 'Is the full standard ever paid to everyone?',
      answer:
        'Not on the money named here. From year 8, 27.9 million adults under 65 without children are paid 70% of the adult amount; 13.0 million of them have no earnings. Their housing, health care, child care and food are covered in full. The three steps that end this cost 2.01% of GDP a year and have no named tax at the central estimate. If all three are not in force by year 12, the board publishes the gap and the options and Congress must vote under fast-track rules.',
      status: 'Accepted limitation',
    },
    {
      question: 'What if people cut work more than the central estimate?',
      answer:
        'The model already expects 20.1 million fewer people in work, because people in the floor’s range keep about 15 cents of each extra dollar of what their job costs the employer. If the response is as strong as the high case, earnings fall 42% and the package is 7–9% of GDP short in every phase. The shortfall rule raises a few tenths; the rest is borrowing until Congress adds taxes.',
      status: 'Accepted limitation; not resolved',
    },
    {
      question: 'Can a federal land value tax of 5% and 8% be assessed, collected and upheld?',
      answer:
        'It has no official score. It halves the price of taxed land on the day the law passes and lands on whoever owns land that day. Its protections (the allowance, the refund, deferral and a transition fund of 0.8% of GDP) rest on an assumed number of owners in negative equity. Separate land assessments must be built in every county. And it may be a direct tax that the Constitution requires to be apportioned {{proposalN10}}; the same question hangs over the wealth tax.',
      status: 'Accepted limitation on the scoring and the losses; the constitutional question is open',
    },
    {
      question: 'Is a surplus of 0.06% of GDP a real margin?',
      answer:
        'No. Any one of five costed risks turns the year-15 balance negative {{proposalCost}}. The reserve of 8.8% of GDP is the margin, and it is spent within the first year after launch in the high case.',
      status: 'Accepted limitation',
    },
    {
      question: 'Would voters pass it and keep it?',
      answer:
        'New taxes of about 12.4% of GDP take the US tax take to about 38% of GDP (about 41% counting the employers’ health contribution), the top half of households pays on net, and a later Congress can repeal the statute by simple majority.',
      status: 'Accepted limitation',
    },
  ],
  secondary: [
    {
      question: 'Will hospitals and doctors accept public prices, and will the 10% contribution hold?',
      answer: 'Unknown. Employer-plan prices would add 1.06% of GDP, and a contribution that yields 20% less would add 0.67. In time the contribution is likely to come out of pay {{proposalN6}}.',
    },
    {
      question: 'Will social homes add homes?',
      answer: 'Between none and 4.2 million of the 9 million, depending on how far they displace private building. The costing does not rely on added supply {{proposalN4}}.',
      status: 'Accepted limitation',
    },
    {
      question: 'How many adults who share a home will form their own households?',
      answer:
        '5% by year 8 is booked; twice that costs 0.28% of GDP more. Partners with no child and no joint lease remain two units. Whether the homes can be found without pushing rents past the ceilings is not known {{proposalN3}}.',
      status: 'Accepted limitation',
    },
    {
      question: 'Can the care and building jobs be staffed?',
      answer:
        'Child care needs about 0.8 million more workers, home care 0.3 million and the building program up to 0.6 million. A $4-an-hour premium is booked; whether it is enough is an assumption {{proposalN7}}. Robotics and the building corps still leave a draw of about 300,000 workers a year on the existing trades {{proposalN4}}.',
      status: 'Accepted limitation',
    },
    {
      question: 'What happens to a displaced worker after the job-loss tier’s 24 months?',
      answer:
        'They fall to the 70% amount unless a remaining step has taken effect by then {{proposalN1}}. If AI cuts earnings by a quarter and output does not rise, the plan runs 2.0–4.0% of GDP short and the steps do not happen without new taxes on capital {{proposalSustain}}.',
    },
    {
      question: 'Will the 60-vote rights bill pass?',
      answer: 'It may not. The money still flows through the budget bill; the power to sue and the zoning rules are lost {{proposalN9}}.',
    },
    {
      question: 'What thresholds should trigger shock mode, the shortfall rule and the shift from allowances to master leases?',
      answer:
        'They are not set in this proposal. The reserve line for the shortfall rule is 2% of GDP; the employment line for shock mode and the vacancy line for master leases are left to the statute.',
    },
  ],
};
