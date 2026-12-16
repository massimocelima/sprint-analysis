// Skeleton colours, the same as the left/right series in the charts.
export const SIDE_COLOUR = { left: "#338ced", right: "#f47230", middle: "#e5e7eb" };

// MediaPipe body points from 11 up are odd on the athlete's left and even on the right.
const sideOf = (i) => (i < 11 ? "middle" : i % 2 ? "left" : "right");

// Draws MediaPipe's pose lines with MediaPipe's DrawingUtils, coloured by side.
// lm: 33 points scaled 0–1 to the canvas. connections: PoseLandmarker.POSE_CONNECTIONS.
export function drawSkeleton(draw, lm, connections) {
  for (const [side, color] of Object.entries(SIDE_COLOUR)) {
    // a line takes a side's colour when both ends are on that side (shoulder-to-shoulder stays white)
    const lines = connections.filter(({ start, end }) => (sideOf(start) === sideOf(end) ? sideOf(start) : "middle") === side);
    draw.drawConnectors(lm, lines, { color, lineWidth: 3 });
    draw.drawLandmarks(
      lm.filter((_, i) => sideOf(i) === side),
      { color, fillColor: color, radius: 3 },
    );
  }
}
