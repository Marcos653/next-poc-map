"use client";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { ExternalLink, FileDown, MapPinned } from "lucide-react";
import { useRef, useState } from "react";
import { TripEventsCard } from "./TripEventsCard";
import { TripInfoCard } from "./TripInfoCard";
import { TripMapSection } from "./TripMapSection";
import { TripSummaryCard } from "./TripSummaryCard";
import { TripAuditCard } from "./TripAuditCard";
import { TripExample } from "../types/trip";

type AuditDashboardProps = {
  data: TripExample;
  gpsPointIntervalMeters: number;
};

const auditObservation =
  "Este relatório consolida os dados registrados durante a viagem, incluindo rota percorrida, horários, paradas e eventos operacionais, servindo como evidência de rastreabilidade para conferência interna.";

export function AuditDashboard({ data, gpsPointIntervalMeters }: AuditDashboardProps) {
  const mapCaptureRef = useRef<HTMLElement | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const googleMapsUrl = buildGoogleMapsDirectionsUrl(data);

  async function generateAuditPdf() {
    if (!mapCaptureRef.current || isGenerating) {
      return;
    }

    setIsGenerating(true);
    const restoreCaptureStyles = prepareMapCaptureStyles(mapCaptureRef.current);

    try {
      const canvas = await html2canvas(mapCaptureRef.current, {
        backgroundColor: "#ffffff",
        onclone: sanitizeMapCaptureColors,
        scale: 2,
        useCORS: true,
      });

      const mapImage = await createAuditMapImage(canvas, data, gpsPointIntervalMeters);
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      const stopsCount = data.events.filter((event) => event.type === "stop").length;
      const generatedAt = new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date());

      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 28, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(15);
      pdf.text("JBS Transportes", margin, 12);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text(`Gerado em ${generatedAt}`, margin, 20);

      pdf.setTextColor(15, 23, 42);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(17);
      pdf.text("Relatório de Auditoria da Viagem", margin, 42);

      pdf.setDrawColor(226, 232, 240);
      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(margin, 50, contentWidth, 52, 3, 3, "FD");

      const summaryRows = [
        ["Motorista", data.trip.driver],
        ["Caminhão", data.trip.truck],
        ["Placa", data.trip.plate],
        ["Status", data.trip.status],
        ["Início", data.trip.startedAt],
        ["Fim", data.trip.finishedAt],
        ["Duração", data.trip.duration],
        ["Distância", data.trip.distance],
        ["Paradas", String(stopsCount)],
      ];

      summaryRows.forEach(([label, value], index) => {
        const column = index % 3;
        const row = Math.floor(index / 3);
        const x = margin + 6 + column * (contentWidth / 3);
        const y = 62 + row * 13;

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(100, 116, 139);
        pdf.text(label, x, y);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.setTextColor(15, 23, 42);
        pdf.text(value, x, y + 5, { maxWidth: contentWidth / 3 - 8 });
      });

      const mapY = 112;
      const mapHeight = 104;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.text("Mapa auditado da rota", margin, mapY);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`${data.trip.origin} → ${data.trip.destination}`, margin, mapY + 5);

      pdf.setDrawColor(203, 213, 225);
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(margin, mapY + 10, contentWidth, mapHeight, 3, 3, "FD");
      pdf.addImage(mapImage, "PNG", margin + 2, mapY + 12, contentWidth - 4, mapHeight - 4);

      const legendY = Math.min(mapY + mapHeight + 22, pageHeight - 28);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(15, 23, 42);
      pdf.text("Legenda da rota", margin, legendY);
      drawLegend(pdf, margin, legendY + 8, "Início", [16, 185, 129]);
      drawLegend(pdf, margin + 42, legendY + 8, "Paradas", [37, 99, 235]);
      drawLegend(pdf, margin + 88, legendY + 8, "Fim", [239, 68, 68]);
      pdf.setDrawColor(37, 99, 235);
      pdf.setLineWidth(1.2);
      pdf.line(margin + 127, legendY + 7, margin + 140, legendY + 7);
      pdf.setTextColor(51, 65, 85);
      pdf.setFont("helvetica", "normal");
      pdf.text("Rota GPS validada", margin + 144, legendY + 9);
      pdf.text(
        `${data.gpsPoints.length} pontos GPS simulados a cada ${gpsPointIntervalMeters} m`,
        margin,
        legendY + 18,
      );

      pdf.addPage();
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageWidth, 20, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.text("Linha do tempo dos eventos", margin, 13);

      let y = 34;
      data.events.forEach((event) => {
        pdf.setFillColor(239, 246, 255);
        pdf.setDrawColor(191, 219, 254);
        pdf.roundedRect(margin, y - 7, contentWidth, 22, 3, 3, "FD");
        pdf.setTextColor(15, 23, 42);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.text(event.title, margin + 6, y);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(71, 85, 105);
        pdf.text(event.recordedAt, pageWidth - margin - 32, y);
        pdf.text(event.description, margin + 6, y + 7, { maxWidth: contentWidth - 12 });
        y += 28;
      });

      pdf.setTextColor(15, 23, 42);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.text("Observações de auditoria", margin, y + 6);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(51, 65, 85);
      pdf.text(auditObservation, margin, y + 14, { maxWidth: contentWidth });

      pdf.save(`relatorio-auditoria-${data.trip.id}.pdf`);
    } finally {
      restoreCaptureStyles();
      setIsGenerating(false);
    }
  }

  return (
    <>
      <div className="border-b border-slate-200 bg-white px-4 py-3 md:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <a
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
            href={googleMapsUrl}
            rel="noreferrer"
            target="_blank"
          >
            <MapPinned size={18} />
            Abrir no Google Maps
            <ExternalLink size={15} />
          </a>
          <button
            className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
            disabled={isGenerating}
            onClick={generateAuditPdf}
            type="button"
          >
            <FileDown size={18} />
            {isGenerating ? "Gerando PDF..." : "Gerar Relatório de Auditoria"}
          </button>
        </div>
      </div>

      <main className="grid gap-5 p-4 md:p-8 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <TripInfoCard trip={data.trip} />
          <TripMapSection
            events={data.events}
            mapCaptureRef={mapCaptureRef}
            pointIntervalMeters={gpsPointIntervalMeters}
            points={data.gpsPoints}
            routeGeometry={data.routeGeometry}
          />
        </div>

        <aside className="space-y-5">
          <TripSummaryCard
            gpsPointCount={data.gpsPoints.length}
            gpsPointIntervalMeters={gpsPointIntervalMeters}
            trip={data.trip}
          />
          <TripAuditCard
            audit={data.audit}
            isGenerating={isGenerating}
            onGenerateReport={generateAuditPdf}
          />
          <TripEventsCard events={data.events} />
        </aside>
      </main>
    </>
  );
}

function buildGoogleMapsDirectionsUrl(data: TripExample) {
  const route = data.routeGeometry.length > 0 ? data.routeGeometry : data.gpsPoints;
  const origin = route[0];
  const destination = route[route.length - 1];
  const waypointIndexes = [0.2, 0.4, 0.6, 0.8].map((ratio) =>
    Math.round((route.length - 1) * ratio),
  );
  const waypoints = waypointIndexes
    .map((index) => route[index])
    .filter(Boolean)
    .map((point) => `${point.lat},${point.lng}`)
    .join("|");
  const params = new URLSearchParams({
    api: "1",
    destination: `${destination.lat},${destination.lng}`,
    origin: `${origin.lat},${origin.lng}`,
    travelmode: "driving",
  });

  if (waypoints) {
    params.set("waypoints", waypoints);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

async function createAuditMapImage(
  mapCanvas: HTMLCanvasElement,
  data: TripExample,
  gpsPointIntervalMeters: number,
) {
  const width = 1800;
  const height = 980;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = width;
  canvas.height = height;

  if (!context) {
    return mapCanvas.toDataURL("image/png");
  }

  drawAuditMapBackground(context, width, height);
  drawCanvasCover(context, mapCanvas, 0, 0, width, height);

  context.fillStyle = "rgba(248, 250, 252, 0.34)";
  context.fillRect(0, 0, width, height);

  const plotArea = {
    left: 130,
    top: 105,
    width: width - 260,
    height: height - 235,
  };

  drawRouteOverlay(context, data, plotArea);
  drawMapBadges(context, data, width, height, gpsPointIntervalMeters);

  return canvas.toDataURL("image/png", 0.95);
}

function drawAuditMapBackground(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  context.fillStyle = "#eef3f4";
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(148, 163, 184, 0.28)";
  context.lineWidth = 1;

  for (let x = 0; x <= width; x += 90) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }

  for (let y = 0; y <= height; y += 90) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  const roads = [
    [
      [0, 0.72],
      [0.18, 0.64],
      [0.36, 0.58],
      [0.58, 0.5],
      [0.78, 0.42],
      [1, 0.36],
    ],
    [
      [0.04, 0.28],
      [0.22, 0.33],
      [0.46, 0.31],
      [0.7, 0.25],
      [0.98, 0.19],
    ],
    [
      [0.22, 0.96],
      [0.28, 0.75],
      [0.37, 0.55],
      [0.49, 0.38],
      [0.62, 0.11],
    ],
  ];

  roads.forEach((road, index) => {
    context.strokeStyle = index === 0 ? "rgba(100, 116, 139, 0.34)" : "rgba(148, 163, 184, 0.24)";
    context.lineWidth = index === 0 ? 9 : 5;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    road.forEach(([x, y], pointIndex) => {
      const px = x * width;
      const py = y * height;

      if (pointIndex === 0) {
        context.moveTo(px, py);
      } else {
        context.lineTo(px, py);
      }
    });
    context.stroke();
  });
}

function drawCanvasCover(
  context: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const sourceRatio = source.width / source.height;
  const targetRatio = width / height;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = source.width;
  let sourceHeight = source.height;

  if (sourceRatio > targetRatio) {
    sourceWidth = source.height * targetRatio;
    sourceX = (source.width - sourceWidth) / 2;
  } else {
    sourceHeight = source.width / targetRatio;
    sourceY = (source.height - sourceHeight) / 2;
  }

  context.globalAlpha = 0.9;
  context.drawImage(source, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
  context.globalAlpha = 1;
}

function drawRouteOverlay(
  context: CanvasRenderingContext2D,
  data: TripExample,
  plotArea: { left: number; top: number; width: number; height: number },
) {
  const routePoints = data.routeGeometry.length > 0 ? data.routeGeometry : data.gpsPoints;
  const latitudes = routePoints.map((point) => point.lat);
  const longitudes = routePoints.map((point) => point.lng);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);
  const latPadding = Math.max((maxLat - minLat) * 0.18, 0.04);
  const lngPadding = Math.max((maxLng - minLng) * 0.18, 0.04);

  const project = (lat: number, lng: number) => {
    const normalizedX = (lng - (minLng - lngPadding)) / (maxLng - minLng + lngPadding * 2);
    const normalizedY = ((maxLat + latPadding) - lat) / (maxLat - minLat + latPadding * 2);

    return {
      x: plotArea.left + normalizedX * plotArea.width,
      y: plotArea.top + normalizedY * plotArea.height,
    };
  };

  const projectedPoints = routePoints.map((point) => project(point.lat, point.lng));
  const projectedGpsPoints = data.gpsPoints.map((point) => project(point.lat, point.lng));

  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(15, 23, 42, 0.28)";
  context.lineWidth = 22;
  context.beginPath();
  projectedPoints.forEach((point, index) => {
    if (index === 0) {
      context.moveTo(point.x, point.y);
    } else {
      context.lineTo(point.x, point.y);
    }
  });
  context.stroke();

  context.strokeStyle = "#1d4ed8";
  context.lineWidth = 14;
  context.beginPath();
  projectedPoints.forEach((point, index) => {
    if (index === 0) {
      context.moveTo(point.x, point.y);
    } else {
      context.lineTo(point.x, point.y);
    }
  });
  context.stroke();

  context.strokeStyle = "#bfdbfe";
  context.lineWidth = 4;
  context.beginPath();
  projectedPoints.forEach((point, index) => {
    if (index === 0) {
      context.moveTo(point.x, point.y);
    } else {
      context.lineTo(point.x, point.y);
    }
  });
  context.stroke();

  context.fillStyle = "#ffffff";
  context.strokeStyle = "rgba(29, 78, 216, 0.9)";
  context.lineWidth = 2;
  projectedGpsPoints.forEach((point, index) => {
    if (index % 2 !== 0) {
      return;
    }

    context.beginPath();
    context.arc(point.x, point.y, 5, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  });

  data.events.forEach((event) => {
    const point = project(event.lat, event.lng);
    const color = event.type === "start" ? "#10b981" : event.type === "finish" ? "#ef4444" : "#2563eb";
    const label = event.type === "start" ? "Início" : event.type === "finish" ? "Fim" : "Parada";

    drawAuditMarker(context, point.x, point.y, color, label, event.recordedAt.slice(11));
  });

  drawPlaceLabel(
    context,
    project(routePoints[0].lat, routePoints[0].lng),
    data.trip.origin,
    "start",
  );
  drawPlaceLabel(
    context,
    project(routePoints[routePoints.length - 1].lat, routePoints[routePoints.length - 1].lng),
    data.trip.destination,
    "finish",
  );
}

function drawAuditMarker(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label: string,
  time: string,
) {
  context.fillStyle = "rgba(15, 23, 42, 0.22)";
  context.beginPath();
  context.arc(x + 4, y + 6, 20, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(x, y, 21, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, 14, 0, Math.PI * 2);
  context.fill();

  const text = `${label} ${time}`;
  context.font = "700 24px Arial";
  const textWidth = context.measureText(text).width;
  context.fillStyle = "rgba(255, 255, 255, 0.94)";
  roundedRect(context, x + 18, y - 35, textWidth + 26, 38, 12);
  context.fill();
  context.strokeStyle = "rgba(203, 213, 225, 0.9)";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "#0f172a";
  context.fillText(text, x + 31, y - 10);
}

function drawPlaceLabel(
  context: CanvasRenderingContext2D,
  point: { x: number; y: number },
  label: string,
  position: "start" | "finish",
) {
  const x = position === "start" ? point.x - 35 : point.x - 190;
  const y = position === "start" ? point.y + 64 : point.y + 64;

  context.font = "700 25px Arial";
  const textWidth = Math.min(context.measureText(label).width, 310);
  context.fillStyle = "rgba(15, 23, 42, 0.86)";
  roundedRect(context, x, y, textWidth + 26, 42, 12);
  context.fill();
  context.fillStyle = "#ffffff";
  context.fillText(label, x + 13, y + 28, 310);
}

function drawMapBadges(
  context: CanvasRenderingContext2D,
  data: TripExample,
  width: number,
  height: number,
  gpsPointIntervalMeters: number,
) {
  const stopsCount = data.events.filter((event) => event.type === "stop").length;

  context.fillStyle = "rgba(15, 23, 42, 0.92)";
  roundedRect(context, 34, 28, 520, 74, 18);
  context.fill();
  context.fillStyle = "#ffffff";
  context.font = "700 30px Arial";
  context.fillText("Mapa auditado da rota", 58, 62);
  context.font = "400 21px Arial";
  context.fillStyle = "#cbd5e1";
  context.fillText(`Traçado GPS com pontos a cada ${gpsPointIntervalMeters} m`, 58, 90);

  const badges = [
    `Distância: ${data.trip.distance}`,
    `Duração: ${data.trip.duration}`,
    `Paradas: ${stopsCount}`,
    `Pontos GPS: ${data.gpsPoints.length}`,
  ];
  let x = 34;
  const y = height - 76;

  badges.forEach((badge) => {
    context.font = "700 22px Arial";
    const badgeWidth = context.measureText(badge).width + 40;
    context.fillStyle = "rgba(255, 255, 255, 0.94)";
    roundedRect(context, x, y, badgeWidth, 44, 14);
    context.fill();
    context.strokeStyle = "rgba(203, 213, 225, 0.95)";
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = "#0f172a";
    context.fillText(badge, x + 20, y + 29);
    x += badgeWidth + 14;
  });

  context.fillStyle = "rgba(255, 255, 255, 0.94)";
  roundedRect(context, width - 366, height - 98, 330, 66, 16);
  context.fill();
  context.strokeStyle = "rgba(203, 213, 225, 0.95)";
  context.stroke();
  drawCanvasLegendItem(context, width - 342, height - 70, "#10b981", "Início");
  drawCanvasLegendItem(context, width - 240, height - 70, "#2563eb", "Paradas");
  drawCanvasLegendItem(context, width - 118, height - 70, "#ef4444", "Fim");
}

function drawCanvasLegendItem(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label: string,
) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, 10, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#334155";
  context.font = "700 20px Arial";
  context.fillText(label, x + 17, y + 7);
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function prepareMapCaptureStyles(capture: HTMLElement) {
  const elements = [
    document.documentElement,
    document.body,
    capture,
    ...Array.from(capture.querySelectorAll<HTMLElement>("*")),
  ];

  const previousStyles = elements.map((element) => ({
    element,
    style: element.getAttribute("style"),
  }));

  document.documentElement.style.backgroundColor = "rgb(255, 255, 255)";
  document.documentElement.style.color = "rgb(15, 23, 42)";
  document.body.style.backgroundColor = "rgb(255, 255, 255)";
  document.body.style.color = "rgb(15, 23, 42)";

  elements.forEach((element) => {
    element.style.color = "rgb(51, 65, 85)";
    element.style.backgroundColor = "transparent";
    element.style.borderColor = "rgb(226, 232, 240)";
    element.style.outlineColor = "transparent";
    element.style.boxShadow = "none";
    element.style.textShadow = "none";
  });

  capture.style.backgroundColor = "rgb(255, 255, 255)";
  capture.style.borderColor = "rgb(226, 232, 240)";

  capture.querySelectorAll<HTMLElement>(".leaflet-container").forEach((element) => {
    element.style.backgroundColor = "rgb(229, 231, 235)";
  });

  capture.querySelectorAll<HTMLElement>(".leaflet-tile-container").forEach((element) => {
    element.style.backgroundColor = "transparent";
  });

  capture.querySelectorAll<HTMLElement>(".trip-marker__pin--green").forEach((element) => {
    element.style.backgroundColor = "rgb(16, 185, 129)";
    element.style.borderColor = "rgb(255, 255, 255)";
  });

  capture.querySelectorAll<HTMLElement>(".trip-marker__pin--blue").forEach((element) => {
    element.style.backgroundColor = "rgb(37, 99, 235)";
    element.style.borderColor = "rgb(255, 255, 255)";
  });

  capture.querySelectorAll<HTMLElement>(".trip-marker__pin--red").forEach((element) => {
    element.style.backgroundColor = "rgb(239, 68, 68)";
    element.style.borderColor = "rgb(255, 255, 255)";
  });

  capture.querySelectorAll<HTMLElement>(".leaflet-control-attribution").forEach((element) => {
    element.style.backgroundColor = "rgba(255, 255, 255, 0.85)";
    element.style.color = "rgb(51, 65, 85)";
  });

  return () => {
    previousStyles.forEach(({ element, style }) => {
      if (style === null) {
        element.removeAttribute("style");
      } else {
        element.setAttribute("style", style);
      }
    });
  };
}

function sanitizeMapCaptureColors(clonedDocument: Document) {
  const capture = clonedDocument.querySelector<HTMLElement>("[data-map-capture='true']");
  const clonedWindow = clonedDocument.defaultView;

  if (!capture || !clonedWindow) {
    return;
  }

  const elements = [capture, ...Array.from(capture.querySelectorAll<HTMLElement>("*"))];

  elements.forEach((element) => {
    const styles = clonedWindow.getComputedStyle(element);

    element.style.color = safeCanvasColor(styles.color, "rgb(51, 65, 85)");
    element.style.backgroundColor = safeCanvasColor(styles.backgroundColor, "transparent");
    element.style.borderColor = safeCanvasColor(styles.borderColor, "rgb(226, 232, 240)");
    element.style.outlineColor = safeCanvasColor(styles.outlineColor, "transparent");
    element.style.boxShadow = "none";
    element.style.textShadow = "none";
  });

  capture.style.backgroundColor = "rgb(255, 255, 255)";
  capture.style.borderColor = "rgb(226, 232, 240)";

  capture.querySelectorAll<HTMLElement>(".trip-marker__pin--green").forEach((element) => {
    element.style.backgroundColor = "rgb(16, 185, 129)";
    element.style.borderColor = "rgb(255, 255, 255)";
  });

  capture.querySelectorAll<HTMLElement>(".trip-marker__pin--blue").forEach((element) => {
    element.style.backgroundColor = "rgb(37, 99, 235)";
    element.style.borderColor = "rgb(255, 255, 255)";
  });

  capture.querySelectorAll<HTMLElement>(".trip-marker__pin--red").forEach((element) => {
    element.style.backgroundColor = "rgb(239, 68, 68)";
    element.style.borderColor = "rgb(255, 255, 255)";
  });

  capture.querySelectorAll<HTMLElement>(".leaflet-control-attribution").forEach((element) => {
    element.style.backgroundColor = "rgba(255, 255, 255, 0.85)";
    element.style.color = "rgb(51, 65, 85)";
  });
}

function safeCanvasColor(value: string, fallback: string) {
  const unsupportedColor = /\b(?:lab|lch|oklab|oklch|color)\(/i;

  if (!value || unsupportedColor.test(value)) {
    return fallback;
  }

  return value;
}

function drawLegend(
  pdf: jsPDF,
  x: number,
  y: number,
  label: string,
  color: [number, number, number],
) {
  pdf.setFillColor(...color);
  pdf.circle(x + 2, y - 1, 2, "F");
  pdf.setTextColor(51, 65, 85);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text(label, x + 7, y);
}
