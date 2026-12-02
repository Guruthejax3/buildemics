type Coordinate = [number, number];

const landmasses: Coordinate[][] = [
  [
    [-168, 70], [-145, 72], [-128, 60], [-124, 50], [-117, 42], [-124, 32],
    [-112, 27], [-101, 20], [-91, 13], [-80, 9], [-78, 26], [-91, 31],
    [-101, 44], [-117, 52], [-133, 61], [-151, 65],
  ],
  [
    [-80, 11], [-68, 13], [-53, 8], [-39, 1], [-35, -8], [-47, -21],
    [-54, -34], [-67, -54], [-76, -38], [-79, -17],
  ],
  [
    [-12, 71], [10, 73], [28, 68], [43, 60], [61, 63], [77, 67],
    [96, 61], [112, 57], [130, 50], [145, 43], [138, 33], [123, 26],
    [112, 17], [100, 5], [89, 8], [77, 19], [64, 26], [52, 29],
    [43, 39], [32, 36], [24, 45], [15, 44], [6, 51], [-4, 50], [-10, 59],
  ],
  [
    [-17, 36], [2, 38], [17, 34], [31, 29], [43, 14], [50, 10],
    [43, -12], [37, -23], [27, -34], [16, -35], [8, -25], [0, -14],
    [-6, 0], [-14, 15],
  ],
  [
    [112, -10], [129, -12], [143, -18], [154, -27], [146, -41],
    [129, -44], [115, -34],
  ],
];

function isInside(lon: number, lat: number, polygon: Coordinate[]) {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const crosses = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }

  return inside;
}

const pixels = (() => {
  const points: Array<{ x: number; y: number; size: number; depth: number; land: boolean; key: string }> = [];
  const radius = 172;
  const centerX = 240;
  const centerY = 238;
  const step = 4;

  for (let lat = -76; lat <= 76; lat += step) {
    for (let lon = -88; lon <= 88; lon += step) {
      const latRadians = (lat * Math.PI) / 180;
      const lonRadians = (lon * Math.PI) / 180;
      const depth = Math.cos(latRadians) * Math.cos(lonRadians);
      if (depth < 0.06) continue;

      points.push({
        x: centerX + radius * Math.cos(latRadians) * Math.sin(lonRadians),
        y: centerY - radius * Math.sin(latRadians),
        size: 1.35 + depth * 1.15,
        depth,
        land: landmasses.some((polygon) => isInside(lon, lat, polygon)),
        key: String(lat) + ":" + String(lon),
      });
    }
  }

  return points;
})();

export default function PixelGlobe() {
  return (
    <svg aria-hidden="true" className="pixel-globe" viewBox="0 0 480 480">
      <defs>
        <radialGradient id="globe-wash" cx="36%" cy="30%" r="76%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="76%" stopColor="#f4f2ff" />
          <stop offset="100%" stopColor="#e8dcff" />
        </radialGradient>
        <clipPath id="globe-clip">
          <circle cx="240" cy="238" r="174" />
        </clipPath>
      </defs>

      <circle cx="240" cy="238" r="174" fill="url(#globe-wash)" />
      <g clipPath="url(#globe-clip)">
        <ellipse className="globe-latitude" cx="240" cy="238" rx="172" ry="62" />
        <ellipse className="globe-latitude globe-latitude-low" cx="240" cy="238" rx="172" ry="119" />
        <ellipse className="globe-longitude" cx="240" cy="238" rx="62" ry="172" />
        <ellipse className="globe-longitude globe-longitude-wide" cx="240" cy="238" rx="121" ry="172" />
        {pixels.map((pixel) => (
          <rect
            key={pixel.key}
            fill={pixel.land ? "#5c1fd0" : "#8c6bce"}
            height={pixel.size}
            opacity={pixel.land ? 0.88 : 0.18 + pixel.depth * 0.38}
            rx="0.45"
            width={pixel.size}
            x={pixel.x - pixel.size / 2}
            y={pixel.y - pixel.size / 2}
          />
        ))}
        <g aria-hidden="true" className="globe-routes">
          <path className="globe-route" d="M 87 204 C 130 155, 171 170, 213 202 S 293 230, 365 171" />
          <path className="globe-route globe-route-secondary" d="M 111 287 C 154 247, 201 255, 242 281 S 317 307, 374 254" />
          <path className="globe-route globe-route-tertiary" d="M 169 111 C 202 148, 242 163, 276 150 S 332 117, 366 132" />
          <circle className="globe-node" cx="87" cy="204" r="3.4" />
          <circle className="globe-node globe-node-secondary" cx="213" cy="202" r="3" />
          <circle className="globe-node globe-node-tertiary" cx="365" cy="171" r="3.4" />
          <circle className="globe-node globe-node-secondary" cx="242" cy="281" r="3" />
          <circle className="globe-node globe-node-tertiary" cx="366" cy="132" r="2.8" />
        </g>
      </g>
      <circle className="globe-outline" cx="240" cy="238" r="174" />
    </svg>
  );
}
