# Aircraft Parser for Aerofly Flight Simulator 4

Parse local Aerofly FS 4 aircraft files, convert it into payload usable for Node.js.

This library gives you information stored in Aerofly FS 4 regarding aircraft, e.g.

- Full name
- ICAO code
- Speeds
- Ranges
- Liveries

See [`./types/index.d.ts`](./types/index.d.ts).

## Installation

```
npm install @fboes/aerofly-aircraft-parser --save
```

## Usage

```javascript
import { getAeroflyAircraftFromDirectories } from "@fboes/aerofly-aircraft-parser";

const aircraftDataSets = getAeroflyAircraftFromDirectories("<YOUR DIRECTORY HERE>");

console.log(aircraftDataSets);
```

## Status

[![GitHub Release](https://img.shields.io/github/v/release/fboes/aerofly-aircraft-parser)](https://github.com/fboes/aerofly-aircraft-parser/releases/latest)
[![NPM Version](https://img.shields.io/npm/v/%40fboes%2Faerofly-aircraft-parser.svg)](https://www.npmjs.com/package/@fboes/aerofly-aircraft-parser)
![GitHub Release Date](https://img.shields.io/github/release-date/fboes/aerofly-aircraft-parser)
![GitHub License](https://img.shields.io/github/license/fboes/aerofly-aircraft-parser)

For a detailed history of changes, see [CHANGELOG.md](CHANGELOG.md).

## Legal stuff

Author: [Frank Boës](https://3960.org/) 2026

Copyright & license: See [LICENSE.txt](LICENSE.txt)
