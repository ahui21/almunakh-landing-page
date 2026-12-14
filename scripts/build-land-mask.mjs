// One-off asset build, not part of `npm run build`. Outputs are committed.
// Land: Natural Earth 1:50m (public domain) via the world-atlas package.
//   mkdir /tmp/t && cd /tmp/t && npm i world-atlas@2 topojson-client@3 sharp
//   NODE_PATH=/tmp/t/node_modules node scripts/build-land-mask.mjs
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const require = createRequire(process.env.NODE_PATH + '/')
const sharp = require('sharp'), topo = require('topojson-client')
const world = JSON.parse(readFileSync(require.resolve('world-atlas/land-50m.json')))
const W = 2048, H = 1024
const land = topo.feature(world, world.objects.land)
const ring = r => 'M' + r.map(([lon, lat]) => `${((lon + 180) / 360 * W).toFixed(1)},${((90 - lat) / 180 * H).toFixed(1)}`).join('L') + 'Z'
const polys = land.features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)
const d = polys.map(p => p.map(ring).join('')).join('')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><path d="${d}" fill="#fff" fill-rule="evenodd"/></svg>`
await sharp(Buffer.from(svg)).greyscale().png({ palette: true, colours: 16 }).toFile('public/globe/land.png')
for (const n of ['airplane', 'grocery', 'skiresort'])
  await sharp(`public/images/case-studies/${n}.jpg`).resize(1200, 800, { fit: 'cover' }).webp({ quality: 72 }).toFile(`public/images/case-studies/${n}.webp`)
