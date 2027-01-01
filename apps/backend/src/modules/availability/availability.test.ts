
import { describe, it, expect } from "vitest";
import {
    generateCandidateSlots,
    filterAvailableSlots
} from "./availability.service.js";

const date = (time: string) =>
    new Date(`2026-12-28T${time}:00+05:30`);

describe("generateCandidateSlots", () => {

    it("should generate candidate slots correctly", () => {
        const result = generateCandidateSlots(
            date("09:00"),
            date("12:00"),
            30,
            15,
            15
        );

        expect(result.length).toBe(10);
        expect(result[0].start).toEqual(date("09:00"));
        expect(result[0].end).toEqual(date("09:30"));
        expect(result[0].occupiedUntil).toEqual(date("09:45"));
    });

    it("should return no slots when service cannot fit", () => {
        const result = generateCandidateSlots(
            date("09:00"),
            date("09:20"),
            30,
            15,
            0
        );

        expect(result).toHaveLength(0);
    });

    it("should allow zero buffer", () => {
        const result = generateCandidateSlots(
            date("09:00"),
            date("10:00"),
            30,
            30,
            0
        );

        expect(result).toHaveLength(2);
    });

    it("should reject invalid duration", () => {
        expect(() =>
            generateCandidateSlots(
                date("09:00"),
                date("12:00"),
                0,
                15,
                0
            )
        ).toThrow();
    });

});

describe("filterAvailableSlots", () => {

    const candidates = [
        {
            start: date("09:00"),
            end: date("09:30"),
            occupiedUntil: date("09:45")
        },
        {
            start: date("09:30"),
            end: date("10:00"),
            occupiedUntil: date("10:15")
        },
        {
            start: date("10:00"),
            end: date("10:30"),
            occupiedUntil: date("10:45")
        }
    ];

    it("should return all slots when there are no conflicts", () => {
        const result = filterAvailableSlots(
            candidates,
            [],
            []
        );

        expect(result).toHaveLength(3);
    });

    it("should remove slots overlapping existing bookings", () => {
        const bookings = [{
            startsAt: date("09:30"),
            occupiedUntil: date("10:00")
        }];

        const result = filterAvailableSlots(
            candidates,
            bookings,
            []
        );

        expect(result).toHaveLength(1);
        expect(result[0].start).toEqual(date("10:00"));
    });

    it("should remove slots overlapping time off", () => {
        const timeOff = [{
            startsAt: date("09:30"),
            endsAt: date("10:00")
        }];

        const result = filterAvailableSlots(
            candidates,
            [],
            timeOff
        );

        expect(result).toHaveLength(1);
        expect(result[0].start).toEqual(date("10:00"));
    });

    it("should consider candidate buffer when checking conflicts", () => {
        const bookings = [{
            startsAt: date("09:40"),
            occupiedUntil: date("10:30")
        }];

        const result = filterAvailableSlots(
            [candidates[0]],
            bookings,
            []
        );

        expect(result).toHaveLength(0);
    });

    it("should allow adjacent bookings", () => {
        const candidate = [{
            start: date("09:00"),
            end: date("10:00"),
            occupiedUntil: date("10:00")
        }];

        const bookings = [{
            startsAt: date("10:00"),
            occupiedUntil: date("11:00")
        }];

        const result = filterAvailableSlots(
            candidate,
            bookings,
            []
        );


        expect(result).toHaveLength(1);
    });

    it("should allow adjacent bookings", () => {
        const candidate = [{
            start: date("10:00"),
            end: date("11:00"),
            occupiedUntil: date("11:00")
        }];

        const bookings = [{
            startsAt: date("09:00"),
            occupiedUntil: date("10:00")
        }];

        const result = filterAvailableSlots(
            candidate,
            bookings,
            []
        );


        expect(result).toHaveLength(1);

    });



});
