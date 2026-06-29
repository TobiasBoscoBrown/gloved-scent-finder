import { useEffect, useMemo, useState } from 'react'
import { track } from './analytics'
import {
  QUESTIONS,
  SCENTS,
  matchScent,
  buildReasoning,
  buildReassurances,
  type Answers,
} from './quiz'

type Stage = 'landing' | 'quiz' | 'result'

const STAR = '★'

/* ----------------------------------------------------------------------- */
/* Small presentational pieces                                             */
/* ----------------------------------------------------------------------- */

function TrustStrip() {
  const items = [
    `4.85 ${STAR}`,
    '1,600+ reviews',
    'Made in the UK',
    'Vegan & cruelty-free',
  ]
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.18em] text-ink/60">
      {items.map((item, i) => (
        <span key={item} className="flex items-center gap-3">
          {i > 0 && <span className="text-taupe">·</span>}
          {item}
        </span>
      ))}
    </div>
  )
}

function Wordmark() {
  return (
    <div className="text-center">
      <span className="font-serif text-2xl tracking-[0.32em] text-ink">gloved</span>
    </div>
  )
}

function Footer() {
  return (
    <footer className="mx-auto mt-12 max-w-md px-6 pb-10 text-center text-[11px] leading-relaxed text-ink/45">
      Independent concept demo built for gloved by Tobias Brown · not affiliated
      with gloved / Tom Daxon.
    </footer>
  )
}

/* ----------------------------------------------------------------------- */
/* Landing                                                                 */
/* ----------------------------------------------------------------------- */

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="mx-auto max-w-md px-6 pt-12 text-center animate-fadeUp">
      <Wordmark />

      <p className="mt-10 text-[12px] uppercase tracking-[0.28em] text-ink/55">
        Scent finder
      </p>
      <h1 className="mt-4 font-serif text-[2.6rem] leading-[1.08] text-ink">
        Find your perfect
        <br />
        gloved scent in
        <br />
        <span className="italic">30 seconds</span>
      </h1>
      <p className="mx-auto mt-5 max-w-xs text-[15px] leading-relaxed text-ink/70">
        The beautifully scented solution to cracked hands. Answer five quick
        questions and we&rsquo;ll match you to the right Hand Care Starter Set.
      </p>

      <button
        onClick={onStart}
        className="group mt-9 inline-flex w-full items-center justify-center rounded-full bg-ink px-8 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-cream shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink/90 active:translate-y-0"
      >
        Start the quiz
        <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
          &rarr;
        </span>
      </button>

      <div className="mt-8">
        <TrustStrip />
      </div>

      <div className="mt-10 rounded-3xl border border-taupe/30 bg-white/40 px-6 py-6 text-left shadow-card">
        <p className="font-serif text-lg italic text-ink">
          &ldquo;Transforms dry hands in just one week.&rdquo;
        </p>
        <p className="mt-2 text-[12px] uppercase tracking-[0.2em] text-ink/55">
          Fine fragrance for the hands — beyond-gentle, non-greasy.
        </p>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------------- */
/* Quiz                                                                    */
/* ----------------------------------------------------------------------- */

function Quiz({
  answers,
  onAnswer,
  onBack,
  step,
}: {
  answers: Answers
  onAnswer: (value: string) => void
  onBack: () => void
  step: number
}) {
  const question = QUESTIONS[step]
  const progress = ((step + 1) / QUESTIONS.length) * 100
  const current = answers[question.id]

  return (
    <div className="mx-auto max-w-md px-6 pt-10">
      <Wordmark />

      {/* progress */}
      <div className="mt-8 flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-[12px] uppercase tracking-[0.2em] text-ink/50 transition-colors hover:text-ink"
          aria-label="Go back"
        >
          &larr; Back
        </button>
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-taupe/25">
          <div
            className="h-full rounded-full bg-ink transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-[12px] tabular-nums tracking-[0.15em] text-ink/50">
          {step + 1}/{QUESTIONS.length}
        </span>
      </div>

      {/* question — keyed so it re-animates on each step */}
      <div key={question.id} className="animate-fadeUp">
        <p className="mt-9 text-[11px] uppercase tracking-[0.28em] text-taupe">
          {question.intent}
        </p>
        <h2 className="mt-3 font-serif text-[2rem] leading-[1.12] text-ink">
          {question.prompt}
        </h2>

        <div className="mt-7 space-y-3">
          {question.options.map((opt) => {
            const selected = current === opt.value
            return (
              <button
                key={opt.value}
                onClick={() => onAnswer(opt.value)}
                className={[
                  'flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all duration-200',
                  selected
                    ? 'border-ink bg-ink text-cream shadow-soft'
                    : 'border-taupe/35 bg-white/50 text-ink hover:border-ink/50 hover:bg-white/80',
                ].join(' ')}
              >
                <span>
                  <span className="block text-[16px] leading-snug">{opt.label}</span>
                  {opt.hint && (
                    <span
                      className={[
                        'mt-0.5 block text-[12px]',
                        selected ? 'text-cream/70' : 'text-ink/50',
                      ].join(' ')}
                    >
                      {opt.hint}
                    </span>
                  )}
                </span>
                <span
                  className={[
                    'ml-4 flex h-5 w-5 flex-none items-center justify-center rounded-full border text-[11px]',
                    selected ? 'border-cream text-cream' : 'border-taupe/60 text-transparent',
                  ].join(' ')}
                >
                  &#10003;
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------------- */
/* Result                                                                  */
/* ----------------------------------------------------------------------- */

function Result({
  answers,
  onRetake,
}: {
  answers: Answers
  onRetake: () => void
}) {
  const scentId = useMemo(() => matchScent(answers), [answers])
  const scent = SCENTS[scentId]
  const reasoning = useMemo(() => buildReasoning(answers, scentId), [answers, scentId])
  const reassurances = useMemo(() => buildReassurances(answers, scentId), [answers, scentId])
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState(false)

  const handleShop = () => {
    track('cta_click', { destination: scent.url, scent: scent.id })
  }

  const handleEmail = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    track('cta_click', { destination: 'email_optin', scent: scent.id })
    setSaved(true)
  }

  return (
    <div className="mx-auto max-w-md px-6 pt-10 animate-fadeUp">
      <Wordmark />

      <p className="mt-9 text-center text-[11px] uppercase tracking-[0.28em] text-taupe">
        Your match
      </p>

      <div className="mt-4 overflow-hidden rounded-3xl border border-taupe/30 bg-white/55 shadow-soft">
        <div className="bg-ink px-6 py-8 text-center text-cream">
          <p className="text-[11px] uppercase tracking-[0.28em] text-cream/60">
            {scent.family}
          </p>
          <h1 className="mt-2 font-serif text-[2.8rem] leading-none">{scent.name}</h1>
          <p className="mt-3 text-[11px] uppercase tracking-[0.24em] text-cream/70">
            Hand Care Starter Set
          </p>
          <p className="mt-2 text-cream">
            <span className="font-serif text-2xl">From £49</span>{' '}
            <span className="text-cream/50 line-through">£112</span>
          </p>
        </div>

        <div className="px-6 py-7">
          <p className="font-serif text-[1.35rem] italic leading-snug text-ink">
            {reasoning}
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
            {scent.description}
          </p>

          <a
            href={scent.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleShop}
            className="group mt-6 flex w-full items-center justify-center rounded-full bg-ink px-8 py-4 text-[13px] font-medium uppercase tracking-[0.22em] text-cream shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink/90"
          >
            Shop your match
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
              &rarr;
            </span>
          </a>

          {/* objection-busting reassurances */}
          <ul className="mt-6 space-y-2.5">
            {reassurances.map((r) => (
              <li key={r} className="flex gap-2.5 text-[13px] leading-relaxed text-ink/75">
                <span className="mt-[3px] text-taupe">&#10003;</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>

          {/* optional, non-gating email capture */}
          <div className="mt-7 rounded-2xl border border-taupe/30 bg-sand/60 px-5 py-5">
            {saved ? (
              <p className="text-center text-[14px] text-ink/75">
                Lovely — your 10% code is on its way. Enjoy your {scent.name}.
              </p>
            ) : (
              <form onSubmit={handleEmail}>
                <label className="block text-[12px] uppercase tracking-[0.2em] text-ink/60">
                  Optional — get 10% off your first set
                </label>
                <div className="mt-3 flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="min-w-0 flex-1 rounded-full border border-taupe/40 bg-white/80 px-4 py-3 text-[14px] text-ink placeholder:text-ink/35 focus:border-ink focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex-none rounded-full border border-ink px-5 py-3 text-[12px] uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-cream"
                  >
                    Send
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-ink/45">
                  No spam. Your result is already unlocked above.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={onRetake}
        className="mx-auto mt-6 block text-[12px] uppercase tracking-[0.2em] text-ink/50 underline-offset-4 transition-colors hover:text-ink hover:underline"
      >
        Retake the quiz
      </button>
    </div>
  )
}

/* ----------------------------------------------------------------------- */
/* App — state machine: landing -> quiz steps -> result                    */
/* ----------------------------------------------------------------------- */

export default function App() {
  const [stage, setStage] = useState<Stage>('landing')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})

  // Fire quiz_complete once we land on the result screen.
  useEffect(() => {
    if (stage === 'result') {
      track('quiz_complete', { scent: matchScent(answers) })
    }
  }, [stage, answers])

  const startQuiz = () => {
    track('quiz_start')
    setAnswers({})
    setStep(0)
    setStage('quiz')
  }

  const handleAnswer = (value: string) => {
    const question = QUESTIONS[step]
    const next = { ...answers, [question.id]: value }
    setAnswers(next)
    track('question_answered', { step: step + 1, question: question.id, answer: value })

    // brief pause so the selection is visible, then advance
    window.setTimeout(() => {
      if (step < QUESTIONS.length - 1) {
        setStep(step + 1)
      } else {
        setStage('result')
      }
    }, 220)
  }

  const handleBack = () => {
    if (step === 0) {
      setStage('landing')
    } else {
      setStep(step - 1)
    }
  }

  const retake = () => {
    setAnswers({})
    setStep(0)
    setStage('landing')
  }

  return (
    <div className="min-h-[100dvh] bg-cream">
      <div className="flex min-h-[100dvh] flex-col">
        <main className="flex-1 pb-6">
          {stage === 'landing' && <Landing onStart={startQuiz} />}
          {stage === 'quiz' && (
            <Quiz
              answers={answers}
              onAnswer={handleAnswer}
              onBack={handleBack}
              step={step}
            />
          )}
          {stage === 'result' && <Result answers={answers} onRetake={retake} />}
        </main>
        <Footer />
      </div>
    </div>
  )
}
