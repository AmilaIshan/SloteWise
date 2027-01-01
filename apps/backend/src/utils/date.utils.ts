import { fromZonedTime } from "date-fns-tz";

export function getDayRange(date: string, timezone: string) {
    const [year, month, day] = date.split("-").map(Number)

    const nextDay = new Date(Date.UTC(year, month - 1, day + 1))

    const nextDate = [
        nextDay.getUTCFullYear(),
        String(nextDay.getUTCMonth() + 1).padStart(2, "0"),
        String(nextDay.getUTCDate()).padStart(2, "0")
    ].join("-");

    return {
        dayStart: fromZonedTime(`${date}T00:00:00`, timezone),
        dayEnd: fromZonedTime(`${nextDate}T00:00:00`, timezone)
    }
}



export function combineDateAndTime(
    date: string,
    time: Date,
    timezone: string
): Date {
    const hours = String(time.getUTCHours()).padStart(2, "0");
    const minutes = String(time.getUTCMinutes()).padStart(2, "0");
    const seconds = String(time.getUTCSeconds()).padStart(2, "0");

    const localDateTime = `${date}T${hours}:${minutes}:${seconds}`;

    return fromZonedTime(localDateTime, timezone);
}