import { AuditDashboard } from "./components/AuditDashboard";
import { Layout } from "./components/Layout";
import tripExample from "./data/trip-example.json";
import { TripExample } from "./types/trip";
import { GPS_POINT_INTERVAL_METERS } from "./utils/simulate-gps-points";

export default function Home() {
  const data = tripExample as TripExample;

  return (
    <Layout>
      <AuditDashboard data={data} gpsPointIntervalMeters={GPS_POINT_INTERVAL_METERS} />
    </Layout>
  );
}
