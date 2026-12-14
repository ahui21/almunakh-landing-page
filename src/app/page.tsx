import { Story } from '@/components/Story'

const DEMO = 'https://demo.almunakh.com'
const MAIL = 'contact@almunakh.com'

const Mark = () => (
  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="19" stroke="currentColor" strokeWidth="4" />
    <path d="M8 45c14-3 34-13 48-27" stroke="var(--sky)" strokeWidth="4" strokeLinecap="round" />
  </svg>
)

const PLATFORM = [
  {
    title: 'What you stand to lose',
    body: 'Your exposure in dollars, by location and by day, so you know where to look first.',
    art: (
      <svg viewBox="0 0 280 120" role="img" aria-label="Bar chart of daily exposure across a week, rising towards the weekend.">
        {[28, 34, 30, 46, 72, 88, 60].map((h, i) => (
          <g key={i}>
            <rect x={14 + i * 37} y={96 - h} width="22" height={h} rx="3" fill={i === 5 ? 'var(--amber)' : 'var(--line-2)'} />
            <text x={25 + i * 37} y="114" textAnchor="middle">{'MTWTFSS'[i]}</text>
          </g>
        ))}
      </svg>
    ),
  },
  {
    title: 'Warnings while you can still act',
    body: 'We watch the forecast for your locations and alert you before the weather gets there, while you can still move people, stock, or aircraft.',
    art: (
      <svg viewBox="0 0 280 120" role="img" aria-label="Timeline with an alert several days ahead of a weather event.">
        <line x1="20" y1="62" x2="260" y2="62" stroke="var(--line-2)" strokeWidth="2" />
        <line x1="70" y1="62" x2="218" y2="62" stroke="var(--amber)" strokeWidth="2" strokeDasharray="3 6" />
        <circle cx="70" cy="62" r="7" fill="var(--amber)" /><circle cx="70" cy="62" r="13" fill="none" stroke="var(--amber)" strokeOpacity=".4" />
        <circle cx="218" cy="62" r="7" fill="none" stroke="var(--red)" strokeWidth="2" />
        <text x="70" y="34" textAnchor="middle" fill="var(--amber)">ALERT</text>
        <text x="218" y="34" textAnchor="middle">EVENT</text>
        <text x="144" y="92" textAnchor="middle">time to act</text>
      </svg>
    ),
  },
  {
    title: 'What to do, and what it saves',
    body: 'Each recommendation shows how much it should cut the estimate, so you can compare that with the cost of acting.',
    art: (
      <svg viewBox="0 0 280 120" role="img" aria-label="Two bars comparing exposure before and after a recommended action; the second is less than half the first.">
        <rect x="20" y="26" width="220" height="22" rx="3" fill="var(--red)" fillOpacity=".75" />
        <rect x="20" y="70" width="94" height="22" rx="3" fill="var(--go)" />
        <text x="20" y="18">IF NOTHING CHANGES</text>
        <text x="20" y="110">WITH THE RECOMMENDED ACTION</text>
      </svg>
    ),
  },
]

const STORIES = [
  {
    img: 'airplane', alt: 'A passenger aircraft seen from below against a blue sky.',
    industry: 'Airlines', company: 'Fortune 500 airline', title: 'Keeping flights moving in bad weather',
    body: 'Action plans show how the weather will change flight operations, so the airline can adjust its schedule early.',
    points: [
      ['risk', 'More aircraft swaps and cancellations. Managing passenger loads ahead of time makes rebooking easier.'],
      ['risk', 'More days when it is unsafe for employees to work. Better shift planning and new technology help.'],
      ['opp', 'Travelers are shifting to milder climates, which is new revenue for airlines that plan for it early.'],
    ],
  },
  {
    img: 'grocery', alt: 'Shelves of fresh fruit in a grocery store.',
    industry: 'Retail', company: 'Fortune 100 retailer', title: 'Protecting supply and keeping stores open',
    body: 'Forecasts show how short-term and long-term climate shifts will affect the supply chain, while there is still time to find alternatives.',
    points: [
      ['risk', 'Some key products are more exposed to the climate than others. Spotting them early leaves time to plan.'],
      ['risk', 'Extreme weather makes blackouts more likely. Better energy storage helps stores ride them out.'],
      ['opp', 'Customers are moving to places with less climate risk, which helps decide where to open new stores.'],
    ],
  },
  {
    img: 'skiresort', alt: 'Skiers on a chairlift above snow-covered mountains.',
    industry: 'Tourism', company: 'Major mountain resort company', title: 'Planning for shorter winters',
    body: 'Climate risk is put into financial terms, so executives can forecast revenue with more confidence.',
    points: [
      ['risk', 'Shorter ski seasons cut revenue. Seeing it early gives marketing time to adjust.'],
      ['opp', 'Longer summers make room for mountain biking and hiking, which bring in new revenue.'],
      ['opp', 'Every resort faces the same problem, and the ones that plan first can gain market share.'],
    ],
  },
]

// [file, name, display height in px]: heights are set by eye so the marks carry similar weight
const LOGOS: [string, string, number][] = [
  ['deloitte', 'Deloitte', 26], ['stanford', 'Stanford University', 46], ['google', 'Google', 38], ['accenture', 'Accenture', 34],
  ['nyc', 'New York City, Office of the Mayor', 50], ['fema', 'FEMA', 46], ['nyt', 'The New York Times', 25], ['epa', 'EPA', 44],
  ['worldbank', 'The World Bank', 34], ['un', 'United Nations', 48], ['eu', 'European Union', 42], ['ucberkeley', 'UC Berkeley', 42],
]

const COSTS = [
  { who: 'Airlines', figure: '74%', text: 'of major flight delays in U.S. airspace (over 15 minutes) were caused by weather between June 2017 and May 2023.', source: 'FAA', href: 'https://www.faa.gov/nextgen/programs/weather/faq' },
  { who: 'All U.S. industries', figure: '$182.7B', text: 'in damage came from the 27 U.S. weather and climate disasters in 2024 that cost at least $1 billion each.', source: 'NOAA', href: 'https://www.ncei.noaa.gov/access/billions/' },
  { who: 'Ski resorts', figure: '$252M', text: 'is what climate change cost the U.S. ski industry in an average year from 2000 to 2019.', source: 'University of Waterloo', href: 'https://uwaterloo.ca/news/media/us-ski-industry-suffers-5b-hit-climate-change' },
]

const FAQ = [
  ['What is Almunakh?', 'Almunakh is climate risk software for airlines, retailers, and tourism companies, based in New York City. It estimates what a weather event will cost your business in dollars, warns you before it arrives, and recommends what to do about it.'],
  ['How is this different from a weather forecast?', 'A forecast tells you where a storm is going. Almunakh tells you which of your locations are in its path, what that is likely to cost, and what you can do about it.'],
  ['What data do you use?', 'Satellite, weather, and historical loss data, matched to your own locations and operations.'],
  ['Which industries do you work with?', 'We started with airlines, where one weather event can turn into millions of dollars in delays. We have since expanded into retail and tourism. If the weather affects your business in some other way, write to us and we will tell you if we can help.'],
  ['Does the demo use real data?', 'No. The airline, the storm, and the figures are all made up, so you can try it without signing up or sharing anything. To talk about your own operations, book a call from the demo.'],
]

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <nav aria-label="Primary">
        <a className="lockup" href="#hero" aria-label="Almunakh, home"><Mark />Almunakh</a>
        <div className="navlinks">
          <a href="#story">How it works</a>
          <a href="#platform">Platform</a>
          <a href="#stories">Success stories</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </div>
        <a className="btn btn-primary btn-sm navcta" href={DEMO} data-cta="nav">Book a demo</a>
      </nav>

      <main id="main">
        <section id="hero">
          <img className="still still-hero" src="/globe/still-hero.webp" alt="" width="1600" height="1000" loading="lazy" />
          <div className="wrap">
            <div className="hero-copy">
              <p className="label">Climate risk software for airlines, retail, and tourism</p>
              <h1>Know what the weather will cost you before it hits.</h1>
              <p className="lead">Almunakh uses satellite, weather, and historical loss data to estimate what a weather event will cost your business in dollars. Then it recommends what to do while you still have time to act.</p>
              <div className="actions-row">
                <a className="btn btn-primary" href={DEMO} data-cta="hero">Book a demo</a>
                <a className="btn btn-ghost" href="#story">See how it works</a>
              </div>
              <p className="note">The demo opens in your browser with sample data. You don’t need to sign up.</p>
            </div>
          </div>
          <div className="scrollcue" aria-hidden="true"><span />Scroll</div>
        </section>

        <Story />

        <section id="sources">
          <div className="wrap r">
            <h2 className="label">Our work is based on research and data from</h2>
            <ul className="logos">
              {LOGOS.map(([f, name, h]) => <li key={f}><img src={`/logos/${f}.webp`} alt={name} style={{ '--h': `${h}px` } as React.CSSProperties} loading="lazy" /></li>)}
            </ul>
            <p className="caption">These organizations are not partners and do not endorse Almunakh.</p>
          </div>
        </section>

        <section id="costs">
          <div className="wrap">
            <p className="label r">Why it matters</p>
            <h2 className="r">What the weather already costs</h2>
            <ul className="trio costs">
              {COSTS.map(c => (
                <li key={c.who} className="r">
                  <span className="label">{c.who}</span>
                  <strong>{c.figure}</strong>
                  <p>{c.text}</p>
                  <a className="caption mail" href={c.href}>Source: {c.source}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="platform">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="label r">The platform</p>
                <h2 className="r">What you see when you log in</h2>
              </div>
              <p className="sec-note r">This is our demo, filled with sample data for a made-up airline two days before a hurricane.</p>
            </div>
            <a className="shot r" href={DEMO} data-cta="screenshot" aria-label="Open the demo dashboard">
              <img src="/images/dashboard.webp" alt="The Almunakh dashboard with sample data: $6.8M in estimated exposure, a globe showing a hurricane near the airline’s primary hub, active warnings, and three recommended actions." width="2000" height="1250" loading="lazy" />
            </a>
            <ol className="trio">
              {PLATFORM.map((p, i) => (
                <li key={p.title} className="r">
                  <div className="art">{p.art}</div>
                  <span className="label">0{i + 1}</span>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="stories">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="label r">Success stories</p>
                <h2 className="r">How it works in your industry</h2>
              </div>
            </div>
            <div className="trio stories">
              {STORIES.map(s => (
                <article key={s.title} className="r">
                  <div className="photo">
                    <img src={`/images/case-studies/${s.img}.webp`} alt={s.alt} width="1200" height="800" loading="lazy" />
                    <span className="pill solid">{s.industry}</span>
                  </div>
                  <div className="story-body">
                    <p className="label">{s.company}</p>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                    <ul>
                      {s.points.map(([k, t]) => (
                        <li key={t}><span className={'pill ' + (k === 'risk' ? 'risk' : 'go')}>{k === 'risk' ? 'Risk' : 'Opportunity'}</span>{t}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing">
          <div className="wrap faq">
            <div>
              <p className="label r">Pricing</p>
              <h2 className="r">Custom pricing for your business</h2>
            </div>
            <div className="r quote">
              <p className="lead">Every business has different locations and different weather to worry about, so we price each one separately. Tell us about yours and we will put together a quote.</p>
              <a className="btn btn-ghost" href={`mailto:${MAIL}?subject=${encodeURIComponent('Pricing for Almunakh')}`}>Contact us for pricing</a>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="wrap faq">
            <div>
              <p className="label r">FAQ</p>
              <h2 className="r">Common questions</h2>
            </div>
            <div className="r">
              {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>

        <section id="cta">
          <div className="wrap">
            <div className="cta-panel r">
              <div>
                <p className="label">Book a demo</p>
                <h2>See what one storm would cost</h2>
                <p className="lead">Move through six days of a hurricane and watch the total change as you apply each action. When you’re ready to talk about your own locations, you can book a call from the demo.</p>
              </div>
              <div className="cta-side">
                <a className="btn btn-primary" href={DEMO} data-cta="footer">Book a demo</a>
                <p className="caption">Or write to us at <a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a></p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="foot-grid">
            <div className="foot-col">
              <a className="lockup" href="#hero"><Mark />Almunakh</a>
              <p className="foot-blurb">Climate risk software for airlines, retail, and tourism.</p>
            </div>
            <div className="foot-col">
              <h2 className="label">Product</h2>
              <a href="#story">How it works</a>
              <a href="#platform">Platform</a>
              <a href="#stories">Success stories</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
              <a href={DEMO} data-cta="footer-link">Book a demo</a>
            </div>
            <div className="foot-col">
              <h2 className="label">Contact</h2>
              <a href={`mailto:${MAIL}`}>{MAIL}</a>
              <span>New York City, NY</span>
            </div>
          </div>
          <div className="wordmark" aria-hidden="true"><span>Almunakh</span></div>
          <div className="foot-bottom caption"><span>&copy; {new Date().getFullYear()} Almunakh</span><span>New York City</span></div>
        </div>
      </footer>
    </>
  )
}
