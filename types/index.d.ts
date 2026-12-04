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
export declare function getAeroflyAircraftListing(aircraftListdirectory: string): AeroflyAircraft[];
/**
 * @param aircraftDirectory Directory the main aircraft TMC is located in.
 *   E.g. `aircraft/c172`.
 * @returns single aircraft data set, including livery data.
 */
export declare function getAeroflyAircraft(aircraftDirectory: string): AeroflyAircraft;
/**
 * @param aircraftDirectory Directory the main aircraft TMC is located in.
 *   E.g. `aircraft/c172`.
 * @returns all livery data sets for a single aircraft.
 */
export declare function getAeroflyAircraftLiveries(aircraftDirectory: string): AeroflyAircraftLivery[];
//# sourceMappingURL=index.d.ts.map