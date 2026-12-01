import path from "node:path";
import { strict as assert } from "node:assert/strict";
import { describe, it } from "node:test";
import { getAeroflyAircraftFromDirectories, getAeroflyAircraftFromTmcPath } from "./index.js";

describe("getAeroflyAircraftFromDirectories", () => {
    it("finds multiple aircraft data sets from a directory structure", () => {
        const aircraft = getAeroflyAircraftFromDirectories(path.join(import.meta.dirname, "..", "test", "fixtures"));

        assert.strictEqual(aircraft.length, 2);
    });

    it("finds a single aircraft data set", () => {
        const aircraft = getAeroflyAircraftFromTmcPath(
            path.join(import.meta.dirname, "..", "test", "fixtures", "example_a", "example_a.tmc"),
        );

        assert.strictEqual(aircraft.liveries.length, 3);
        assert.ok(aircraft.liveries[0]?.icaoCode);
        assert.ok(aircraft.liveries[1]?.icaoCode);
        assert.ok(aircraft.liveries[2]?.icaoCode);

        assert.strictEqual(aircraft.maximumTakeoffMassKg, 1000);
        assert.strictEqual(aircraft.cruiseAltitudeFt, 3281, "1000m ~ 3281ft");
        assert.strictEqual(aircraft.approachAirspeedKts, 58);
        assert.strictEqual(aircraft.cruiseSpeedKts, 87, "45m/s ~ 87kts");
        assert.strictEqual(aircraft.maximumRangeNm, 5, "10000m ~ 5NM");

        console.log(aircraft, aircraft.liveries[0]);
    });
});
