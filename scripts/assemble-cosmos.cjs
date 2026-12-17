// Reassemble the web master before deployment so the browser receives one seekable MP4.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const movie = Buffer.concat(Array.from({ length: 6 }, (_, index) =>
  fs.readFileSync(path.join(__dirname, 'cosmos', 'trailer.part' + index))
));
const expected = '92687ed747683afa1c0d863f25dc74a9c3e4d6857fafad15499dd66412213e0d';
if (createHash('sha256').update(movie).digest('hex') !== expected) {
  throw new Error('COSMOS trailer is incomplete or corrupt');
}
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'editorial', 'cosmos-la-primera-luz.mp4'), movie);
console.log('COSMOS master verified, bytes:', movie.length);
