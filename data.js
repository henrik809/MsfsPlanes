// Seed roster for MSFS 2024. This is a best-effort starting checklist, not an
// official/exhaustive list — edit, remove, or add entries freely from the app.
// "source" is a guess at where the aircraft comes from (Base Game / Deluxe /
// Premium Deluxe / DLC pack / Marketplace / Third-Party) and may be wrong for
// your specific edition — just correct it in the Edit panel.
//
// minRunwayFt, ifrEquipped, floatCapable and tags are also best-effort,
// informed by each aircraft's real-world capability rather than exact sim
// numbers — treat them as a reasonable starting point for the "Recommend"
// feature and correct them per-aircraft as you learn how yours actually flies.

const SEED_AIRCRAFT = [
  // --- General Aviation: Single Engine Piston ---
  { name: "Cessna 152", manufacturer: "Cessna", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1500, ifrEquipped: false, floatCapable: false, tags: ["Trainer"] },
  { name: "Cessna 172 Skyhawk G1000", manufacturer: "Cessna", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1400, ifrEquipped: true, floatCapable: false, tags: ["Trainer"] },
  { name: "Cessna 162 Skycatcher", manufacturer: "Cessna", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1600, ifrEquipped: false, floatCapable: false, tags: ["Trainer", "Light Sport"] },
  { name: "Cirrus SR22", manufacturer: "Cirrus", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1800, ifrEquipped: true, floatCapable: false, tags: ["Cross-Country"] },
  { name: "Diamond DA40 NG", manufacturer: "Diamond", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1500, ifrEquipped: true, floatCapable: false, tags: ["Trainer", "Cross-Country"] },
  { name: "Beechcraft Bonanza G36", manufacturer: "Beechcraft", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1900, ifrEquipped: true, floatCapable: false, tags: ["Cross-Country"] },
  { name: "Piper PA-28R Arrow III", manufacturer: "Piper", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1700, ifrEquipped: true, floatCapable: false, tags: ["Trainer", "Cross-Country"] },
  { name: "Vans RV-14", manufacturer: "Van's Aircraft", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1200, ifrEquipped: false, floatCapable: false, tags: ["Sport", "Aerobatic-Capable"] },
  { name: "ICON A5", manufacturer: "ICON Aircraft", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1000, ifrEquipped: false, floatCapable: true, tags: ["Sport", "Amphibious"] },
  { name: "Zlin Savage Cub", manufacturer: "Zlin Aviation", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 500, ifrEquipped: false, floatCapable: false, tags: ["Bush", "STOL", "Tailwheel"] },
  { name: "Pitts Special S-1S", manufacturer: "Aviat", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1200, ifrEquipped: false, floatCapable: false, tags: ["Aerobatic", "Tailwheel"] },
  { name: "Extra 330LT", manufacturer: "Extra Flugzeugbau", category: "GA Single", engineType: "Piston", source: "Base Game", minRunwayFt: 1500, ifrEquipped: false, floatCapable: false, tags: ["Aerobatic"] },
  { name: "WACO YMF", manufacturer: "WACO", category: "GA Single", engineType: "Piston", source: "Deluxe", minRunwayFt: 1500, ifrEquipped: false, floatCapable: false, tags: ["Vintage", "Tailwheel"] },
  { name: "Pipistrel Velis Electro", manufacturer: "Pipistrel", category: "GA Single", engineType: "Electric", source: "Base Game", minRunwayFt: 1300, ifrEquipped: false, floatCapable: false, tags: ["Trainer", "Electric"] },

  // --- General Aviation: Multi Engine Piston ---
  { name: "Piper PA-44 Seminole", manufacturer: "Piper", category: "GA Multi", engineType: "Piston", source: "Base Game", minRunwayFt: 2000, ifrEquipped: true, floatCapable: false, tags: ["Trainer", "Multi-Engine"] },
  { name: "Beechcraft Baron G58", manufacturer: "Beechcraft", category: "GA Multi", engineType: "Piston", source: "Base Game", minRunwayFt: 2200, ifrEquipped: true, floatCapable: false, tags: ["Cross-Country", "Multi-Engine"] },
  { name: "Diamond DA62", manufacturer: "Diamond", category: "GA Multi", engineType: "Piston", source: "Base Game", minRunwayFt: 2000, ifrEquipped: true, floatCapable: false, tags: ["Cross-Country", "Multi-Engine"] },

  // --- Turboprops ---
  { name: "TBM 930", manufacturer: "Daher", category: "Turboprop", engineType: "Turboprop", source: "Base Game", minRunwayFt: 2500, ifrEquipped: true, floatCapable: false, tags: ["Cross-Country", "High-Speed"] },
  { name: "Pilatus PC-6 Porter", manufacturer: "Pilatus", category: "Turboprop", engineType: "Turboprop", source: "Base Game", minRunwayFt: 600, ifrEquipped: false, floatCapable: false, tags: ["Bush", "STOL", "Tailwheel"] },
  { name: "Cessna 208B Grand Caravan EX", manufacturer: "Cessna", category: "Turboprop", engineType: "Turboprop", source: "Base Game", minRunwayFt: 1200, ifrEquipped: true, floatCapable: true, tags: ["Bush", "STOL", "Cargo"] },
  { name: "Beechcraft King Air 350i", manufacturer: "Beechcraft", category: "Turboprop", engineType: "Turboprop", source: "Base Game", minRunwayFt: 3000, ifrEquipped: true, floatCapable: false, tags: ["Cross-Country", "Business"] },
  { name: "De Havilland Canada DHC-6 Twin Otter", manufacturer: "De Havilland Canada", category: "Turboprop", engineType: "Turboprop", source: "Deluxe", minRunwayFt: 700, ifrEquipped: true, floatCapable: true, tags: ["Bush", "STOL", "Cargo"] },

  // --- Business / Regional Jets ---
  { name: "Cessna Citation Longitude", manufacturer: "Cessna", category: "Business Jet", engineType: "Jet", source: "Base Game", minRunwayFt: 3500, ifrEquipped: true, floatCapable: false, tags: ["Business", "Long-Haul"] },
  { name: "Cessna Citation CJ4", manufacturer: "Cessna", category: "Business Jet", engineType: "Jet", source: "Premium Deluxe", minRunwayFt: 3200, ifrEquipped: true, floatCapable: false, tags: ["Business"] },
  { name: "Bombardier CRJ 550/700", manufacturer: "Bombardier", category: "Regional Jet", engineType: "Jet", source: "Premium Deluxe", minRunwayFt: 5000, ifrEquipped: true, floatCapable: false, tags: ["Regional", "Airline Ops"] },

  // --- Airliners ---
  { name: "Airbus A320neo", manufacturer: "Airbus", category: "Airliner", engineType: "Jet", source: "Base Game", minRunwayFt: 6000, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul"] },
  { name: "Airbus A321neo", manufacturer: "Airbus", category: "Airliner", engineType: "Jet", source: "Deluxe", minRunwayFt: 6500, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul"] },
  { name: "Airbus A330-900neo", manufacturer: "Airbus", category: "Airliner", engineType: "Jet", source: "Premium Deluxe", minRunwayFt: 8000, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul"] },
  { name: "Airbus A310", manufacturer: "Airbus", category: "Airliner", engineType: "Jet", source: "Local Legends DLC", minRunwayFt: 7500, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul", "Vintage"] },
  { name: "Boeing 737-800", manufacturer: "Boeing", category: "Airliner", engineType: "Jet", source: "Base Game", minRunwayFt: 6000, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul"] },
  { name: "Boeing 787-10 Dreamliner", manufacturer: "Boeing", category: "Airliner", engineType: "Jet", source: "Base Game", minRunwayFt: 8000, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul"] },
  { name: "Boeing 747-8i", manufacturer: "Boeing", category: "Airliner", engineType: "Jet", source: "Premium Deluxe", minRunwayFt: 9000, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul"] },
  { name: "McDonnell Douglas MD-11", manufacturer: "McDonnell Douglas", category: "Airliner", engineType: "Jet", source: "Local Legends DLC", minRunwayFt: 8500, ifrEquipped: true, floatCapable: false, tags: ["Airline Ops", "Long-Haul", "Vintage"] },
  { name: "Douglas DC-3", manufacturer: "Douglas", category: "Airliner", engineType: "Piston", source: "Deluxe", minRunwayFt: 2500, ifrEquipped: false, floatCapable: false, tags: ["Vintage", "Tailwheel", "Cargo"] },
  { name: "Junkers Ju 52/3m", manufacturer: "Junkers", category: "Airliner", engineType: "Piston", source: "Local Legends DLC", minRunwayFt: 2000, ifrEquipped: false, floatCapable: false, tags: ["Vintage", "Tailwheel"] },

  // --- Helicopters ---
  { name: "Robinson R44", manufacturer: "Robinson", category: "Helicopter", engineType: "Piston", source: "Base Game", minRunwayFt: 0, ifrEquipped: false, floatCapable: false, tags: ["Helicopter", "Sightseeing"] },
  { name: "Bell 407", manufacturer: "Bell", category: "Helicopter", engineType: "Turboshaft", source: "Base Game", minRunwayFt: 0, ifrEquipped: false, floatCapable: false, tags: ["Helicopter", "Utility"] },
  { name: "Airbus H145", manufacturer: "Airbus Helicopters", category: "Helicopter", engineType: "Turboshaft", source: "Base Game", minRunwayFt: 0, ifrEquipped: true, floatCapable: false, tags: ["Helicopter", "EMS/Utility"] },
  { name: "Guimbal Cabri G2", manufacturer: "Guimbal", category: "Helicopter", engineType: "Piston", source: "Base Game", minRunwayFt: 0, ifrEquipped: false, floatCapable: false, tags: ["Helicopter", "Trainer"] },

  // --- eVTOL / Special ---
  { name: "Volocopter VoloCity", manufacturer: "Volocopter", category: "eVTOL", engineType: "Electric", source: "Base Game", minRunwayFt: 0, ifrEquipped: false, floatCapable: false, tags: ["Urban Air Mobility", "Electric"] },

  // --- Gliders ---
  { name: "DG Flugzeugbau DG-1001E", manufacturer: "DG Flugzeugbau", category: "Glider", engineType: "Self-Launch Electric", source: "Deluxe", minRunwayFt: 1500, ifrEquipped: false, floatCapable: false, tags: ["Glider", "Self-Launch"] },
  { name: "Schweizer SGS 2-32", manufacturer: "Schweizer", category: "Glider", engineType: "Unpowered", source: "Deluxe", minRunwayFt: 1500, ifrEquipped: false, floatCapable: false, tags: ["Glider", "Tow-Launch"] },
];

const CATEGORIES = [
  "GA Single",
  "GA Multi",
  "Turboprop",
  "Business Jet",
  "Regional Jet",
  "Airliner",
  "Helicopter",
  "eVTOL",
  "Glider",
  "Military",
  "Other",
];

const SOURCES = [
  "Base Game",
  "Deluxe",
  "Premium Deluxe",
  "Local Legends DLC",
  "Other DLC",
  "Marketplace",
  "Third-Party",
];

// Suggested tags shown as quick-add buttons in the Edit panel — the tag field
// itself is free text, this list is just a convenience starting point.
const SUGGESTED_TAGS = [
  "Trainer", "Cross-Country", "Aerobatic", "Bush", "STOL", "Tailwheel",
  "Amphibious", "Cargo", "Business", "Airline Ops", "Long-Haul", "Regional",
  "Vintage", "Multi-Engine", "Helicopter", "Glider", "Electric", "Sport",
];
