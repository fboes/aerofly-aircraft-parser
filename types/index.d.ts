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
export declare function getAeroflyAircraftFromDirectories(directory: string): AeroflyAircraft[];
/**
 * @returns single aircraft data from a given TMC file.
 */
export declare function getAeroflyAircraftFromTmcPath(tmcPath: string): AeroflyAircraft;
//# sourceMappingURL=index.d.ts.map