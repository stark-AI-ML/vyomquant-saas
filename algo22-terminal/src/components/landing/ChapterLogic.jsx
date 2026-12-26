/**
 * ChapterLogic — the real builder showcase + interactive side-transition block explorer (`#logic`).
 *
 * Preserves the exact lazy-loaded `<BuilderShowcase />` contract under `#build`
 * (guarded by ShowcaseBoundary + Suspense). Beneath it, a crisp ruled layout keeps
 * all 7 block families, all 8 port types, and the 3 builder capabilities visible
 * while adding a tactile side-transition detail strip when selecting any family.
 */

import { Component, Suspense, lazy, useState } from 'react'
import { Boxes, Brain, Radar } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Aside, Chapter, Fact, Panel, Pillar, TONES } from './chapterParts'
import { INDICATOR_SPRING, sideSlideVariants } from './landingMotion'

const NODE_CATEGORIES = [
  {
    group: 'Data',
    example: 'OHLCV feed · order book',
    emits: 'OHLCV frame, Price series, Scalar series',
    note: 'Source nodes enter on the left lane. They read market candles or order book snapshots and declare no upstream predecessors.',
  },
  {
    group: 'Indicator',
    example: 'RSI · EMA · Supertrend',
    emits: 'Scalar series',
    note: 'Stateful transforms compute indicators bar by bar over price series and pass clean numeric outputs into math or logic nodes.',
  },
  {
    group: 'Math',
    example: 'Z-score · rolling ops',
    emits: 'Scalar series',
    note: 'Rolling normalization, spreads, and ratios stay typed as numeric series so they cannot accidentally act as trade orders.',
  },
  {
    group: 'Logic',
    example: 'Crossover · AND / OR',
    emits: 'Boolean series, Signal',
    note: 'Comparisons and boolean gates turn raw series into clear true/false conditions that legally feed order actions.',
  },
  {
    group: 'Feature engineering',
    example: 'Lag · normalise',
    emits: 'Feature matrix',
    note: 'Builds leak-free lagged and normalized matrices specifically typed for downstream ML predictors.',
  },
  {
    group: 'ML / DL',
    example: 'XGBoost predictor',
    emits: 'Prediction, Scalar series',
    note: 'Trains and evaluates XGBoost models on managed infrastructure as a first-class graph block. Available from Pro Quant.',
  },
  {
    group: 'Action',
    example: 'Order intent · sizing',
    emits: 'Trade intent',
    note: 'Terminal blocks convert validated signals into sized orders that pass pre-trade risk limits before hitting the venue.',
  },
]

const BuilderShowcase = lazy(() => import('./BuilderShowcase'))

class ShowcaseBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export const PORT_TYPES = [
  'OHLCV frame',
  'Price series',
  'Scalar series',
  'Boolean series',
  'Feature matrix',
  'Prediction',
  'Signal',
  'Trade intent',
]

export default function ChapterLogic() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  const selectFamily = (nextIndex) => {
    if (nextIndex === selectedIndex) return
    setDirection(nextIndex > selectedIndex ? 1 : -1)
    setSelectedIndex(nextIndex)
  }

  const activeFamily = NODE_CATEGORIES[selectedIndex]

  return (
    <Chapter
      id="logic"
      lit={['transform', 'logic', 'model']}
      title="What you actually work in"
      intro="The blocks you get, the tests that run, the states an order passes through, and the limits you can arm."
    >
      {/* Real BuilderShowcase — lazy-loaded, untouched real builder NodeCards & legality check */}
      <div id="build" className="mt-10 scroll-mt-20">
        <ShowcaseBoundary>
          <Suspense
            fallback={
              <div
                data-testid="builder-showcase-placeholder"
                aria-hidden="true"
                className="min-h-[64rem] rounded-xl border border-line-default bg-surface-canvas sm:min-h-[56rem] xl:min-h-[23.5rem]"
              />
            }
          >
            <BuilderShowcase />
          </Suspense>
        </ShowcaseBoundary>
      </div>

      {/* Ruled palette + side-transition family inspector */}
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Panel title="Block palette">
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {NODE_CATEGORIES.map(({ group, example }, index) => {
                const isSelected = index === selectedIndex
                return (
                  <li key={group} className="relative">
                    <button
                      type="button"
                      onClick={() => selectFamily(index)}
                      aria-pressed={isSelected}
                      className={`landing-press relative flex w-full items-baseline justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-brand/45 bg-brand-wash/70'
                          : 'border-line-subtle bg-surface-raised/60 hover:border-line-strong hover:bg-surface-raised'
                      }`}
                    >
                      {isSelected ? (
                        <motion.span
                          layoutId="logic-family-indicator"
                          transition={INDICATOR_SPRING}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-lg border border-brand/50"
                        />
                      ) : null}
                      <span className="relative text-body font-semibold text-content-primary">{group}</span>
                      <span className="relative font-mono text-micro text-content-secondary">{example}</span>
                    </button>
                  </li>
                )
              })}
            </ul>

            {/* Side-transitioning readout for the selected block family */}
            <div className="mt-4 overflow-hidden rounded-xl border border-line-default bg-surface-inset/75 p-4">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={activeFamily.group}
                  custom={direction}
                  variants={sideSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="flex flex-col gap-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-micro font-semibold text-content-secondary">
                      Selected family role
                    </span>
                    <span className="font-mono text-micro text-brand">
                      Emits: {activeFamily.emits}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-content-secondary sm:text-sm">
                    {activeFamily.note}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <p className="mb-2.5 mt-5 text-xs font-semibold text-content-secondary">
              Port types — connections are checked against these
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {PORT_TYPES.map((port) => (
                <li
                  key={port}
                  className="rounded-md border border-brand/25 bg-brand-wash px-2 py-0.5 font-mono text-micro text-brand"
                >
                  {port}
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Aside
            title="Seven block families, connected by type"
            body="Because every port declares what it carries, the canvas can reject a wiring mistake at the moment you make it rather than failing at runtime. That is the difference between a diagram tool and a compiler."
            cta="Open the builder"
            more={{ label: 'What the builder does, and what it cannot', to: '/features/strategy-builder' }}
          />
          <Fact
            icon={Brain}
            title="Machine learning as a node"
            body="XGBoost training is configured through the visual interface and runs on managed infrastructure. Available from the Pro Quant tier."
          />
          <Fact
            icon={Radar}
            title="Signal tracing"
            body="Every signal keeps the chain from the bar that triggered it to the order that resulted, so an unexpected fill can be explained rather than guessed at."
          />
        </div>
      </div>

      <div className="mt-8">
        <Pillar
          icon={Boxes}
          title="A canvas, not a code editor"
          body="Compose market feeds, indicators, maths, logic gates, feature engineering and order blocks as a graph. Ports are typed — an OHLCV frame will not connect to a boolean input — so structural mistakes surface while you are drawing, not mid-trade."
          points={['Drag-and-drop DAG builder', 'Validation as you build', 'No Python environment']}
          tone={TONES.brand}
        />
      </div>
    </Chapter>
  )
}
