// Named color map for display
const COLOR_NAMES: Record<string, string> = {
  "#000000": "Black",
  "#FFFFFF": "White",
  "#808080": "Gray",
  "#C0C0C0": "Silver",
  "#800000": "Maroon",
  "#FF0000": "Red",
  "#FFA500": "Orange",
  "#FFFF00": "Yellow",
  "#808000": "Olive",
  "#008000": "Green",
  "#00FF00": "Lime",
  "#008080": "Teal",
  "#00FFFF": "Cyan",
  "#000080": "Navy",
  "#0000FF": "Blue",
  "#800080": "Purple",
  "#FF00FF": "Magenta",
  "#FF69B4": "Pink",
  "#A52A2A": "Brown",
  "#F5F5DC": "Beige",
  "#FFD700": "Gold",
  "#4B0082": "Indigo",
  "#FFC0CB": "Light Pink",
  "#D2691E": "Chocolate",
  "#F0E68C": "Khaki",
  "#E6E6FA": "Lavender",
  "#98FB98": "Mint",
  "#FF7F50": "Coral",
  "#FA8072": "Salmon",
  "#DEB887": "Tan",
  "#FFFFF0": "Ivory",
};

const REFERENCE_COLORS = Object.keys(COLOR_NAMES).map((hex) => ({
  hex,
  name: COLOR_NAMES[hex],
  rgb: hexToRgb(hex),
}));

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((c) => Math.round(c).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function colorDistance(
  a: [number, number, number],
  b: [number, number, number]
): number {
  return Math.sqrt(
    (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
  );
}

function closestNamedColor(rgb: [number, number, number]): {
  hex: string;
  name: string;
} {
  let best = REFERENCE_COLORS[0];
  let bestDist = Infinity;
  for (const ref of REFERENCE_COLORS) {
    const dist = colorDistance(rgb, ref.rgb);
    if (dist < bestDist) {
      bestDist = dist;
      best = ref;
    }
  }
  return { hex: best.hex, name: best.name };
}

/**
 * Extract dominant colors from an image file using Canvas API.
 * Returns up to `count` named colors.
 */
export function extractColors(
  file: File,
  count: number = 3
): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 50; // downsample for speed
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, size, size);

      const imageData = ctx.getImageData(0, 0, size, size).data;

      // Simple k-means-ish: bucket pixels into named color groups
      const buckets: Record<string, { count: number; name: string }> = {};

      for (let i = 0; i < imageData.length; i += 4) {
        const r = imageData[i];
        const g = imageData[i + 1];
        const b = imageData[i + 2];
        const a = imageData[i + 3];

        // Skip transparent / near-white / near-black background pixels
        if (a < 128) continue;

        const { hex, name } = closestNamedColor([r, g, b]);
        if (!buckets[hex]) {
          buckets[hex] = { count: 0, name };
        }
        buckets[hex].count++;
      }

      const sorted = Object.entries(buckets)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, count)
        .map(([, { name }]) => name);

      URL.revokeObjectURL(url);
      resolve(sorted.length > 0 ? sorted : ["Black"]);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(["Black"]);
    };

    img.src = url;
  });
}

/**
 * Read file as base64 data URL.
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Get hex value for a color name.
 */
export function colorNameToHex(name: string): string {
  const entry = REFERENCE_COLORS.find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
  return entry?.hex ?? "#808080";
}

export { rgbToHex, COLOR_NAMES };
