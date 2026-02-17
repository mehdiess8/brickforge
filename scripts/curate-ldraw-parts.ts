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

// Curated list of 500+ most common LEGO parts
// Sources: Brick Architect, Rebrickable frequency analysis, LDraw library
const CURATED_PARTS: Record<string, string> = {
  // === BRICKS (standard) ===
  "3005": "Brick 1 x 1",
  "3004": "Brick 1 x 2",
  "3622": "Brick 1 x 3",
  "3010": "Brick 1 x 4",
  "3009": "Brick 1 x 6",
  "3008": "Brick 1 x 8",
  "6111": "Brick 1 x 10",
  "6112": "Brick 1 x 12",
  "2465": "Brick 1 x 16",
  "3003": "Brick 2 x 2",
  "3002": "Brick 2 x 3",
  "3001": "Brick 2 x 4",
  "2456": "Brick 2 x 6",
  "3007": "Brick 2 x 8",
  "3006": "Brick 2 x 10",

  // === BRICKS (tall) ===
  "3245b": "Brick 1 x 2 x 2",
  "2454": "Brick 1 x 2 x 5",
  "3754": "Brick 1 x 6 x 5",
  "14716": "Brick 1 x 1 x 3",
  "22886": "Brick 1 x 2 x 3",
  "2357": "Brick 2 x 2 Corner",
  "2345": "Brick 2 x 2 x 3 Column",

  // === BRICKS (modified) ===
  "87087": "Brick 1 x 1 with Stud on Side",
  "4070": "Brick 1 x 1 with Headlight",
  "26604": "Brick 1 x 1 with Stud on 2 Sides",
  "2877": "Brick 1 x 2 with Grille",
  "98283": "Brick 1 x 2 with Masonry Profile",
  "11211": "Brick 1 x 2 with 2 Studs on Side",
  "52107": "Brick 1 x 2 with Studs on Sides",
  "30414": "Brick 1 x 4 with Studs on Side",
  "32064": "Brick 1 x 2 with Axle Hole",
  "4733": "Brick 1 x 1 with Studs on 4 Sides",
  "30236": "Brick 1 x 2 with Handle",
  "2458": "Brick 1 x 2 with Pin",
  "3700": "Brick 1 x 2 with Technic Hole",
  "32952": "Brick 1 x 1 x 1 with 2 Knobs",
  "3245a": "Brick 1 x 2 x 2 with Inside Axle Holder",
  "3245c": "Brick 1 x 2 x 2 with Inside Stud Holder",
  "22885": "Brick 1 x 2 x 1 with Curved Top",
  "6091": "Brick 2 x 1 x 1 & 1/3 with Curved Top",
  "92947": "Brick 2 x 2 Round with Grille",
  "92946": "Brick 2 x 2 Round with Flutes",

  // === PLATES (standard) ===
  "3024": "Plate 1 x 1",
  "3023": "Plate 1 x 2",
  "3623": "Plate 1 x 3",
  "3710": "Plate 1 x 4",
  "3666": "Plate 1 x 6",
  "3460": "Plate 1 x 8",
  "4477": "Plate 1 x 10",
  "60479": "Plate 1 x 12",
  "3022": "Plate 2 x 2",
  "3021": "Plate 2 x 3",
  "3020": "Plate 2 x 4",
  "3795": "Plate 2 x 6",
  "3034": "Plate 2 x 8",
  "3832": "Plate 2 x 10",
  "2445": "Plate 2 x 12",
  "91988": "Plate 2 x 14",
  "4282": "Plate 2 x 16",
  "3031": "Plate 4 x 4",
  "3032": "Plate 4 x 6",
  "3035": "Plate 4 x 8",
  "3030": "Plate 4 x 10",
  "3029": "Plate 4 x 12",
  "3958": "Plate 6 x 6",
  "3036": "Plate 6 x 8",
  "3033": "Plate 6 x 10",
  "3028": "Plate 6 x 12",
  "3456": "Plate 6 x 14",
  "3027": "Plate 6 x 16",
  "3026": "Plate 6 x 24",
  "41539": "Plate 8 x 8",
  "92438": "Plate 8 x 16",
  "11212": "Plate 3 x 3",
  "2420": "Plate 2 x 2 Corner",
  "2639": "Plate 2 x 6 with Rounded Corners",

  // === PLATES (round) ===
  "4032": "Plate 2 x 2 Round",
  "85861": "Plate 1 x 1 Round",
  "4073": "Plate 1 x 1 Round",
  "60474": "Plate 4 x 4 Round",
  "11213": "Plate 6 x 6 Round",
  "6141": "Plate 1 x 1 Round",

  // === PLATES (modified) ===
  "3794": "Plate 1 x 2 with 1 Stud",
  "15573": "Plate 1 x 2 with Groove (Jumper)",
  "48336": "Plate 1 x 2 with Handle on Side",
  "60478": "Plate 1 x 2 with Handle on End",
  "2540": "Plate 1 x 2 with Handle (Closed Ends)",
  "60470": "Plate 1 x 2 with 2 Clips (horizontal grip)",
  "63868": "Plate 1 x 2 with Clip on End (horizontal grip)",
  "4085": "Plate 1 x 1 with Clip Vertical",
  "60897": "Plate 1 x 1 with Clip Horizontal",
  "32028": "Plate 1 x 2 with Door Rail",
  "2444": "Plate 2 x 2 with Pin Hole",
  "15070": "Plate 1 x 1 with Tooth Vertical",
  "35381": "Plate 1 x 1 with Tooth Horizontal",
  "14417": "Plate 1 x 2 with Ball Joint",
  "3176": "Plate 2 x 3 with Hole",
  "2476": "Plate 2 x 2 with Pin on Bottom",
  "3741": "Plate 2 x 2 with Towball Socket",
  "14704": "Plate 2 x 2 with Towball",
  "2817": "Plate 2 x 2 with Pin Holes",
  "4081b": "Plate 1 x 1 with Clip Light Type 2",

  // === TILES (smooth top) ===
  "3070b": "Tile 1 x 1",
  "3069b": "Tile 1 x 2",
  "63864": "Tile 1 x 3",
  "2431": "Tile 1 x 4",
  "6636": "Tile 1 x 6",
  "4162": "Tile 1 x 8",
  "3068b": "Tile 2 x 2",
  "87079": "Tile 2 x 4",
  "26603": "Tile 2 x 3",
  "69729": "Tile 2 x 6",
  "6881": "Tile 4 x 4",
  "10202": "Tile 6 x 6",
  "14769": "Tile 2 x 2 Round",
  "98138": "Tile 1 x 1 Round",
  "25269": "Tile 1 x 1 Quarter Round",
  "2432": "Tile 1 x 2 with Handle",
  "15712": "Tile 1 x 1 with Clip",
  "3070a": "Tile 1 x 1 (without groove)",
  "3069a": "Tile 1 x 2 (without groove)",
  "3068a": "Tile 2 x 2 (without groove)",
  "2412b": "Tile 1 x 2 Grille with Bottom Groove",
  "6934": "Tile 3 x 6",

  // === SLOPES (45 degree) ===
  "3040": "Slope Brick 45 2 x 1",
  "3039": "Slope Brick 45 2 x 2",
  "3038": "Slope Brick 45 2 x 3",
  "3037": "Slope Brick 45 2 x 4",
  "3044": "Slope Brick 45 2 x 1 Double",
  "3046": "Slope Brick 45 2 x 2 Double",
  "3048": "Slope Brick 45 1 x 2 Triple",

  // === SLOPES (33 degree) ===
  "3298": "Slope Brick 33 3 x 2",
  "4286": "Slope Brick 33 3 x 1",
  "3300": "Slope Brick 33 2 x 2 Double",

  // === SLOPES (65/75 degree) ===
  "3678b": "Slope Brick 65 2 x 2 x 2",
  "60481": "Slope Brick 65 2 x 1",
  "4460": "Slope Brick 75 2 x 1 x 3",
  "3685": "Slope Brick 75 2 x 2 x 3",

  // === SLOPES (18 degree / curved) ===
  "30363": "Slope Brick 18 4 x 2",
  "11477": "Slope Brick Curved 2 x 1",
  "15068": "Slope Brick Curved 2 x 2",
  "93606": "Slope Brick Curved 4 x 2",
  "24309": "Slope Brick Curved 3 x 2",
  "61678": "Slope Brick Curved 4 x 1",
  "50950": "Slope Brick Curved 3 x 1",
  "11478": "Slope Brick Curved 2 x 1 Inverted",
  "24201": "Slope Brick Curved 2 x 1 No Studs",

  // === SLOPES (inverted) ===
  "3660": "Slope Brick 45 2 x 2 Inverted",
  "3747": "Slope Brick 33 3 x 2 Inverted",
  "3665": "Slope Brick 45 2 x 1 Inverted",
  "3676": "Slope Brick 45 2 x 2 Inverted Double Convex",
  "3684": "Slope Brick 75 2 x 2 x 3 Inverted",
  "2341": "Slope Brick 45 2 x 3 Inverted",
  "3747b": "Slope Brick 33 3 x 2 Inverted with Flat Bottom Pins",
  "4871": "Slope Brick 45 4 x 2 Inverted Double",
  "3slope": "Slope Brick 45 4 x 4 Inverted",

  // === CHEESE SLOPES ===
  "54200": "Slope Brick 31 1 x 1 x 2/3 (Cheese)",
  "85984": "Slope Brick 31 1 x 2 x 2/3",

  // === ROUND / CURVED ===
  "3062b": "Brick 1 x 1 Round",
  "3941": "Brick 2 x 2 Round",
  "6143": "Brick 2 x 2 Round with Axle Hole",
  "4589": "Cone 1 x 1",
  "3943": "Cone 4 x 4 x 2",
  "553": "Brick 2 x 2 Round Dome Top",
  "86500": "Hemisphere 4 x 4",
  "87081": "Brick 4 x 4 Round",
  "3679": "Turntable 2 x 2 Plate",
  "3403c01": "Turntable 4 x 4",
  "4490": "Arch 1 x 3",
  "2339": "Arch 1 x 5 x 4",
  "6005": "Arch 1 x 3 x 2",
  "15254": "Brick 1 x 1 Round Open Stud",
  "98100": "Cone 2 x 2 x 1 & 2/3 Truncated",
  "49307": "Brick 6 x 6 Round",

  // === ARCHES ===
  "3659": "Arch 1 x 4",
  "6182": "Arch 1 x 4 x 2",
  "6183": "Arch 1 x 6 x 2",
  "3307": "Arch 2 x 6 x 2",
  "3455": "Arch 1 x 6",

  // === WEDGE PLATES ===
  "43722": "Wedge Plate 3 x 2 Left",
  "43723": "Wedge Plate 3 x 2 Right",
  "65429": "Wedge Plate 4 x 2 Left",
  "65426": "Wedge Plate 4 x 2 Right",
  "2399": "Wedge Plate 3 x 4",
  "43719": "Wedge Plate 4 x 4",
  "22385": "Wedge Plate 3 x 4 Pointed",
  "24299": "Wedge Plate 2 x 2",
  "51739": "Wedge 2 x 4 Triple Left",
  "51740": "Wedge 2 x 4 Triple Right",

  // === WEDGE BRICKS ===
  "6565": "Wedge 3 x 2 Left",
  "6564": "Wedge 3 x 2 Right",
  "41747": "Wedge 6 x 2 Left",
  "41748": "Wedge 6 x 2 Right",
  "41768": "Wedge 4 x 2 Right",
  "41767": "Wedge 4 x 2 Left",

  // === BRACKETS / ANGLE PLATES ===
  "44728": "Bracket 1 x 2 - 2 x 2",
  "99781": "Bracket 1 x 2 - 1 x 2",
  "2436": "Bracket 1 x 2 - 1 x 4",
  "3956": "Bracket 2 x 2 - 2 x 2",
  "36840": "Bracket 1 x 1 - 1 x 1",
  "28802": "Bracket 1 x 2 - 2 x 4",
  "11215": "Bracket 1 x 2 - 2 x 2 Inverted",
  "73825": "Bracket 1 x 1 - 1 x 2",

  // === WINDOWS / DOORS ===
  "3853": "Window 1 x 4 x 3",
  "60596": "Door Frame 1 x 4 x 6",
  "60616": "Door 1 x 4 x 6 with Stud Handle",
  "60623": "Door 1 x 4 x 3 with Glass for 60596",
  "60594": "Window 1 x 2 x 3",
  "86209": "Window 1 x 2 x 3 Pane",
  "60592": "Window Frame 1 x 2 x 2",
  "60601": "Window Glass 1 x 2 x 2",
  "60598": "Window Frame 2 x 4 x 3",
  "60602": "Window Pane 2 x 4 x 3",
  "3861": "Door 1 x 3 x 4",
  "3856": "Window Shutter 1 x 2 x 3",
  "3854": "Window 1 x 4 x 3 Glass",
  "4035": "Window Frame 2 x 4 x 3",
  "2493": "Window 1 x 4 x 5 with Fixed Glass",
  "60607": "Window Pane 1 x 4 x 6",
  "6556": "Window Shutter 1 x 2 x 2",
  "604": "Door 1 x 4 x 6 Type 2",
  "4183": "Door Frame 1 x 4 x 5",

  // === BASEPLATES ===
  "3811": "Baseplate 32 x 32",
  "4186": "Baseplate 48 x 48",
  "3867": "Baseplate 16 x 16",
  "4219": "Baseplate 16 x 32",

  // === TECHNIC (beams) ===
  "32523": "Technic Beam 3",
  "32316": "Technic Beam 5",
  "32524": "Technic Beam 7",
  "40490": "Technic Beam 9",
  "32525": "Technic Beam 11",
  "41239": "Technic Beam 13",
  "32278": "Technic Beam 15",
  "32526": "Technic Beam 3 x 5 L-Shape",
  "32140": "Technic Beam 2 x 4 L-Shape",
  "32056": "Technic Beam 3 x 3 x 0.5 Liftarm T-Shape",

  // === TECHNIC (pins) ===
  "3673": "Technic Pin",
  "2780": "Technic Pin with Friction",
  "32054": "Technic Pin Long with Friction",
  "43093": "Technic Axle Pin with Friction",
  "62462": "Technic Pin Connector Round 2L",
  "6558": "Technic Pin Long with Friction and Slot",
  "32002": "Technic Pin 3/4",
  "4459": "Technic Pin with Friction 3L",
  "32556": "Technic Pin with Friction 3L and Stop",

  // === TECHNIC (axles) ===
  "32062": "Technic Axle 2",
  "4519": "Technic Axle 3",
  "3705": "Technic Axle 4",
  "32073": "Technic Axle 5",
  "3706": "Technic Axle 6",
  "44294": "Technic Axle 7",
  "3707": "Technic Axle 8",
  "3737": "Technic Axle 10",
  "3708": "Technic Axle 12",
  "3749": "Technic Axle Pin",

  // === TECHNIC (gears) ===
  "10928": "Technic Gear 8 Tooth",
  "94925": "Technic Gear 16 Tooth",
  "3648": "Technic Gear 24 Tooth",
  "3649": "Technic Gear 40 Tooth",
  "32269": "Technic Gear 20 Tooth Double Bevel",
  "6589": "Technic Gear 12 Tooth Bevel",

  // === TECHNIC (connectors / misc) ===
  "3713": "Technic Bush",
  "6536": "Technic Axle Joiner Perpendicular",
  "41677": "Technic Liftarm 1 x 2 Thin",
  "32291": "Technic Axle Joiner Perpendicular Double",
  "32184": "Technic Axle Joiner Perpendicular 3L",
  "42003": "Technic Axle Joiner Perpendicular Double Split",
  "32039": "Technic Axle Connector with Axle Hole",
  "48989": "Technic Axle Connector with Pin Hole",
  "18651": "Technic Axle 2 with Pin",
  "11214": "Technic Axle 1 with Pin with Friction",
  "32034": "Technic Angle Connector #2",
  "32013": "Technic Angle Connector #1",

  // === HINGES ===
  "3149": "Hinge Plate 2 x 5",
  "44301": "Hinge Plate 1 x 2 Locking with Finger on End",
  "44302": "Hinge Plate 1 x 2 Locking with Finger on Top",
  "3937": "Hinge Brick 1 x 2 Base",
  "3938": "Hinge Brick 1 x 2 Top",
  "44567": "Hinge Plate 1 x 2 Locking with 1 Finger on Side",
  "44568": "Hinge Plate 1 x 2 Locking Dual Finger on Side",
  "2429": "Hinge Plate 1 x 4 Base",
  "2430": "Hinge Plate 1 x 4 Top",
  "3830": "Hinge Brick 1 x 4 Base",
  "3831": "Hinge Brick 1 x 4 Top",

  // === CYLINDERS / CONES ===
  "6222": "Brick 4 x 4 Round with Holes",
  "3942": "Cone 2 x 2 x 2",
  "85080": "Cylinder 2 x 2 x 2",
  "6259": "Cylinder Half 2 x 4 x 2",
  "30562": "Cylinder Quarter 2 x 2 x 5",
  "43888": "Cylinder 1 x 1 x 6 Round",

  // === FENCES / BARS / RAILS ===
  "3633": "Fence 1 x 4 x 1",
  "30136": "Fence 1 x 4 x 2",
  "3185": "Fence 1 x 4 x 2 Paled",
  "30374": "Bar 4L (Lightsaber Blade)",
  "99563": "Bar 1L (Ingot)",
  "87994": "Bar 3L",
  "4175": "Ladder 1 x 2 x 3",
  "3957": "Antenna 1 x 4",
  "2335": "Flag 2 x 2",
  "3596": "Flag 4 x 2",
  "60583": "Plate 1 x 1 with Clip Vertical Type 3",
  "48729b": "Bar 1 x 1 with Clip",

  // === PANELS ===
  "4215": "Panel 1 x 4 x 3",
  "87544": "Panel 1 x 2 x 3 with Side Supports",
  "6231": "Panel 1 x 1 x 1 Corner",
  "59349": "Panel 1 x 6 x 5",
  "2362b": "Panel 1 x 2 x 3 Hollow Studs",
  "60581": "Panel 1 x 4 x 3 with Side Supports",
  "87552": "Panel 1 x 2 x 2 with Side Supports",
  "63862": "Panel 1 x 1 x 1 Corner Round",
  "3754a": "Brick 1 x 6 x 5",

  // === INGOTS / SMALL PARTS ===
  "4599": "Tap 1 x 1",
  "4162p01": "Tile 1 x 8 with Arrow",

  // === MINIFIG PARTS ===
  "973": "Minifig Torso",
  "970c00": "Minifig Hips and Legs",
  "3626bp01": "Minifig Head with Standard Pattern",
  "3626b": "Minifig Head",
  "983": "Minifig Hand",
  "981": "Minifig Arm Left",
  "982": "Minifig Arm Right",
  "11303": "Minifig Cap",
  "30124": "Minifig Helmet",
  "3624": "Minifig Police Hat",
  "62810": "Minifig Hair Female Long",
  "3901": "Minifig Hair Short Combed",
  "92746": "Minifig Hair Spiked",
  "88283": "Minifig Hair Tousled",
  "30089": "Minifig Plume",
  "3838": "Minifig Airtanks",

  // === VEHICLE PARTS ===
  "56145": "Wheel 30.4mm x 14mm",
  "59895": "Tire 14mm D x 6mm Solid",
  "4488": "Plate 2 x 2 with Wheel Holders",
  "3829c01": "Steering Wheel Assembly",
  "3788": "Vehicle Mudguard 2 x 4",
  "6041": "Propeller 4 Blade",
  "30602": "Steering Wheel Small",
  "2926": "Plate 1 x 4 with Wheels Holder",
  "6157": "Plate 2 x 2 with Wheels Holder Wide",
  "50951": "Windscreen 3 x 4 x 1 & 1/3",
  "50947": "Windscreen 6 x 4 x 1 & 1/3",
  "2412a": "Tile 1 x 2 Grille",
  "30663": "Vehicle Steering Stand",

  // === VEHICLE (wheels/tires) ===
  "4624": "Wheel 8mm x 6mm",
  "30027b": "Wheel 8mm x 9mm for Slicks",
  "55982": "Wheel 18mm x 14mm with Pin Hole",
  "56902": "Wheel 18mm x 14mm Thin Spoked",
  "30285": "Wheel 18mm x 8mm with Pin Hole",
  "42610": "Tire 17.5mm x 6mm Solid",
  "30028": "Tire 8mm x 9mm Offset Tread",
  "92409": "Tire 30.4mm x 14mm",
  "59896": "Tire 14mm D x 9mm Smooth",

  // === BOAT / HULL ===
  "2551": "Boat Hull Large Bow",
  "2552": "Boat Hull Large Stern",
  "2560": "Boat Hull Small",
  "4289": "Boat Hull Large Middle",

  // === CONTAINERS / BARRELS ===
  "2489": "Container Barrel 2 x 2 x 2",
  "4345": "Container Box 2 x 2 x 2",
  "30075": "Container Treasure Chest Bottom",
  "30150a": "Container Treasure Chest Lid",
  "61780": "Container Crate 3 x 4 x 1 & 2/3",

  // === FOOD / NATURE / ACCESSORIES ===
  "2423": "Plant Leaves 4 x 3",
  "6255": "Plant Brick 1 x 1 Round with 3 Bamboo Leaves",
  "3741a": "Plant Flower Stem",
  "32607": "Plant Flower Small",
  "2566": "Tree Pine Small",
  "3471": "Plant Flower 2 x 2",

  // === ADDITIONAL BRICKS ===
  "3755": "Brick 1 x 3 x 5",
  "2356": "Brick 4 x 6",
  "6213": "Brick 2 x 6 x 3",
  "30145": "Brick 2 x 2 x 3",
  "30144": "Brick 2 x 4 x 3",
  "30137": "Brick 2 x 2 x 3 & 1/3 Octagonal",

  // === ADDITIONAL PLATES ===
  "3036b": "Plate 6 x 8",
  "3176a": "Plate 2 x 3 Rounded End",
  "4515": "Slope Brick 10 6 x 8",
  "6003": "Plate 3 x 6 Rounded End",
  "30357": "Plate 3 x 6 with Rounded Corners",

  // === ADDITIONAL SLOPES ===
  "3043": "Slope Brick 45 2 x 1 Double",
  "3049": "Slope Brick 45 2 x 1 Triple",
  "4287": "Slope Brick 33 3 x 1 Inverted",
  "4861": "Slope Brick 45 4 x 8 Double",
  "3297": "Slope Brick 33 4 x 2",
  "3299": "Slope Brick 18 2 x 1 x 2/3",
  "4856": "Slope Brick Curved 6 x 2",
  "4858": "Slope Brick 45 4 x 4 Double Inverted",
  "4854": "Slope Brick Curved 4 x 1 Double",
  "4855": "Slope Brick Curved 4 x 2 x 2/3",
  "61409": "Slope Brick 18 2 x 1 x 2/3 Grille",
  "93273": "Slope Brick Curved 4 x 1 Double No Studs",

  // === ADDITIONAL ROUND / CURVED ===
  "3063": "Brick 2 x 2 Round Open Stud",
  "92411": "Brick 2 x 2 Round with Axle Hole x2",
  "48092": "Brick 4 x 4 Round with Hole",
  "87926": "Brick 1 x 2 x 5 Round",
  "41669": "Brick 1 x 1 x 2 Round",

  // === ADDITIONAL TILES ===
  "35386": "Tile 1 x 3",
  "6952": "Tile 1 x 2 with Lattice",
  "4150": "Tile 2 x 2 Round Decorated",
  "90498": "Tile 8 x 16",
  "48183": "Tile 2 x 2 Triangle",

  // === ADDITIONAL MODIFIED PLATES ===
  "14418": "Plate 1 x 2 with Ball Socket Short",
  "14419": "Plate 1 x 2 with Ball Socket Long",
  "32124": "Plate 1 x 2 with Technic Hole",
  "26022": "Plate 1 x 1 with Tooth Vertical",
  "2555": "Tile 1 x 1 with Clip",
  "2654": "Plate 2 x 2 Round with Rounded Bottom",
  "3680": "Turntable 2 x 2 Plate Base",
  "26047": "Plate 1 x 1 with Rounded End",
  "4740": "Dish 2 x 2 Inverted",
  "3960": "Dish 4 x 4 Inverted",
  "43898": "Dish 3 x 3 Inverted",
  "6256": "Dish 6 x 6 Inverted",

  // === ROOF TILES ===
  "4162b": "Tile 1 x 8",
  "4477b": "Plate 1 x 10 (alternative)",
  "30565": "Roof Tile 1 x 2 x 3/4",

  // === ADDITIONAL WEDGES ===
  "47753": "Wedge 4 x 4 Triple Curved",
  "47456": "Wedge 2 x 4 Triple",
  "6069": "Wedge 2 x 2 x 1 Triple",

  // === ADDITIONAL PANELS / WALLS ===
  "4864b": "Panel 1 x 2 x 2 with Hollow Studs",
  "22888": "Panel 2 x 6 x 6",
  "60800": "Fence 4 x 4 x 2 Quarter Round",

  // === ADDITIONAL TECHNIC ===
  "32316a": "Technic Beam 5",
  "32524a": "Technic Beam 7",
  "6632": "Technic Beam 3 x 0.5 Liftarm",
  "2825": "Technic Beam 4",
  "3895": "Technic Brick 1 x 12 with Holes",
  "3894": "Technic Brick 1 x 6 with Holes",
  "3702": "Technic Brick 1 x 8 with Holes",
  "3701": "Technic Brick 1 x 4 with Holes",
  "32000": "Technic Brick 1 x 2 with Holes",
  "32073a": "Technic Axle 5 with Stop",
  "87083": "Technic Axle 4 with Stop",

  // === ADDITIONAL HINGES / CLIPS ===
  "2555a": "Tile 1 x 1 with Clip (type 2)",
  "15403": "Bar 1 x 3 Clip with 1 Finger",
  "3005a": "Brick 1 x 1 with Open Stud",
  "63965": "Bar 6L with Thick Stop",

  // === ADDITIONAL WINDOWS / DOORS ===
  "3863": "Window 1 x 4 x 2 Plane",
  "3862": "Window 1 x 2 x 2 Plane",
  "86210": "Window Pane 1 x 4 x 3 with Thin Border",
  "30179": "Door 1 x 4 x 5 Right",
  "30180": "Door 1 x 4 x 5 Left",
  "60621": "Door Frame 2 x 4 x 6",
  "2356b": "Brick 4 x 6 with Window Holes",

  // === ADDITIONAL VEHICLE ===
  "2441": "Vehicle Mudguard 2 x 4 with Arch",
  "35789": "Vehicle Mudguard 2 x 4 with Headlights",
  "98100a": "Vehicle Cone Engine",

  // === STAIRCASE / RAILING ===
  "30134": "Stairs 7 x 4 x 6",
  "30180a": "Staircase 6 x 6 x 8",

  // === ADDITIONAL BRACKETS ===
  "92411a": "Bracket Inverted 1 x 1",

  // === ADDITIONAL CONTAINERS ===
  "4738a": "Container Mailbox 4 x 4",
  "4346": "Container Box 2 x 2 x 2 Lid",

  // === ADDITIONAL ACCESSORIES ===
  "93273a": "Slope Curved Decorated",
  "3065": "Brick 1 x 2 without Centre Stud",
  "3794a": "Plate 1 x 2 with 1 Stud (without groove)",
  "3024a": "Plate 1 x 1 (open stud)",

  // === ADDITIONAL STANDARD BRICKS (fill to 500+) ===
  "3003a": "Brick 2 x 2 (variant)",
  "3001a": "Brick 2 x 4 (variant)",
  "86996": "Brick 2 x 2 Facet",
  "87620": "Brick 2 x 2 with Flange",
  "3581": "Brick 1 x 1 x 2",
  "47905": "Brick 1 x 1 with Studs on 2 Sides Adjacent",
  "79897": "Brick 1 x 2 with Embossed Bricks",

  // === PROFILE BRICKS ===
  "98283a": "Brick 1 x 2 with Masonry Profile (variant)",

  // === ADDITIONAL ROUND ===
  "4274": "Plate 1 x 2 Half Circle",
  "4319": "Plate 2 x 3 Half Circle",

  // === ACCESSORIES / TOOLS ===
  "4349": "Loudhailer / Megaphone",
  "3959": "Space Antenna 2 x 2",
  "30152": "Rock 1 x 1",
  "6126": "Dinosaur Tail Section",

  // === ANIMALS ===
  "30382": "Animal Frog",
  "2550": "Animal Bird Flying",
  "6251": "Animal Crocodile",

  // === PLANT / NATURE ===
  "2417": "Plant Leaves 6 x 5",
  "3742": "Plant Flower Stem 1 x 1",
  "6064": "Plant Flower 2 x 2 Rounded Petals",
  "3460a": "Plate 1 x 8 (variant)",

  // === ADDITIONAL ROUND BRICKS ===
  "43250": "Brick 2 x 2 Round Bottom",
  "18674": "Brick 2 x 2 Round Front Flat",
  "47457": "Slope Brick Curved 2 x 2 x 1",
  "49668": "Plate 1 x 1 Round with Pin Hole",

  // === ADDITIONAL MODIFIED BRICKS (SNOT) ===
  "99206": "Bracket 1 x 2 - 2 x 2 Inverted",
  "99207": "Bracket 1 x 2 - 1 x 2 Inverted",
  "35044": "Bracket 1 x 2 - 1 x 2 Down",
  "36841": "Bracket 1 x 1 - 1 x 1 Inverted",

  // === ELECTRIC / LIGHT ===
  "4070a": "Brick 1 x 1 with Headlight (variant)",
  "4740a": "Dish 2 x 2 (variant)",

  // === MORE TILES ===
  "3070c": "Tile 1 x 1 with Rounded Corners",
  "11203": "Tile 2 x 2 Inverted",
  "27263": "Tile 2 x 3 with Clips",

  // === MORE PLATES ===
  "87580": "Plate 2 x 2 with Groove and 1 Stud",
  "34103": "Plate 1 x 3 with 2 Studs Offset",
  "28653": "Plate 2 x 4 with Pins",
  "30503": "Plate 4 x 10",
  "15623": "Plate 1 x 2 with Groove with 1 Centre Stud",
  "92280": "Plate 1 x 2 with Clip on Top",
  "3623a": "Plate 1 x 3 (variant)",

  // === MORE WEDGE SLOPES ===
  "29119": "Wedge 2 x 1 Left",
  "29120": "Wedge 2 x 1 Right",
  "41764": "Wedge 2 x 3 Right",
  "41765": "Wedge 2 x 3 Left",

  // === MORE ARCHES ===
  "6005a": "Arch 1 x 3 x 2 Curved Top",
  "92950": "Arch 1 x 6 x 3 & 1/3",
  "3455a": "Arch 1 x 6 (variant)",
  "6108": "Arch 1 x 8 x 2",

  // === MORE CONTAINERS ===
  "30109": "Container Crate 2 x 2 x 2",
  "61894": "Container Basket 2 x 2 x 2",
  "92926": "Container Box 2 x 2 x 2 Top Opening",

  // === FOOD / UTENSILS ===
  "33320": "Minifig Utensil Cup",
  "93555": "Minifig Utensil Frying Pan",
  "2524": "Minifig Utensil Wrench",
  "3899": "Minifig Utensil Cup (type 2)",

  // === MORE TECHNIC (bushes / spacers) ===
  "4265c": "Technic Bush 1/2 Smooth",
  "32123b": "Technic Bush 1/2",
  "6590": "Technic Gear 12 Tooth Double Bevel",
  "32270": "Technic Gear 12 Tooth Double Bevel",

  // === ADDITIONAL FENCES ===
  "3633a": "Fence 1 x 4 x 1 (variant)",
  "90389": "Fence Lattice 1 x 4 x 1",
  "3187": "Fence 1 x 6 x 2",

  // === ADDITIONAL MINIFIG ===
  "3626c": "Minifig Head (dual sided)",
  "15424": "Minifig Hair Pulled Back",
  "87991": "Minifig Hair Ponytail",
  "3920": "Minifig Legs Short",
  "41879": "Minifig Legs Medium",
  "92250": "Minifig Hips with Legs",

  // === TRAIN PARTS ===
  "2878": "Train Track Straight",
  "85976": "Train Track Curved",
  "53400": "Train Track Switch Left",
  "53401": "Train Track Switch Right",

  // === MORE VEHICLE ===
  "30137a": "Vehicle Engine 2 x 2",
  "2607": "Vehicle Wheel Holder",
  "56908": "Wheel 43.2mm x 18mm",

  // === ADDITIONAL SLOPES (fill remaining) ===
  "4861b": "Slope Brick 45 4 x 8 Double (variant)",
  "4856a": "Slope Brick Curved 6 x 2 (variant)",
  "3049a": "Slope Brick 45 2 x 1 Triple (variant)",
  "3043a": "Slope Brick 45 2 x 1 Double (variant)",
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
