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
    title: 'Exposure, day by day',
    body: 'Risk assessments are built from satellite, weather, and historical loss data for your own locations and operations. The dashboard shows how your exposure changes from one day to the next.',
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
    title: 'Early warnings',
    body: 'We monitor weather patterns for you and alert you before an event reaches your operations, which leaves time to plan a response rather than absorb the cost.',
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
    title: 'Ways to adapt',
    body: 'Each risk comes with recommended actions and their expected effect. The same analysis also points to opportunities (ex: demand moving to new routes, regions, or seasons), not just losses.',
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
    industry: 'Airlines', company: 'Fortune 500 airline', title: 'Operational resilience',
    body: 'Real-time climate action plans identify how weather will change flight operations and adjust for those impacts.',
    points: [
      ['risk', 'More aircraft swaps and cancellations, with rebooking impacts mitigated through dynamic load management.'],
      ['risk', 'More frequent unsafe conditions for employees, managed through workforce scheduling and investment in new technologies.'],
      ['opp', 'Customer demand shifting towards routes in more temperate climates, which becomes new revenue when planned for early.'],
    ],
  },
  {
    img: 'grocery', alt: 'Shelves of fresh fruit in a grocery store.',
    industry: 'Retail', company: 'Fortune 100 retailer', title: 'Supply chain optimization',
    body: 'Predictive climate analytics calculate the impact of short-term and long-term climate shifts and identify better alternatives ahead of time.',
    points: [
      ['risk', 'Greater climate exposure for specific key commodities, mitigated through early identification and management.'],
      ['risk', 'A higher likelihood of blackouts and power outages during extreme weather, managed through more resilient energy storage.'],
      ['opp', 'Customers relocating to more climate-resilient regions, which becomes new revenue for well-planned future store locations.'],
    ],
  },
  {
    img: 'skiresort', alt: 'Skiers on a chairlift above snow-covered mountains.',
    industry: 'Tourism', company: 'Major mountain resort company', title: 'Financial scenario modeling',
    body: 'Automated climate risk assessments translate climate data into financial terms, so executives can forecast with more accuracy and confidence.',
    points: [
      ['risk', 'Shorter ski seasons reduce revenue, mitigated through shifts in marketing strategy when the impact is identified early.'],
      ['opp', 'Longer summers open new uses such as mountain biking and hiking, which can be monetized through new activities and services.'],
      ['opp', 'Businesses with climate knowledge can act before their competitors and grow market share while the whole industry faces the same challenges.'],
    ],
  },
]

const SOURCES = ['Deloitte', 'Stanford University', 'Google', 'Accenture', 'New York City', 'FEMA', 'New York Times', 'EPA', 'World Bank', 'United Nations', 'European Union', 'UC Berkeley']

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
          <a href="#sources">Sources</a>
        </div>
        <a className="btn btn-primary btn-sm navcta" href={DEMO} data-cta="nav">Book a demo</a>
      </nav>

      <main id="main">
        <section id="hero">
          <img className="still still-hero" src="/globe/still-hero.webp" alt="" width="1600" height="1000" loading="lazy" />
          <div className="wrap">
            <div className="hero-copy">
              <p className="label">Climate risk for weather-exposed businesses</p>
              <h1>See what the weather will cost, before it arrives.</h1>
              <p className="lead">Almunakh turns satellite, weather, and historical loss data into risk assessments for businesses whose operations are exposed to the weather. An executive dashboard shows how your exposure changes day to day, flags early warnings, and recommends ways to adapt.</p>
              <div className="actions-row">
                <a className="btn btn-primary" href={DEMO} data-cta="hero">Book a demo</a>
                <a className="btn btn-ghost" href="#story">See how it works</a>
              </div>
              <p className="note">We started with airlines, where a single weather event can cascade into millions of dollars in delays, and have since expanded into retail and tourism.</p>
            </div>
          </div>
          <div className="scrollcue" aria-hidden="true"><span />Scroll</div>
        </section>

        <Story />

        <section id="platform">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="label r">The platform</p>
                <h2 className="r">Predictive models, paired with a dashboard built for executives.</h2>
              </div>
              <p className="sec-note r">The product does three things. Each one is written for the people who make the decision, not for climate scientists.</p>
            </div>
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
                <h2 className="r">From airlines to retail and tourism.</h2>
              </div>
              <p className="sec-note r">The work is the same in each industry: identify the new risks early, plan for them, and find the opportunities that come with the shift.</p>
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
                        <li key={t}><span className={'pill ' + (k === 'risk' ? 'risk' : 'go')}>{k === 'risk' ? 'New risk' : 'New opportunity'}</span>{t}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="sources">
          <div className="wrap">
            <div className="sources r">
              <h2 className="label">Backed by research and data from</h2>
              <ul>{SOURCES.map(s => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>
        </section>

        <section id="cta">
          <div className="wrap">
            <div className="cta-panel r">
              <div>
                <p className="label">Book a demo</p>
                <h2>See the dashboard for yourself.</h2>
                <p className="lead">The demo opens the executive dashboard: how exposure changes day to day, where the early warnings appear, and what the recommended actions look like.</p>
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
              <p className="foot-blurb">Almunakh turns satellite, weather, and historical loss data into risk assessments for businesses whose operations are exposed to the weather.</p>
            </div>
            <div className="foot-col">
              <h2 className="label">Product</h2>
              <a href="#story">How it works</a>
              <a href="#platform">Platform</a>
              <a href="#stories">Success stories</a>
              <a href={DEMO} data-cta="footer-link">Book a demo</a>
            </div>
            <div className="foot-col">
              <h2 className="label">Contact</h2>
              <a href={`mailto:${MAIL}`}>{MAIL}</a>
              <span>New York City, NY</span>
            </div>
          </div>
          <p className="wordmark" aria-hidden="true">Almunakh</p>
          <div className="foot-bottom caption"><span>&copy; {new Date().getFullYear()} Almunakh</span><span>New York City</span></div>
        </div>
      </footer>
    </>
  )
}
