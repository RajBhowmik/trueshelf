import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react";

import LandingNav from "../components/LandingNav";
import StockoutReveal from "../components/StockoutReveal";
import Reveal from "../components/Reveal";
import Eyebrow from "../components/Eyebrow";
import DisplayHeading from "../components/DisplayHeading";
import SplitText from "../components/SplitText";
import StatCounter from "../components/StatCounter";
import PullQuote from "../components/PullQuote";
import SpotlightCard from "../components/SpotlightCard";
import MagneticCard from "../components/MagneticCard";
import TestimonialCard from "../components/TestimonialCard";
import MarqueeBand from "../components/MarqueeBand";
import PricingTier from "../components/PricingTier";
import FAQRow from "../components/FAQRow";
import ShimmerButton from "../components/effects/ShimmerButton";
import BorderBeam from "../components/effects/BorderBeam";
import NumberTicker from "../components/effects/NumberTicker";
import { fadeUp, staggerContainer, splitChars } from "../lib/motion-presets";

export default function Landing() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const goRegister = () => navigate("/login?mode=register");

  return (
    <div style={{ background: "var(--surface)" }}>
      <LandingNav />

      {/* ── 1. HERO ── */}
      <section className="max-w-[1400px] mx-auto px-4 md:px-8 pt-12 md:pt-20 pb-16 md:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 min-w-0">
            <Eyebrow accent>Demand intelligence</Eyebrow>
            <h1
              className="mt-4 font-semibold tracking-tight leading-[1.03]"
              style={{ fontSize: "clamp(2.4rem, 5.4vw, 4rem)", color: "var(--text-1)", overflowWrap: "anywhere" }}
            >
              <SplitText by="word" variants={splitChars}>
                Your bestsellers aren't slowing down.
              </SplitText>{" "}
              <span style={{ color: "var(--brand)" }}>
                <SplitText by="word" variants={splitChars}>
                  They're selling out.
                </SplitText>
              </span>
            </h1>
            <p className="mt-6 text-base md:text-lg leading-relaxed max-w-xl" style={{ color: "var(--text-2)" }}>
              When a fast mover hits zero on-hand, your POS records a flat line and your forecast learns the
              silence as truth. TrueShelf reconstructs the demand you never recorded — so you stop under-buying
              the products that actually move.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/login?mode=register">
                <ShimmerButton background="var(--brand)" className="text-sm font-medium px-6 py-3">
                  Book a pilot
                </ShimmerButton>
              </Link>
              <a href="#how" className="btn-secondary text-sm h-12 px-5 inline-flex items-center gap-1.5">
                See the signal
                <Icon icon="lucide:arrow-down" className="w-4 h-4" />
              </a>
            </div>
            <p className="mt-5 mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>
              Built for 50–200-store specialty hardgoods chains
            </p>
          </div>

          <div className="lg:col-span-7 min-w-0">
            <StockoutReveal />
          </div>
        </div>
      </section>

      {/* ── 2. THE GAP ── */}
      <Reveal as="section" className="py-20 md:py-28" style={{ background: "var(--surface-2)" }}>
        <div className="max-w-3xl mx-auto px-4 md:px-8 text-center">
          <Eyebrow>The compounding error</Eyebrow>
          <DisplayHeading level={2} className="mt-4">
            Every zero-inventory week trains tomorrow's order to be smaller.
          </DisplayHeading>
          <p className="mt-6 text-base md:text-lg leading-relaxed max-w-xl mx-auto" style={{ color: "var(--text-2)" }}>
            The error doesn't reset between cycles. A stockout suppresses recorded sales, the model lowers next
            week's forecast, you buy less, and it sells out again sooner. The gap widens quietly on your fastest
            movers — exactly where it costs the most.
          </p>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
            <GapStat value={31} suffix="%" label="Demand lost to stockouts on fast movers" />
            <GapStat value={4} suffix="×" label="Cycles a single stockout compounds across" />
            <GapStat value={12} label="SKUs typically drifting per chain per week" />
          </div>
          <p className="mt-8 mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>
            Figures illustrate the mechanism — your pilot reports your own numbers
          </p>
        </div>
      </Reveal>

      {/* ── 3. HOW IT SEES ── */}
      <Reveal as="section" id="how" className="py-20 md:py-28">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="max-w-2xl">
            <Eyebrow accent>How it sees through the gap</Eyebrow>
            <DisplayHeading level={2} className="mt-4">
              Ingest, detect, reconstruct, recommend.
            </DisplayHeading>
            <p className="mt-5 text-base leading-relaxed" style={{ color: "var(--text-2)" }}>
              We read your on-hand levels and replenishment cadence, find the windows where the shelf was empty,
              and rebuild the demand the POS line never recorded.
            </p>
          </div>

          <div className="mt-12 grid md:grid-cols-4 gap-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="card scroll-fade-in p-6 relative" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-[10px]" style={{ background: "var(--accent-soft, var(--surface-2))" }}>
                    <Icon icon={s.icon} className="w-5 h-5" style={{ color: "var(--accent)" }} />
                  </span>
                  <span className="mono text-[11px] tabular-nums" style={{ color: "var(--text-2)" }}>0{i + 1}</span>
                </div>
                <h3 className="text-lg font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{s.body}</p>
                {i < STEPS.length - 1 && (
                  <Icon icon="lucide:arrow-right" className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 z-10" style={{ color: "var(--hairline-strong)" }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ── 4. BENTO CAPABILITIES ── */}
      <Reveal as="section" id="capabilities" className="py-20 md:py-28" style={{ background: "var(--surface-2)" }}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="max-w-2xl">
            <Eyebrow>What planners touch weekly</Eyebrow>
            <DisplayHeading level={2} className="mt-4">
              Not 2,000 SKUs to audit. The twelve that are drifting.
            </DisplayHeading>
          </div>

          <motion.div
            variants={reduce ? undefined : staggerContainer}
            initial={reduce ? undefined : "hidden"}
            whileInView={reduce ? undefined : "visible"}
            viewport={{ once: true, margin: "-12%" }}
            className="mt-12 grid grid-cols-1 md:grid-cols-3 auto-rows-[minmax(0,1fr)] gap-4"
          >
            <motion.div variants={reduce ? undefined : fadeUp} className="md:col-span-2">
              <MagneticCard className="card h-full p-7 flex flex-col justify-between">
                <div>
                  <Icon icon="lucide:shopping-cart" className="w-6 h-6" style={{ color: "var(--brand)" }} />
                  <h3 className="mt-4 text-xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
                    Weekly buy-quantity engine
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed max-w-md" style={{ color: "var(--text-2)" }}>
                    Corrected demand plus lead time and a service-level safety buffer becomes a single number you
                    can approve or adjust — with a confidence score on every line.
                  </p>
                </div>
                <div className="mt-6 flex items-baseline gap-2">
                  <span style={{ color: "var(--brand)" }}>
                    <NumberTicker value={94} className="text-4xl font-semibold tabular-nums" />
                  </span>
                  <span className="text-sm" style={{ color: "var(--text-2)" }}>% of lines approved without edit</span>
                </div>
              </MagneticCard>
            </motion.div>

            <motion.div variants={reduce ? undefined : fadeUp} className="md:row-span-2">
              <SpotlightCard variant="lift" className="h-full p-7 flex flex-col">
                <div className="flex items-center justify-between">
                  <Icon icon="lucide:activity" className="w-6 h-6" style={{ color: "var(--accent)" }} />
                  <span className="relative flex h-2.5 w-2.5">
                    {!reduce && (
                      <span className="absolute inline-flex h-full w-full rounded-full opacity-70 animate-ping" style={{ background: "#d97706" }} />
                    )}
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: "#d97706" }} />
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>Drift watchlist</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                  Per-SKU accuracy and bias, ranked by how fast they're drifting. The amber dot pulses the moment a
                  SKU crosses threshold.
                </p>
                <div className="mt-auto pt-6 grid gap-2">
                  {["PT-Drill-18V", "PN-Satin-White", "OD-Hose-50ft"].map((sku, i) => (
                    <div key={sku} className="flex items-center justify-between text-xs" style={{ color: "var(--text-2)" }}>
                      <span className="mono truncate">{sku}</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: i === 0 ? "#d97706" : "var(--hairline-strong)" }} />
                        {i === 0 ? "drifting" : "stable"}
                      </span>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </motion.div>

            <motion.div variants={reduce ? undefined : fadeUp}>
              <SpotlightCard className="h-full p-7">
                <Icon icon="lucide:tag" className="w-6 h-6" style={{ color: "var(--brand)" }} />
                <h3 className="mt-4 text-lg font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>Promo lift and elasticity</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                  Price elasticity and promo-lift tags per SKU, with actuals tracked against estimate.
                </p>
              </SpotlightCard>
            </motion.div>

            <motion.div variants={reduce ? undefined : fadeUp}>
              <SpotlightCard className="h-full p-7">
                <Icon icon="lucide:pen-line" className="w-6 h-6" style={{ color: "var(--brand)" }} />
                <h3 className="mt-4 text-lg font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>Override and outcome capture</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                  Capture substitutions and lost-sale notes with a reason — and feed them back to retraining.
                </p>
              </SpotlightCard>
            </motion.div>
          </motion.div>
        </div>
      </Reveal>

      {/* ── 5. PROOF ── */}
      <Reveal as="section" className="py-20 md:py-28">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <PullQuote attribution="Replenishment lead, regional hardware chain">
              We stopped re-explaining why our top sellers always ran short. The order just came in right.
            </PullQuote>
            <TestimonialCard
              quote="The corrected line showed us we'd been under-buying our best impact drivers for two quarters. We caught it in the first buy cycle."
              name="Marisol Reyes"
              role="Director of merchandising"
              avatar="https://api.dicebear.com/9.x/initials/svg?seed=Marisol Reyes"
            />
          </div>
        </div>
        <div className="mt-16">
          <MarqueeBand
            variant="tight"
            items={["Power Tools", "Fasteners", "Paint", "Plumbing", "Outdoor", "Hardware", "Electrical", "Garden"]}
          />
        </div>
      </Reveal>

      {/* ── 6. PRICING ── */}
      <Reveal as="section" id="pricing" className="py-20 md:py-28" style={{ background: "var(--surface-2)" }}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <Eyebrow accent>Run a buy cycle on us</Eyebrow>
            <DisplayHeading level={2} className="mt-4">
              De-risked entry. No annual lock for the first 90 days.
            </DisplayHeading>
          </div>

          <div className="mt-12 grid md:grid-cols-2 gap-6 max-w-3xl mx-auto place-items-stretch">
            <div className="relative">
              <PricingTier
                name="90-day pilot"
                price="$2,500"
                period="/mo"
                description="One buy cycle, your data, no commitment. Cancel anytime in the first 90 days."
                features={[
                  "Stockout-corrected demand for every SKU",
                  "Weekly buy-quantity recommendations",
                  "Drift watchlist and accuracy dashboard",
                  "Promo lift and elasticity tagging",
                  "Onboarding from your POS exports",
                ]}
                cta={{ label: "Start the pilot", onClick: goRegister }}
                featured
                badge="Recommended"
              />
              <BorderBeam colorFrom="var(--brand)" colorTo="var(--accent)" duration={12} />
            </div>
            <PricingTier
              name="Annual"
              price="$3,500"
              period="/mo"
              description="≈ $42k / year. For chains ready to run TrueShelf every buy cycle."
              features={[
                "Everything in the pilot",
                "Planner override and outcome capture",
                "Feedback-to-retraining loop",
                "Drift email alerts",
                "Priority onboarding support",
              ]}
              cta={{ label: "Talk to us", onClick: goRegister }}
            />
          </div>
          <p className="mt-8 text-center text-sm leading-relaxed max-w-lg mx-auto" style={{ color: "var(--text-2)" }}>
            ROI is measured against recovered lost sales on your fastest movers — the units the POS line never saw.
          </p>
        </div>
      </Reveal>

      {/* ── 7. FAQ + CTA ── */}
      <Reveal as="section" id="faq" className="py-20 md:py-28">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <Eyebrow>Before you ask</Eyebrow>
            <DisplayHeading level={2} className="mt-4">
              The objections we hear most.
            </DisplayHeading>
            <div className="mt-8 divide-y divide-[color:var(--hairline)]">
              {FAQS.map((f) => (
                <FAQRow key={f.q} question={f.q} answer={f.a} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card p-8 lg:sticky lg:top-24">
              <h3 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
                You already have the exports.
              </h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                Let us show you what they're hiding. We start from your POS and inventory-position files — nothing
                new to instrument.
              </p>
              <Link to="/login?mode=register" className="block mt-6">
                <ShimmerButton background="var(--brand)" className="w-full text-sm font-medium px-6 py-3">
                  Book a pilot
                </ShimmerButton>
              </Link>
              <Link to="/login" className="btn-secondary w-full mt-3 inline-flex items-center justify-center text-sm">
                Sign in to your workspace
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ── 8. FOOTER ── */}
      <footer className="py-12 md:py-16" style={{ background: "var(--surface-2)", borderTop: "1px solid var(--hairline)" }}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-12 gap-8">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-[8px]" style={{ background: "var(--brand)" }}>
                  <Icon icon="lucide:layers" className="text-white" style={{ width: 16, height: 16 }} />
                </span>
                <span className="font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>TrueShelf</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed max-w-xs" style={{ color: "var(--text-2)" }}>
                Stockout-corrected demand for specialty hardgoods chains. Stop under-buying your best sellers.
              </p>
            </div>
            <FooterCol title="Product" links={["How it works", "Capabilities", "Pricing"]} />
            <FooterCol title="Company" links={["About", "Security", "Contact"]} />
            <div className="md:col-span-3">
              <div className="mono text-[11px] uppercase tracking-[0.18em] mb-3" style={{ color: "var(--text-2)" }}>
                Data handling
              </div>
              <p className="mono text-[11px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                Your POS and inventory exports stay scoped to your workspace. No data sharing across chains. Pilot
                contracts run month-to-month for the first 90 days.
              </p>
            </div>
          </div>
          <div className="mt-12 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3" style={{ borderTop: "1px solid var(--hairline)" }}>
            <p className="mono text-[11px]" style={{ color: "var(--text-2)" }}>
              © {new Date().getFullYear()} TrueShelf. All rights reserved.
            </p>
            <a href="#top" className="text-xs inline-flex items-center gap-1.5 hover:text-[color:var(--text-1)] transition-colors" style={{ color: "var(--text-2)" }}>
              Back to top <Icon icon="lucide:arrow-up" className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function GapStat({ value, suffix, label }) {
  return (
    <div>
      <div className="flex items-baseline justify-center gap-0.5">
        <StatCounter value={value} suffix={suffix || ""} className="text-4xl md:text-5xl font-semibold tabular-nums" />
      </div>
      <p className="mt-2 text-sm leading-snug" style={{ color: "var(--text-2)" }}>{label}</p>
    </div>
  );
}

function FooterCol({ title, links }) {
  return (
    <div className="md:col-span-2">
      <div className="mono text-[11px] uppercase tracking-[0.18em] mb-3" style={{ color: "var(--text-2)" }}>{title}</div>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l}>
            <a href="#" className="text-sm hover:text-[color:var(--text-1)] transition-colors" style={{ color: "var(--text-2)" }}>{l}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const STEPS = [
  { icon: "lucide:upload", title: "Ingest exports", body: "POS sales plus inventory-position files — the columns you already export weekly." },
  { icon: "lucide:scan-search", title: "Detect stockouts", body: "Find the windows where on-hand hit zero and recorded sales were censored." },
  { icon: "lucide:wand-2", title: "Reconstruct demand", body: "Rebuild latent demand from clean weeks, adjusted for price and promotion." },
  { icon: "lucide:check-check", title: "Recommend buys", body: "Convert the corrected signal into a calibrated reorder quantity per SKU." },
];

const FAQS = [
  { q: "What data do you need from us?", a: "Your weekly POS sales by store and SKU, plus stock-on-hand. Price and promotion flag if you have them — they sharpen the correction but aren't required to start." },
  { q: "How do you calibrate lead times?", a: "We start from a default lead time per category and tune it against your replenishment cadence during onboarding. You can override it per SKU at any time." },
  { q: "We're a small team — is this a lot to run?", a: "It's built for a 2–5-person planning team. You review a weekly buy queue and a short drift watchlist, not a 2,000-row audit." },
  { q: "Is the pilot really no-commitment?", a: "Yes. The 90-day pilot is month-to-month at $2,500/mo. You can stop after any buy cycle." },
];