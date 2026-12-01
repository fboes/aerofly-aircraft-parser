import * as fs from "node:fs";
import * as path from "node:path";
import { getLiveryIcaoCode } from "./livery-to-icao.js";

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

/**
 * Aircraft data from Aerofly TMD file. Also containts the internal Aerofly FS code, as well as all related liveries.
 */
export type AeroflyAircraft = AeroflyAircraftParsed & {
    aeroflyCode: string;
    liveries: AeroflyAircraftLivery[];
};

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
 * @returns all potential aircraft data sets from a given directory.
 */
export function getAeroflyAircraftFromDirectories(directory: string): AeroflyAircraft[] {
    return getAeroflyAircraftTmcPath(directory)
        .map((tmcPath) => getAeroflyAircraftFromTmcPath(tmcPath))
        .sort((a, b) => (a.nameFull > b.nameFull ? 1 : -1));
}

/**
 * @returns all potential aircraft TMC file paths in the given directory.
 */
function getAeroflyAircraftTmcPath(directory: string): string[] {
    return fs.globSync(path.join(directory, "*", "*.tmc")).filter((tmcPath) => {
        const dirname = path.dirname(tmcPath);
        return path.basename(dirname) + ".tmc" === path.basename(tmcPath);
    });
}

/**
 * @returns single aircraft data from a given TMC file.
 */
export function getAeroflyAircraftFromTmcPath(tmcPath: string): AeroflyAircraft {
    const dirname = path.dirname(tmcPath);
    const tmcFileContent = fs.readFileSync(tmcPath, "utf8");

    return {
        aeroflyCode: path.basename(dirname),
        ...parseAircraft(tmcFileContent),
        liveries: parseLiveries(tmcPath),
    };
}

// ---------------------------------------------------------------------------------------------------------------------

function parseAircraft(tmcFileContent: string): AeroflyAircraftParsed {
    return {
        name: parseTmdLine(tmcFileContent, "DisplayName"),
        nameFull: parseTmdLine(tmcFileContent, "DisplayNameFull"),
        icaoCode: parseTmdLine(tmcFileContent, "ICAO"),
        tags: convertArray(parseTmdLine(tmcFileContent, "Tags")),
        // MinimumAirspeed: convertSpeed(parseTmdLine(tmcFileContent, "MinimumAirspeed")),
        approachAirspeedKts: convertSpeed(parseTmdLine(tmcFileContent, "ApproachAirspeed")),
        // CruiseAirspeed: convertSpeed(parseTmdLine(tmcFileContent, "CruiseAirspeed")),
        cruiseAltitudeFt: convertAltitude(parseTmdLine(tmcFileContent, "CruiseAltitude")),
        cruiseSpeedKts: convertSpeed(parseTmdLine(tmcFileContent, "CruiseSpeed")),
        // MaximumAirspeed: convertSpeed(parseTmdLine(tmcFileContent, "MaximumAirspeed")),
        // MaximumAltitude: convertAltitude(parseTmdLine(tmcFileContent, "MaximumAltitude")),
        // MaximumSpeed: convertSpeed(parseTmdLine(tmcFileContent, "MaximumSpeed")),
        maximumRangeNm: convertDistance(parseTmdLine(tmcFileContent, "MaximumRange")),
        maximumLoadRangeNm: convertDistance(parseTmdLine(tmcFileContent, "MaximumLoadRange")),
        maximumFuelRangeNm: convertDistance(parseTmdLine(tmcFileContent, "MaximumFuelRange")),
        maximumFerryRangeNm: convertDistance(parseTmdLine(tmcFileContent, "MaximumFerryRange")),
        // FlapAirspeedRange: convertArray(parseTmdLine(tmcFileContent, "FlapAirspeedRange")).map((v) => convertSpeed(v)),
        // NormalAirspeedRange: convertArray(parseTmdLine(tmcFileContent, "NormalAirspeedRange")).map((v) => convertSpeed(v)),
        // CautionAirspeedRange: convertArray(parseTmdLine(tmcFileContent, "CautionAirspeedRange")).map((v) => convertSpeed(v)),
        maximumFuelMassKg: Number(parseTmdLine(tmcFileContent, "MaximumFuelMass")) || undefined,
        maximumPayloadKg: Number(parseTmdLine(tmcFileContent, "MaximumPayload")) || undefined,
        maximumTakeoffMassKg: Number(parseTmdLine(tmcFileContent, "MaximumTakeoffMass")) || undefined,
        operatingEmptyMassKg: Number(parseTmdLine(tmcFileContent, "OperatingEmptyMass")) || undefined,
        maximumPersonsOnBoard: Number(parseTmdLine(tmcFileContent, "MaximumPersonsOnBoard")) || undefined,
    };
}

// ---------------------------------------------------------------------------------------------------------------------

/**
 * @returns all liveries attached to a given aircraft by its path
 */
function parseLiveries(tmcPath: string): AeroflyAircraftLivery[] {
    return [
        {
            ...parseLivery(tmcPath),
            aeroflyCode: "default",
        },
        ...fs
            .globSync(path.join(path.dirname(tmcPath), "*", "preview.ttx"))
            .map((liveryPreviewPath): AeroflyAircraftLivery => parseLivery(liveryPreviewPath))
            .sort((a, b) => (a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1)),
    ];
}

/**
 * @returns a single livery, read from an `option.tmc`
 */
function parseLivery(liveryPreviewPath: string): AeroflyAircraftLivery {
    const dirname = path.dirname(liveryPreviewPath);
    const tmcFileContent = fs.readFileSync(path.join(dirname, "option.tmc"), "utf8");
    const name = parseTmdLine(tmcFileContent, "Description").trim();

    return {
        aeroflyCode: path.basename(dirname),
        name,
        requirements: convertArray(parseTmdLine(tmcFileContent, "Requirements")),
        icaoCode: getLiveryIcaoCode(name),
    };
}

// ---------------------------------------------------------------------------------------------------------------------

function parseTmdLine(tmcFileContent: string, key: string): string {
    const r = new RegExp("\\[" + key + "\\]\\s*\\[(.+?)\\]");
    const match = tmcFileContent.match(r);
    return match && match[1] ? match[1] : "";
}

function convertArray(str: string): string[] {
    return str
        .trim()
        .split(/\s+/)
        .filter((a) => a !== "");
}

/**
 *
 * @param speed in m/s
 * @returns in kts
 */
function convertSpeed(speed: string): number {
    return Math.round(Number(speed) * 1.94384449);
}

/**
 *
 * @param {string} altitude in m
 * @returns {number} in ft
 */
function convertAltitude(altitude: string): number {
    return Math.round(Number(altitude) / 0.3048);
}

/**
 *
 * @param range in m
 * @returns in NM
 */
function convertDistance(range: string): number {
    return Math.round(Number(range) / 1852);
}
