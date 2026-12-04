import path from "node:path";
import { strict as assert } from "node:assert/strict";
import { describe, it } from "node:test";
import {
    getAeroflyAircraftListing,
    getAeroflyAircraft,
    getAeroflyAircraftLiveries as getAeroflyAircraftLiveriesFromAircraftDirectory,
} from "./index.js";

describe("AeroflyAircraft", () => {
    it("finds multiple aircraft data sets from a directory structure", () => {
        const aircraft = getAeroflyAircraftListing(path.join(import.meta.dirname, "..", "test", "fixtures"));
        assert.strictEqual(aircraft.length, 2);
    });

    it("finds a single aircraft data set with multiple liveries", () => {
        const aircraft = getAeroflyAircraft(path.join(import.meta.dirname, "..", "test", "fixtures", "example_a"));

        assert.strictEqual(aircraft.liveries.length, 3);
        assert.ok(aircraft.liveries[0]?.icaoCode);
        assert.ok(aircraft.liveries[1]?.icaoCode);
        assert.ok(aircraft.liveries[2]?.icaoCode);

        assert.strictEqual(aircraft.maximumTakeoffMassKg, 1000);
        assert.strictEqual(aircraft.cruiseAltitudeFt, 3281, "1000m ~ 3281ft");
        assert.strictEqual(aircraft.approachAirspeedKts, 58);
        assert.strictEqual(aircraft.cruiseSpeedKts, 87, "45m/s ~ 87kts");
        assert.strictEqual(aircraft.maximumRangeNm, 5, "10000m ~ 5NM");

        //console.log(aircraft);
    });

    it("finds a single aircraft data set without additional liveries", () => {
        const aircraft = getAeroflyAircraft(path.join(import.meta.dirname, "..", "test", "fixtures", "example_b"));

        assert.strictEqual(aircraft.liveries.length, 1);
        //console.log(aircraft);
    });

    it("finds multiple liveries for a given aircraft path", () => {
        const liveries = getAeroflyAircraftLiveriesFromAircraftDirectory(
            path.join(import.meta.dirname, "..", "test", "fixtures", "example_a"),
        );

        assert.strictEqual(liveries.length, 3);
        assert.ok(liveries[0]?.icaoCode);
        assert.ok(liveries[1]?.icaoCode);
        assert.ok(liveries[2]?.icaoCode);
    });

    it("finds liveries without actual aircraft", () => {
        const liveries = getAeroflyAircraftLiveriesFromAircraftDirectory(
            path.join(import.meta.dirname, "..", "test", "fixtures", "example_c"),
        );

        assert.strictEqual(liveries.length, 1);
    });
});
