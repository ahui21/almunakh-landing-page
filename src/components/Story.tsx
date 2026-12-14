'use client'

import { useEffect, useRef, useState } from 'react'
import { FIG } from '@/globe/scenario'
import type { Anchor, GlobeState } from '@/globe/scene'

const usd = (m: number) => `$${m.toFixed(1)}M`
const beatCurve = (t: number) => { const x = Math.min(Math.max((t - .05) / .5, 0), 1); return x * x * (3 - 2 * x) }

const STEPS = [
  {
    name: 'Weather forms',
    title: 'A hurricane forms over the Atlantic.',
    body: 'Satellite and weather data show the storm and its forecast cone while landfall is still days away. The dashboard flags it as an early warning as soon as the cone reaches your operations.',
    figure: `${FIG.days} days`, label: 'before forecast landfall',
  },
  {
    name: 'Routes at risk',
    title: 'The forecast crosses the airline’s network.',
    body: 'The same forecast is laid over the routes and hubs the airline actually flies. Here the primary hub sits inside the cone, which puts every route through it at risk.',
    figure: `${FIG.routesAtRisk} of ${FIG.routes}`, label: 'routes run through the forecast cone',
  },
  {
    name: 'Dollar exposure',
    title: 'The disruption becomes a dollar figure.',
    body: 'Predictive models use historical loss data to estimate what the cancellations, delays, and rebooking would cost if nothing changes. The estimate moves each day as the forecast does.',
    figure: usd(FIG.exposure), label: 'estimated exposure over 3 days',
  },
  {
    name: 'Recommended action',
    title: 'The dashboard recommends what to do about it.',
    body: `Each recommendation comes with its expected effect, so it can be weighed against the cost of acting. Here, moving ${FIG.aircraft} aircraft to a second hub and rerouting connections ahead of landfall cuts the estimate by more than half.`,
    figure: `${usd(FIG.exposure)} → ${usd(FIG.mitigated)}`, label: 'estimated exposure if the plan is followed',
  },
]

export function Story() {
  const [beat, setBeat] = useState(-1)
  const canvas = useRef<HTMLCanvasElement>(null), section = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = document.documentElement, story = section.current!, hero = document.getElementById('hero')!

    // section reveals for the rest of the page (motion-safe only: `.r` is inert without `live`)
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('.r').forEach(el => io.observe(el))
    if (!root.classList.contains('live')) return () => io.disconnect()

    const S: GlobeState = { stage: 0, cam: 0 }
    const snap = new URLSearchParams(location.search).has('snap') // QA only: settles the camera and stage instantly for screenshots
    let globe: { start(): void; stop(): void; dispose(): void } | undefined, dead = false, covered = false

    const onScroll = () => {
      const y = scrollY, top = story.offsetTop, len = story.offsetHeight - innerHeight
      if (y < top) {
        const p = Math.min(1, y / hero.offsetHeight)
        S.stage = .3 * p; S.cam = .5 * p; setBeat(y > top - innerHeight * .55 ? 0 : -1)
      } else {
        const p = Math.min(.9999, (y - top) / len) * 4, i = Math.floor(p), e = beatCurve(p - i)
        S.stage = i ? i + e : .3 + .7 * e; S.cam = i ? i + e : .5 + .5 * e; setBeat(i)
      }
      covered = y > top + story.offsetHeight // the sections below are opaque and now cover the canvas
      run()
    }
    const run = () => (covered || document.hidden ? globe?.stop() : globe?.start())

    const land = new Image(); land.src = '/globe/land.png'
    const load = () => Promise.all([import('@/globe/scene'), land.decode()]).then(([m]) => {
      if (dead) return
      const anchors: Anchor[] = [...story.querySelectorAll<HTMLElement>('[data-at]')].map(el => ({
        el, at: el.dataset.at as Anchor['at'], from: +el.dataset.from!, to: el.dataset.to ? +el.dataset.to : undefined }))
      globe = m.createGlobe(canvas.current!, land, S, anchors, snap); run()
    }).catch(() => root.classList.remove('live')) // no usable WebGL: fall back to the static composition
    const timer = setTimeout(load, 120) // after hydration and first paint; the headline and button never wait for three.js

    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); document.addEventListener('visibilitychange', run)
    onScroll()
    return () => {
      dead = true; io.disconnect(); globe?.dispose()
      clearTimeout(timer)
      removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); document.removeEventListener('visibilitychange', run)
    }
  }, [])

  const jump = (i: number) => {
    const story = section.current!
    if (document.documentElement.classList.contains('live')) scrollTo({ top: story.offsetTop + (story.offsetHeight - innerHeight) * (i + .62) / 4 })
  }

  return (
    <>
      <canvas id="gl" ref={canvas} aria-hidden="true" />
      <section id="story" ref={section} aria-labelledby="story-h">
        <div className="stick">
          <div className="wrap">
            <div className="story-copy">
              <div className="story-head">
                <h2 className="label" id="story-h">How it works</h2>
                <span className="pill">Illustrative scenario</span>
              </div>
              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s.name} className={'step' + (beat === i ? ' active' : '')}>
                    <button type="button" className="step-head" onClick={() => jump(i)} aria-current={beat === i ? 'step' : undefined}>
                      <span className="num">0{i + 1}</span>
                      <span className="name">{s.name}</span>
                    </button>
                    <div className="detail"><div><div className="detail-inner">
                      <h3>{s.title}</h3>
                      <p>{s.body}</p>
                      <p className="metric"><strong>{s.figure}</strong><span>{s.label}</span></p>
                    </div></div></div>
                  </li>
                ))}
              </ol>
              <p className="caption disclaimer">The airline, the storm, and every figure in this scenario are invented to show how the dashboard reads. They are not customer results.</p>
            </div>
          </div>

          {/* still frame of the scene, shown when the live globe is not (reduced motion, no WebGL, no JavaScript) */}
          <img className="still still-story" src="/globe/still-story.webp" alt="A globe showing a hurricane and its forecast cone crossing an airline's routes over Florida, with exposure columns rising from the affected airports." width="1040" height="1000" loading="lazy" />

          {/* labels pinned to points on the globe; they repeat what the steps say */}
          <div className="tags" aria-hidden="true">
            <div className="tag l" data-at="storm" data-from="0.45" data-to="2.9"><i /><span><b>Hurricane</b>Forecast landfall in {FIG.days} days</span></div>
            <div className="tag warn l" data-at="hub" data-from="1.15" data-to="2.2"><i /><span><b>Primary hub</b>Inside the forecast cone</span></div>
            <div className="tag sky l" data-at="hub2" data-from="1.25" data-to="3.2"><i /><span><b>Second hub</b>Outside the cone</span></div>
            <div className="tag go l" data-at="hub2" data-from="3.45"><i /><span><b>Second hub</b>Receives {FIG.aircraft} aircraft</span></div>
            <div className="tag fig warn" data-at="column" data-from="2.5" data-to="3.2"><i /><span><b>Estimated exposure</b><strong>{usd(FIG.exposure)}</strong></span></div>
            <div className="tag fig go" data-at="column" data-from="3.55"><i /><span><b>With the plan</b><strong>{usd(FIG.mitigated)}</strong><s>{usd(FIG.exposure)}</s></span></div>
          </div>

          <div className="cards">
            <div className={'card' + (beat === 2 ? ' on' : '')}>
              <div className="card-top"><span className="pill warn">Exposure</span><span className="caption">Next 3 days, if nothing changes</span></div>
              <p className="card-figure">{usd(FIG.exposure)}</p>
              <dl className="rows">
                {FIG.breakdown.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd><i style={{ width: `${v / FIG.breakdown[0][1] * 100}%` }} /></dd><dd>{usd(v)}</dd></div>
                ))}
              </dl>
            </div>
            <div className={'card' + (beat === 3 ? ' on' : '')}>
              <div className="card-top"><span className="pill go">Recommended action</span><span className="caption">Before landfall</span></div>
              <ol className="actions">
                <li>Move {FIG.aircraft} aircraft from the primary hub to the second hub.</li>
                <li>Cancel {FIG.precancel} flights through the primary hub ahead of time.</li>
                <li>Rebook connecting passengers through the second hub.</li>
              </ol>
              <p className="card-foot"><span>Estimated exposure</span><span><s>{usd(FIG.exposure)}</s><strong>{usd(FIG.mitigated)}</strong></span></p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
