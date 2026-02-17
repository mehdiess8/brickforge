#!/usr/bin/env npx tsx
/**
 * LDraw Parts Library Curation Script
 *
 * Downloads the official LDraw complete library, extracts a curated subset
 * of common LEGO parts, copies required primitives, and generates a parts manifest.
 *
 * Usage: npx tsx scripts/curate-ldraw-parts.ts
 *
 * To regenerate the curated library:
 *   1. Delete public/ldraw/
 *   2. Run this script again
 *
 * The LDraw parts library is licensed under CC BY 2.0.
 * Attribution: LDraw.org Parts Library (https://www.ldraw.org)
 */

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const ROOT = path.resolve(new URL(".", import.meta.url).pathname, "..");
const PUBLIC_LDRAW = path.join(ROOT, "public", "ldraw");
const TEMP_DIR = path.join(ROOT, ".ldraw-temp");
const COMPLETE_ZIP = path.join(TEMP_DIR, "complete.zip");
const EXTRACTED_DIR = path.join(TEMP_DIR, "ldraw");

// Curated list of ~150 most common LEGO parts
// Sources: Brick Architect, Rebrickable frequency analysis
const CURATED_PARTS: Record<string, string> = {
  // === BRICKS ===
  "3005": "Brick 1 x 1",
  "3004": "Brick 1 x 2",
  "3622": "Brick 1 x 3",
  "3010": "Brick 1 x 4",
  "3009": "Brick 1 x 6",
  "3008": "Brick 1 x 8",
  "6111": "Brick 1 x 10",
  "3003": "Brick 2 x 2",
  "3002": "Brick 2 x 3",
  "3001": "Brick 2 x 4",
  "2456": "Brick 2 x 6",
  "3007": "Brick 2 x 8",
  "3006": "Brick 2 x 10",

  // === PLATES ===
  "3024": "Plate 1 x 1",
  "3023": "Plate 1 x 2",
  "3623": "Plate 1 x 3",
  "3710": "Plate 1 x 4",
  "3666": "Plate 1 x 6",
  "3460": "Plate 1 x 8",
  "4477": "Plate 1 x 10",
  "3022": "Plate 2 x 2",
  "3021": "Plate 2 x 3",
  "3020": "Plate 2 x 4",
  "3795": "Plate 2 x 6",
  "3034": "Plate 2 x 8",
  "3832": "Plate 2 x 10",
  "3031": "Plate 4 x 4",
  "3032": "Plate 4 x 6",
  "3035": "Plate 4 x 8",
  "3030": "Plate 4 x 10",
  "3958": "Plate 6 x 6",
  "3036": "Plate 6 x 8",
  "3033": "Plate 6 x 10",
  "92438": "Plate 8 x 16",

  // === TILES (smooth top) ===
  "3070b": "Tile 1 x 1",
  "3069b": "Tile 1 x 2",
  "63864": "Tile 1 x 3",
  "2431": "Tile 1 x 4",
  "6636": "Tile 1 x 6",
  "4162": "Tile 1 x 8",
  "3068b": "Tile 2 x 2",
  "87079": "Tile 2 x 4",
  "6934": "Tile 3 x 6", // 3 x 6 not standard, use what's available

  // === SLOPES ===
  "3040": "Slope Brick 45 2 x 1",
  "3039": "Slope Brick 45 2 x 2",
  "3038": "Slope Brick 45 2 x 3",
  "3037": "Slope Brick 45 2 x 4",
  "3298": "Slope Brick 33 3 x 2",
  "4286": "Slope Brick 33 3 x 1",
  "3678b": "Slope Brick 65 2 x 2 x 2",
  "3044": "Slope Brick 45 2 x 1 Double (inverted portion top)",
  "3660": "Slope Brick 45 2 x 2 Inverted",
  "3747": "Slope Brick 33 3 x 2 Inverted",
  "3665": "Slope Brick 45 2 x 1 Inverted",
  "3676": "Slope Brick 45 2 x 2 Inverted Double Convex",

  // === ROUND / CURVED ===
  "3062b": "Brick 1 x 1 Round",
  "3941": "Brick 2 x 2 Round",
  "6143": "Brick 2 x 2 Round",
  "4032": "Plate 2 x 2 Round",
  "85861": "Plate 1 x 1 Round",
  "6091": "Brick 2 x 1 x 1 & 1/3 with Curved Top",

  // === MODIFIED BRICKS ===
  "87087": "Brick 1 x 1 with Stud on Side",
  "4070": "Brick 1 x 1 with Headlight",
  "2877": "Brick 1 x 2 with Grille",
  "98283": "Brick 1 x 2 with Masonry Profile",
  "11211": "Brick 1 x 2 with 2 Studs on Side",
  "52107": "Brick 1 x 2 with Studs on Sides",

  // === MODIFIED PLATES ===
  "3794": "Plate 1 x 2 with 1 Stud",
  "15573": "Plate 1 x 2 with Groove (Jumper)",
  "48336": "Plate 1 x 2 with Handle on Side",
  "60478": "Plate 1 x 2 with Handle on End",
  "2540": "Plate 1 x 2 with Handle (Closed Ends)",
  "60470": "Plate 1 x 2 with 2 Clips (horizontal grip)",
  "63868": "Plate 1 x 2 with Clip on End (horizontal grip)",
  "4085": "Plate 1 x 1 with Clip Vertical",
  "4073": "Plate 1 x 1 Round",

  // === WEDGE PLATES ===
  "43722": "Wedge Plate 3 x 2 Left",
  "43723": "Wedge Plate 3 x 2 Right",

  // === BRACKETS / ANGLE PLATES ===
  "44728": "Bracket 1 x 2 - 2 x 2",
  "99781": "Bracket 1 x 2 - 1 x 2",

  // === ARCHES ===
  "3659": "Arch 1 x 4",
  "6182": "Arch 1 x 4 x 2",
  "6183": "Arch 1 x 6 x 2",

  // === WINDOWS / DOORS ===
  "3853": "Window 1 x 4 x 3",
  "60596": "Door Frame 1 x 4 x 6",
  "60616": "Door 1 x 4 x 6 with Stud Handle",
  "60623": "Door 1 x 4 x 3 with Glass for 60596",
  "60594": "Window 1 x 2 x 3",
  "86209": "Window 1 x 2 x 3 Pane",

  // === BASEPLATES ===
  "3811": "Baseplate 32 x 32",
  "4186": "Baseplate 48 x 48",

  // === TECHNIC ===
  "3713": "Technic Bush",
  "32316": "Technic Beam 5",
  "32524": "Technic Beam 7",
  "32526": "Technic Beam 3 x 5 L-Shape",
  "3706": "Technic Axle 6",
  "3707": "Technic Axle 8",
  "3749": "Technic Axle Pin",
  "2780": "Technic Pin with Friction",
  "43093": "Technic Axle Pin with Friction",
  "6536": "Technic Axle Joiner Perpendicular",

  // === HINGES ===
  "3149": "Hinge Plate 2 x 5",
  "44301": "Hinge Plate 1 x 2 Locking with Finger on End",
  "44302": "Hinge Plate 1 x 2 Locking with Finger on Top",

  // === CYLINDERS / CONES ===
  "6222": "Brick 4 x 4 Round with Holes",
  "3942": "Cone 2 x 2 x 2",
  "85080": "Cylinder 2 x 2 x 2",

  // === FENCES / BARS ===
  "3633": "Fence 1 x 4 x 1",
  "30136": "Fence 1 x 4 x 2",
  "3185": "Fence 1 x 4 x 2",

  // === CHEESE SLOPES ===
  "54200": "Slope Brick 31 1 x 1 x 2/3 (Cheese)",
  "85984": "Slope Brick 31 1 x 2 x 2/3",

  // === INGOTS / SMALL PARTS ===
  "99563": "Ingot / Bar 1L (Ingot)",
  "6141": "Plate 1 x 1 Round",

  // === PANEL ===
  "4215": "Panel 1 x 4 x 3",
  "87544": "Panel 1 x 2 x 3 with Side Supports",

  // === Additional common parts ===
  "2357": "Brick 2 x 2 Corner",
  "2420": "Plate 2 x 2 Corner",
  "6231": "Panel 1 x 1 x 1 Corner",
  "3070a": "Tile 1 x 1 (without groove)",
  "3069a": "Tile 1 x 2 (without groove)",
  "3068a": "Tile 2 x 2 (without groove)",
  "3685": "Slope Brick 75 2 x 2 x 3",
  "3684": "Slope Brick 75 2 x 2 x 3 Inverted",
  "3245b": "Brick 1 x 2 x 2",
  "2454": "Brick 1 x 2 x 5",
  "3754": "Brick 1 x 6 x 5",
  "3046": "Slope Brick 45 2 x 2 Double",
  "3048": "Slope Brick 45 1 x 2 Triple",
  "4460": "Slope Brick 75 2 x 1 x 3",
  "4599": "Tap 1 x 1",
  "30414": "Brick 1 x 4 with Studs on Side",
  "2412b": "Tile 1 x 2 Grille with Bottom Groove",
  "4162p01": "Tile 1 x 8",
  "3741": "Plate 2 x 2 with Towball Socket",
  "2476": "Plate 2 x 2 with Pin on Bottom",
};

async function main() {
  console.log("=== LDraw Parts Library Curation ===\n");

  // Step 1: Download if not already present
  if (!fs.existsSync(EXTRACTED_DIR)) {
    console.log("Downloading LDraw complete library...");
    fs.mkdirSync(TEMP_DIR, { recursive: true });

    if (!fs.existsSync(COMPLETE_ZIP)) {
      execSync(
        `curl -L --max-time 120 -o "${COMPLETE_ZIP}" "https://library.ldraw.org/library/updates/complete.zip"`,
        { stdio: "inherit" }
      );
    }

    console.log("Extracting library...");
    execSync(`unzip -q -o "${COMPLETE_ZIP}" -d "${TEMP_DIR}"`, {
      stdio: "inherit",
    });
    console.log("Extraction complete.\n");
  } else {
    console.log("Using cached LDraw library.\n");
  }

  // Find the actual ldraw directory (may be nested)
  let ldrawRoot = EXTRACTED_DIR;
  if (!fs.existsSync(path.join(ldrawRoot, "parts"))) {
    // Try common nested paths
    const candidates = ["ldraw", "LDraw", "complete", "library"];
    for (const c of candidates) {
      const candidate = path.join(TEMP_DIR, c);
      if (
        fs.existsSync(candidate) &&
        fs.existsSync(path.join(candidate, "parts"))
      ) {
        ldrawRoot = candidate;
        break;
      }
    }
  }

  if (!fs.existsSync(path.join(ldrawRoot, "parts"))) {
    // List what's actually in temp to debug
    const tempContents = fs.readdirSync(TEMP_DIR);
    console.error(
      "Could not find parts/ directory. Temp contents:",
      tempContents
    );
    process.exit(1);
  }

  console.log(`LDraw root: ${ldrawRoot}`);
  const partsDir = path.join(ldrawRoot, "parts");
  const primitivesDir = path.join(ldrawRoot, "p");

  // Step 2: Copy LDConfig.ldr
  const ldconfigSrc = path.join(ldrawRoot, "LDConfig.ldr");
  const ldconfigDst = path.join(PUBLIC_LDRAW, "LDConfig.ldr");
  if (fs.existsSync(ldconfigSrc)) {
    fs.copyFileSync(ldconfigSrc, ldconfigDst);
    console.log("Copied LDConfig.ldr");
  } else {
    console.error("WARNING: LDConfig.ldr not found at", ldconfigSrc);
  }

  // Step 3: Copy curated parts
  const outputPartsDir = path.join(PUBLIC_LDRAW, "parts");
  fs.mkdirSync(outputPartsDir, { recursive: true });

  let copiedCount = 0;
  let missingCount = 0;
  const manifest: Array<{
    partId: string;
    fileName: string;
    description: string;
  }> = [];

  for (const [partId, description] of Object.entries(CURATED_PARTS)) {
    const fileName = `${partId}.dat`;
    const srcFile = path.join(partsDir, fileName);

    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(outputPartsDir, fileName));
      manifest.push({ partId, fileName, description });
      copiedCount++;
    } else {
      // Try lowercase
      const fileNameLower = fileName.toLowerCase();
      const srcFileLower = path.join(partsDir, fileNameLower);
      if (fs.existsSync(srcFileLower)) {
        fs.copyFileSync(srcFileLower, path.join(outputPartsDir, fileNameLower));
        manifest.push({
          partId,
          fileName: fileNameLower,
          description,
        });
        copiedCount++;
      } else {
        // Try with 's' subfolder (LDraw convention for sub-parts)
        console.warn(`  Missing part: ${fileName} (${description})`);
        missingCount++;
      }
    }
  }

  // Also copy any .dat files referenced by our parts (sub-parts in parts/s/)
  const subPartsDir = path.join(partsDir, "s");
  const outputSubPartsDir = path.join(outputPartsDir, "s");
  if (fs.existsSync(subPartsDir)) {
    fs.mkdirSync(outputSubPartsDir, { recursive: true });

    // Read all copied part files and find sub-part references
    const subPartRefs = new Set<string>();
    for (const file of fs.readdirSync(outputPartsDir)) {
      if (!file.endsWith(".dat")) continue;
      const content = fs.readFileSync(
        path.join(outputPartsDir, file),
        "utf-8"
      );
      // LDraw type 1 lines reference sub-parts: 1 <color> <transform> <filename>
      for (const line of content.split("\n")) {
        const trimmed = line.trim();
        if (trimmed.startsWith("1 ")) {
          const parts = trimmed.split(/\s+/);
          if (parts.length >= 15) {
            const ref = parts[14];
            if (ref.startsWith("s\\") || ref.startsWith("s/")) {
              subPartRefs.add(ref.replace("s\\", "").replace("s/", ""));
            }
          }
        }
      }
    }

    let subCopied = 0;
    for (const subPart of subPartRefs) {
      const src = path.join(subPartsDir, subPart);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(outputSubPartsDir, subPart));
        subCopied++;
      }
    }
    console.log(`Copied ${subCopied} sub-parts to parts/s/`);
  }

  console.log(
    `\nCopied ${copiedCount} parts, ${missingCount} not found in library.`
  );

  // Step 4: Copy primitives directory (entire p/ directory)
  const outputPrimDir = path.join(PUBLIC_LDRAW, "p");
  if (fs.existsSync(primitivesDir)) {
    console.log("Copying primitives directory...");
    copyDirRecursive(primitivesDir, outputPrimDir);
    const primCount = countFiles(outputPrimDir, ".dat");
    console.log(`Copied ${primCount} primitive files.`);
  } else {
    console.error("WARNING: Primitives directory not found at", primitivesDir);
  }

  // Step 5: Generate parts manifest
  const manifestPath = path.join(PUBLIC_LDRAW, "parts-manifest.json");
  manifest.sort((a, b) => a.partId.localeCompare(b.partId, undefined, { numeric: true }));
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(
    `\nGenerated parts-manifest.json with ${manifest.length} entries.`
  );

  // Step 6: Copy demo models from scripts/ldraw-models/
  const modelsSourceDir = path.join(ROOT, "scripts", "ldraw-models");
  const modelsOutputDir = path.join(PUBLIC_LDRAW, "models");
  if (fs.existsSync(modelsSourceDir)) {
    fs.mkdirSync(modelsOutputDir, { recursive: true });
    let modelsCopied = 0;
    for (const file of fs.readdirSync(modelsSourceDir)) {
      if (file.endsWith(".ldr") || file.endsWith(".mpd")) {
        fs.copyFileSync(
          path.join(modelsSourceDir, file),
          path.join(modelsOutputDir, file)
        );
        modelsCopied++;
      }
    }
    console.log(`\nCopied ${modelsCopied} demo model(s) to models/`);
  }

  // Step 7: Summary
  console.log("\n=== Summary ===");
  console.log(`LDConfig.ldr: ${fs.existsSync(ldconfigDst) ? "OK" : "MISSING"}`);
  console.log(`Parts: ${copiedCount} files`);
  console.log(`Primitives: ${countFiles(outputPrimDir, ".dat")} files`);
  console.log(`Manifest: ${manifest.length} entries`);
  console.log(`Output: ${PUBLIC_LDRAW}`);
  console.log("\nDone!");
}

function copyDirRecursive(src: string, dst: string): void {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function countFiles(dir: string, ext: string): number {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      count += countFiles(path.join(dir, entry.name), ext);
    } else if (entry.name.endsWith(ext)) {
      count++;
    }
  }
  return count;
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
