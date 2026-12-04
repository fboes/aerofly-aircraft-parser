import * as fs from "node:fs";
import * as path from "node:path";
import { getLiveryIcaoCode } from "./livery-to-icao.js";
import { FileError } from "./error.js";

/**
 * Aircraft data parsed from Aerofly TMD file
 */
export type AeroflyAircraftParsed = {
    name: string;
    nameFull: string;
    icaoCode: string;
    tags: string[];
    approachAirspeedKts: number;
    cruiseAltitudeFt: number;
    cruiseSpeedKts: number;
    maximumRangeNm: number;
    maximumLoadRangeNm: number;
    maximumFuelRangeNm: number;
    maximumFerryRangeNm: number;
    maximumFuelMassKg?: number;
    maximumPayloadKg?: number;
    maximumTakeoffMassKg?: number;
    operatingEmptyMassKg?: number;
    maximumPersonsOnBoard?: number;
};

export type AeroflyAircraftLiveryList = {
    aeroflyCode: string;
    liveries: AeroflyAircraftLivery[];
};

/**
 * Aircraft data from Aerofly TMD file. Also containts the internal Aerofly FS code, as well as all related liveries.
 */
export type AeroflyAircraft = AeroflyAircraftParsed & AeroflyAircraftLiveryList;

/**
 * Livery attached to an Aerofly FS aircraft.
 */
export type AeroflyAircraftLivery = {
    aeroflyCode: string;
    name: string;
    requirements: string[];
    icaoCode?: string;
};

/**
 * @param aircraftListdirectory aircraft list directory in which to search for sub-directories containing
 *   the actual aircraft definitions. E.g. `aircraft`.
 * @returns all aircraft data sets from a given directory, including livery data
 */
export function getAeroflyAircraftListing(aircraftListdirectory: string): AeroflyAircraft[] {
    return getAeroflyAircraftTmcPaths(aircraftListdirectory)
        .map((tmcPath) => getAeroflyAircraft(path.dirname(tmcPath)))
        .sort((a, b) => (a.nameFull > b.nameFull ? 1 : -1));
}

/**
 * @param aircraftDirectory Directory the main aircraft TMC is located in.
 *   E.g. `aircraft/c172`.
 * @returns single aircraft data set, including livery data.
 */
export function getAeroflyAircraft(aircraftDirectory: string): AeroflyAircraft {
    const aeroflyCode = path.basename(aircraftDirectory);
    const tmcFileContent = fs.readFileSync(path.join(aircraftDirectory, `${aeroflyCode}.tmc`), "utf8");

    return {
        aeroflyCode,
        ...parseAircraftTmc(tmcFileContent),
        liveries: getAeroflyAircraftLiveries(aircraftDirectory),
    };
}

/**
 * @param aircraftDirectory Directory the main aircraft TMC is located in.
 *   E.g. `aircraft/c172`.
 * @returns all livery data sets for a single aircraft.
 */
export function getAeroflyAircraftLiveries(aircraftDirectory: string): AeroflyAircraftLivery[] {
    const defaultPreviewPath = path.join(aircraftDirectory, "preview.ttx");
    const defaultLiveries: AeroflyAircraftLivery[] = fs.existsSync(defaultPreviewPath)
        ? [
              {
                  ...parseLivery(defaultPreviewPath),
                  aeroflyCode: "default",
              },
          ]
        : [];

    return [
        ...defaultLiveries,
        ...getAeroflyAircraftLiveryPreviewPaths(aircraftDirectory)
            .map((liveryPreviewPath): AeroflyAircraftLivery => parseLivery(liveryPreviewPath))
            .sort((a, b) => (a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1)),
    ];
}

/**
 * @returns all potential aircraft TMC file paths in the given directory. TMC filenames for an aircraft must
 *   match the directory name, so results need to be filtered.
 */
function getAeroflyAircraftTmcPaths(directory: string): string[] {
    return fs.globSync(path.join(directory, "*", "*.tmc")).filter((tmcPath) => {
        const dirname = path.dirname(tmcPath);
        return path.basename(dirname) + ".tmc" === path.basename(tmcPath);
    });
}

/**
 * @param aircraftDirectory Directory the main aircraft TMC is located in.
 *   E.g. `aircraft/c172`.
 * @returns all potential livery TMC file paths in the given directory.
 */
function getAeroflyAircraftLiveryPreviewPaths(aircraftDirectory: string): string[] {
    return fs.globSync(path.join(aircraftDirectory, "*", "preview.ttx"));
}

// ---------------------------------------------------------------------------------------------------------------------

function parseAircraftTmc(tmcFileContent: string): AeroflyAircraftParsed {
    return {
        name: parseTmdLine(tmcFileContent, "DisplayName"),
        nameFull: parseTmdLine(tmcFileContent, "DisplayNameFull"),
        icaoCode: parseTmdLine(tmcFileContent, "ICAO"),
        tags: convertArray(parseTmdLine(tmcFileContent, "Tags")),
        // MinimumAirspeed: convertSpeed(parseTmdLine(tmcFileContent, "MinimumAirspeed")),
        approachAirspeedKts: convertSpeed(parseTmdLineNumber(tmcFileContent, "ApproachAirspeed")),
        // CruiseAirspeed: convertSpeed(parseTmdLine(tmcFileContent, "CruiseAirspeed")),
        cruiseAltitudeFt: convertAltitude(parseTmdLineNumber(tmcFileContent, "CruiseAltitude")),
        cruiseSpeedKts: convertSpeed(parseTmdLineNumber(tmcFileContent, "CruiseSpeed")),
        // MaximumAirspeed: convertSpeed(parseTmdLine(tmcFileContent, "MaximumAirspeed")),
        // MaximumAltitude: convertAltitude(parseTmdLine(tmcFileContent, "MaximumAltitude")),
        // MaximumSpeed: convertSpeed(parseTmdLine(tmcFileContent, "MaximumSpeed")),
        maximumRangeNm: convertDistance(parseTmdLineNumber(tmcFileContent, "MaximumRange")),
        maximumLoadRangeNm: convertDistance(parseTmdLineNumber(tmcFileContent, "MaximumLoadRange")),
        maximumFuelRangeNm: convertDistance(parseTmdLineNumber(tmcFileContent, "MaximumFuelRange")),
        maximumFerryRangeNm: convertDistance(parseTmdLineNumber(tmcFileContent, "MaximumFerryRange")),
        // FlapAirspeedRange: convertArray(parseTmdLine(tmcFileContent, "FlapAirspeedRange")).map((v) => convertSpeed(v)),
        // NormalAirspeedRange: convertArray(parseTmdLine(tmcFileContent, "NormalAirspeedRange")).map((v) => convertSpeed(v)),
        // CautionAirspeedRange: convertArray(parseTmdLine(tmcFileContent, "CautionAirspeedRange")).map((v) => convertSpeed(v)),
        maximumFuelMassKg: parseTmdLineNumber(tmcFileContent, "MaximumFuelMass") || undefined,
        maximumPayloadKg: parseTmdLineNumber(tmcFileContent, "MaximumPayload") || undefined,
        maximumTakeoffMassKg: parseTmdLineNumber(tmcFileContent, "MaximumTakeoffMass") || undefined,
        operatingEmptyMassKg: parseTmdLineNumber(tmcFileContent, "OperatingEmptyMass") || undefined,
        maximumPersonsOnBoard: parseTmdLineNumber(tmcFileContent, "MaximumPersonsOnBoard") || undefined,
    };
}

// ---------------------------------------------------------------------------------------------------------------------

/**
 * @param liveryPreviewPath complete file path to `preview.ttx` of a given livery.
 * @returns a single livery, read from an `option.tmc`
 */
function parseLivery(liveryPreviewPath: string): AeroflyAircraftLivery {
    const dirname = path.dirname(liveryPreviewPath);
    const optionTmcPath = path.join(dirname, "option.tmc");
    const tmcFileContent = fs.readFileSync(optionTmcPath, "utf8");
    const type = parseTmdLine(tmcFileContent, "Type");
    if (type.toLowerCase() !== "repaint") {
        throw new FileError(`Is not of type "repaint"`, optionTmcPath);
    }
    const name = parseTmdLine(tmcFileContent, "Description").trim();

    return {
        aeroflyCode: path.basename(dirname),
        name,
        requirements: convertArray(parseTmdLine(tmcFileContent, "Requirements")),
        icaoCode: parseTmdLine(tmcFileContent, "ICAO") || getLiveryIcaoCode(name),
    };
}

// ---------------------------------------------------------------------------------------------------------------------

function parseTmdLine(tmcFileContent: string, key: string): string {
    const r = new RegExp("\\[" + key + "\\]\\s*\\[(.+?)\\]");
    const match = tmcFileContent.match(r);
    return match && match[1] ? match[1] : "";
}

function parseTmdLineNumber(tmcFileContent: string, key: string): number {
    const value = Number(parseTmdLine(tmcFileContent, key) || "0");

    if (isNaN(value)) {
        throw new TypeError("Is not a number: " + value);
    }

    return value;
}

function convertArray(str: string): string[] {
    return str
        .trim()
        .split(/\s+/)
        .filter((a) => a !== "");
}

/**
 * @param speed in m/s
 * @returns in kts
 */
function convertSpeed(speed: number): number {
    return Math.round(speed * 1.94384449);
}

/**
 * @param {string} altitude in m
 * @returns {number} in ft
 */
function convertAltitude(altitude: number): number {
    return Math.round(altitude / 0.3048);
}

/**
 * @param range in m
 * @returns in NM
 */
function convertDistance(range: number): number {
    return Math.round(range / 1852);
}
