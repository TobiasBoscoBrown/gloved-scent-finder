/**
 * quiz.ts
 * Quiz data + deterministic scent-matching logic for the gloved scent-finder.
 *
 * Scoring model (kept simple, deterministic, transparent):
 *  - Q3 ("Which mood are you drawn to?") is the PRIMARY scent driver. Each of
 *    its options maps directly to a scent.
 *  - Q2 ("How does your skin feel about fragrance?") with the "sensitive"
 *    answer is a hard OVERRIDE to Unscented, regardless of Q3.
 *  - Q1 / Q4 / Q5 do not change the scent; they personalise the reasoning line
 *    and the objection-busting reassurances on the result screen.
 */

export type ScentId = 'cedarwood' | 'petitgrain' | 'soft-nude' | 'unscented'

export interface QuizOption {
  /** stable key used for scoring + analytics */
  value: string
  /** label shown to the user */
  label: string
  /** optional supporting line */
  hint?: string
}

export interface QuizQuestion {
  id: 'q1' | 'q2' | 'q3' | 'q4' | 'q5'
  /** the part of the funnel this question addresses (for the demo narrative) */
  intent: string
  prompt: string
  options: QuizOption[]
}

export interface Scent {
  id: ScentId
  name: string
  family: string
  description: string
  /** real gloved Starter Set product URL */
  url: string
}

export const SCENTS: Record<ScentId, Scent> = {
  cedarwood: {
    id: 'cedarwood',
    name: 'Cedarwood',
    family: 'Warm & woody',
    description:
      'A grounding, warm-woody fragrance — quietly luxurious and never sweet. Like the calm of a cedar-lined dressing room.',
    url: 'https://www.gloved.co.uk/products/cedarwood-hand-care-starter-set',
  },
  petitgrain: {
    id: 'petitgrain',
    name: 'Petitgrain',
    family: 'Fresh & green',
    description:
      'Bright, green and citrus-fresh — crisp orange leaf that wakes the senses without ever feeling sharp.',
    url: 'https://www.gloved.co.uk/products/cedarwood-hand-care-starter-set-copy',
  },
  'soft-nude': {
    id: 'soft-nude',
    name: 'Soft Nude',
    family: 'Soft & clean skin-musk',
    description:
      'A soft, clean skin-musk — the barely-there warmth of fresh skin. Intimate, comforting and endlessly wearable.',
    url: 'https://www.gloved.co.uk/products/soft-nude-hand-care-starter-set',
  },
  unscented: {
    id: 'unscented',
    name: 'Unscented',
    family: 'Fragrance-free',
    description:
      'All of the beyond-gentle, non-greasy care — with no fragrance at all. Made for sensitive skin and fragrance-shy hands.',
    url: 'https://www.gloved.co.uk/products/unscented-hand-care-starter-set',
  },
}

export const QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    intent: 'Suitability',
    prompt: 'What bothers you most about your hands right now?',
    options: [
      { value: 'dryness', label: 'Dryness & cracking', hint: 'Tight, painful, splitting skin' },
      { value: 'tightness', label: 'Tightness after washing', hint: 'That stripped, squeaky feeling' },
      { value: 'texture', label: 'Rough, uneven texture', hint: 'Skin that has lost its softness' },
      { value: 'scent', label: 'I just want a beautiful scent', hint: 'My hands are fine — tempt me' },
    ],
  },
  {
    id: 'q2',
    intent: 'Fragrance sensitivity',
    prompt: 'How does your skin feel about fragrance?',
    options: [
      { value: 'love', label: 'I love a scent I can notice', hint: 'Give me something to enjoy' },
      { value: 'subtle', label: 'Prefer something soft & subtle', hint: 'Present, but never loud' },
      { value: 'sensitive', label: "Sensitive — I'd rather skip fragrance", hint: 'Care without the scent' },
    ],
  },
  {
    id: 'q3',
    intent: 'Scent family (primary driver)',
    prompt: 'Which mood are you drawn to?',
    options: [
      { value: 'cedarwood', label: 'Warm & woody', hint: 'Grounding, cosy, refined' },
      { value: 'petitgrain', label: 'Fresh & green', hint: 'Crisp, citrus, awake' },
      { value: 'soft-nude', label: 'Soft & clean skin-musk', hint: 'Barely-there, comforting' },
      { value: 'unscented', label: 'Skip scent', hint: 'I prefer fragrance-free' },
    ],
  },
  {
    id: 'q4',
    intent: 'Usage / objection',
    prompt: 'When will you reach for it most?',
    options: [
      { value: 'desk', label: 'All day at my desk' },
      { value: 'washing', label: 'After lots of hand-washing' },
      { value: 'on-the-go', label: 'On the go' },
      { value: 'overnight', label: 'Overnight repair' },
    ],
  },
  {
    id: 'q5',
    intent: 'Motivation',
    prompt: 'What matters most to you?',
    options: [
      { value: 'reverse', label: 'Reverse dryness fast' },
      { value: 'scent', label: 'A scent I love' },
      { value: 'eco', label: 'Clean & eco' },
      { value: 'gift', label: "It's a gift" },
    ],
  },
]

export type Answers = Partial<Record<QuizQuestion['id'], string>>

/**
 * Deterministic match:
 *   1. Q2 "sensitive" -> hard override to Unscented.
 *   2. Otherwise Q3 maps directly to its scent.
 *   3. Fallback (shouldn't happen in normal flow) -> Soft Nude, the most
 *      universally wearable option.
 */
export function matchScent(answers: Answers): ScentId {
  if (answers.q2 === 'sensitive') return 'unscented'

  const q3 = answers.q3 as ScentId | undefined
  if (q3 && q3 in SCENTS) return q3

  return 'soft-nude'
}

/** Human-readable "Because you told us…" reasoning line. */
export function buildReasoning(answers: Answers, scentId: ScentId): string {
  const parts: string[] = []

  if (answers.q2 === 'sensitive') {
    parts.push('you prefer to skip fragrance')
  } else {
    const moodMap: Record<string, string> = {
      cedarwood: "you're drawn to warm, woody scents",
      petitgrain: 'you love fresh, green brightness',
      'soft-nude': 'you like a soft, clean skin-musk',
      unscented: 'you prefer fragrance-free care',
    }
    if (answers.q3 && moodMap[answers.q3]) parts.push(moodMap[answers.q3])
  }

  const concernMap: Record<string, string> = {
    dryness: 'your hands feel dry and cracked',
    tightness: 'they feel tight after washing',
    texture: 'the texture feels rough',
    scent: 'you simply want a beautiful scent',
  }
  if (answers.q1 && concernMap[answers.q1]) parts.push(concernMap[answers.q1])

  const reason = parts.length
    ? parts.join(', and ')
    : 'of what you told us'

  return `Because ${reason}, ${SCENTS[scentId].name} is your match.`
}

/**
 * Result-screen objection-busting reassurances, tailored to the answers.
 * Always returns 3 concise, conversion-oriented lines.
 */
export function buildReassurances(answers: Answers, scentId: ScentId): string[] {
  const out: string[] = []

  if (scentId === 'unscented' || answers.q2 === 'sensitive') {
    out.push('Sensitive skin? Unscented gives the exact same beyond-gentle care, with no fragrance at all.')
  } else {
    out.push('Worried about grease? The Instant-Absorb Hand Lotion sinks in fast — never sticky, never heavy.')
  }

  if (answers.q1 === 'dryness' || answers.q5 === 'reverse') {
    out.push('Cracked, dry hands? Reviewers see a transformation in just one week.')
  } else if (answers.q4 === 'washing') {
    out.push('Washing your hands all day? This rebuilds the moisture that soap strips away.')
  } else {
    out.push('Vegan, cruelty-free and made in the UK — care you can feel good about.')
  }

  out.push('Not sure? Rated 4.85 from 1,600+ reviews, with free UK shipping over £40.')

  return out
}
