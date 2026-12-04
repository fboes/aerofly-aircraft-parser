# Aircraft Parser for Aerofly Flight Simulator 4

Parse local Aerofly FS 4 aircraft files, convert it into payload usable for Node.js.

This library gives you information stored in Aerofly FS 4 regarding aircraft, e.g.

- Full name
- ICAO code
- Speeds
- Ranges
- Liveries

## Installation

```
npm install @fboes/aerofly-aircraft-parser --save
```

## Usage

```javascript
import path from "node:path";
import { getAeroflyAircraftFromDirectories } from "@fboes/aerofly-aircraft-parser";

// Windows path for custom aircraft models
const aircraftDirectory = path.join(os.homedir(), "Documents", "Aerofly FS 4", "aircraft");
const aircraftDataSets = getAeroflyAircraftListing(aircraftDirectory);

console.log(aircraftDataSets);
```

See [`./types/index.d.ts`](./types/index.d.ts) for details regarding the returned objects.

### Functions included

| Function                     | Purpose                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `getAeroflyAircraftListing`  | Returns all aircraft data sets from a given directory, including livery data. |
| `getAeroflyAircraft`         | Returns single aircraft data set, including livery data.                      |
| `getAeroflyAircraftLiveries` | Returns all livery data sets for a single aircraft.                           |

## Status

[![NPM Version](https://img.shields.io/npm/v/%40fboes%2Faerofly-aircraft-parser.svg)](https://www.npmjs.com/package/@fboes/aerofly-aircraft-parser)
![NPM Last Update](https://img.shields.io/npm/last-update/%40fboes%2Faerofly-aircraft-parser)
![GitHub License](https://img.shields.io/github/license/fboes/aerofly-aircraft-parser)

For a detailed history of changes, see [CHANGELOG.md](CHANGELOG.md).

## Legal stuff

Author: [Frank Boës](https://3960.org/) 2026

Copyright & license: See [LICENSE.txt](LICENSE.txt)
