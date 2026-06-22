import { GpsPoint } from "../types/trip";

export const GPS_POINT_INTERVAL_METERS = 200;

const EARTH_RADIUS_METERS = 6_371_000;

export function simulateGpsPointsByDistance(
  basePoints: GpsPoint[],
  intervalMeters = GPS_POINT_INTERVAL_METERS,
) {
  if (basePoints.length <= 1 || intervalMeters <= 0) {
    return basePoints;
  }

  const segments = basePoints.slice(1).map((point, index) => {
    const start = basePoints[index];
    const distanceMeters = getDistanceMeters(start, point);

    return {
      distanceMeters,
      end: point,
      start,
    };
  });

  const totalDistanceMeters = segments.reduce((total, segment) => total + segment.distanceMeters, 0);

  if (totalDistanceMeters === 0) {
    return basePoints;
  }

  const firstPoint = basePoints[0];
  const lastPoint = basePoints[basePoints.length - 1];
  const startTime = parseRecordedAt(firstPoint.recordedAt);
  const endTime = parseRecordedAt(lastPoint.recordedAt);
  const totalDuration = endTime.getTime() - startTime.getTime();
  const simulatedPoints: GpsPoint[] = [];
  const targetDistances: number[] = [];

  for (let distance = 0; distance < totalDistanceMeters; distance += intervalMeters) {
    targetDistances.push(distance);
  }

  const lastTargetDistance = targetDistances[targetDistances.length - 1] ?? 0;

  if (totalDistanceMeters - lastTargetDistance < intervalMeters * 0.25) {
    targetDistances[targetDistances.length - 1] = totalDistanceMeters;
  } else {
    targetDistances.push(totalDistanceMeters);
  }

  let segmentStartDistance = 0;
  let segmentIndex = 0;

  targetDistances.forEach((targetDistance) => {
    while (
      segmentIndex < segments.length - 1 &&
      targetDistance > segmentStartDistance + segments[segmentIndex].distanceMeters
    ) {
      segmentStartDistance += segments[segmentIndex].distanceMeters;
      segmentIndex += 1;
    }

    const segment = segments[segmentIndex];
    const distanceIntoSegment = targetDistance - segmentStartDistance;
    const ratio = segment.distanceMeters === 0 ? 0 : distanceIntoSegment / segment.distanceMeters;
    const elapsedRatio = targetDistance / totalDistanceMeters;
    const recordedAt = new Date(startTime.getTime() + totalDuration * elapsedRatio);

    simulatedPoints.push({
      lat: interpolate(segment.start.lat, segment.end.lat, ratio),
      lng: interpolate(segment.start.lng, segment.end.lng, ratio),
      recordedAt: formatRecordedAt(recordedAt),
    });
  });

  return simulatedPoints;
}

function getDistanceMeters(start: GpsPoint, end: GpsPoint) {
  const startLat = toRadians(start.lat);
  const endLat = toRadians(end.lat);
  const deltaLat = toRadians(end.lat - start.lat);
  const deltaLng = toRadians(end.lng - start.lng);
  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(startLat) * Math.cos(endLat) * Math.sin(deltaLng / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function interpolate(start: number, end: number, ratio: number) {
  return Number((start + (end - start) * ratio).toFixed(6));
}

function parseRecordedAt(recordedAt: string) {
  const [datePart, timePart] = recordedAt.split(" ");
  const [day, month, year] = datePart.split("/").map(Number);
  const [hour, minute, second = 0] = timePart.split(":").map(Number);

  return new Date(year, month - 1, day, hour, minute, second);
}

function formatRecordedAt(date: Date) {
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hour = pad(date.getHours());
  const minute = pad(date.getMinutes());
  const second = pad(date.getSeconds());

  return `${day}/${month}/${year} ${hour}:${minute}:${second}`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}
