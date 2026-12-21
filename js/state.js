// Shared open-world registry used by rendering, physics, NPCs, vehicles & missions

export const WORLD_BOUNDS = { minX: -220, maxX: 220, minZ: -220, maxZ: 220 };

export const DISTRICTS = [
  {
    id: 'neon',
    name: 'NEON DISTRICT',
    desc: 'Holographic Strip // Bars & Arcade',
    color: '#00f5ff',
    accents: ['#00f5ff', '#ff2ea6', '#9d4edd'],
    bounds: { minX: -75, maxX: 75, minZ: -75, maxZ: 75 },
    heightRange: [20, 48]
  },
  {
    id: 'downtown',
    name: 'DOWNTOWN CORPO',
    desc: 'Mega-Towers & Skybridges',
    color: '#7df9ff',
    accents: ['#7df9ff', '#3a86ff', '#e0f7ff'],
    bounds: { minX: -220, maxX: 220, minZ: -220, maxZ: -75 },
    heightRange: [48, 92]
  },
  {
    id: 'slums',
    name: 'LOWER SLUMS',
    desc: 'Underground Market // Alleyways',
    color: '#ffbe0b',
    accents: ['#ffbe0b', '#ff5400', '#ff2ea6'],
    bounds: { minX: -220, maxX: -75, minZ: -75, maxZ: 220 },
    heightRange: [10, 26]
  },
  {
    id: 'nightlife',
    name: 'NIGHTLIFE WARD',
    desc: 'Clubs, Lounges & Rooftop Parties',
    color: '#ff2ea6',
    accents: ['#ff2ea6', '#c77dff', '#ff006e'],
    bounds: { minX: 75, maxX: 220, minZ: -75, maxZ: 75 },
    heightRange: [18, 40]
  },
  {
    id: 'industrial',
    name: 'INDUSTRIAL SECTOR',
    desc: 'Warehouses, Factories & Labs',
    color: '#00ff9f',
    accents: ['#00ff9f', '#ff9f1c', '#4cc9f0'],
    bounds: { minX: -75, maxX: 220, minZ: 75, maxZ: 220 },
    heightRange: [12, 28]
  }
];

export const worldState = {
  colliders: [],
  buildings: [],       // Metadata for enterable interiors (Stage 3) & minimap
  interactables: [],   // Doors, terminals, NPCs, shops
  landingPads: [],     // Rooftop pads for flyable vehicles (Stage 4)
  roadLines: []        // Visual guide for minimap
};

export function addCollider(x, z, w, d) {
  worldState.colliders.push({
    minX: x - w / 2 - 0.65,
    maxX: x + w / 2 + 0.65,
    minZ: z - d / 2 - 0.65,
    maxZ: z + d / 2 + 0.65
  });
}

export function getDistrictAt(x, z) {
  for (const d of DISTRICTS) {
    const b = d.bounds;
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
      return d;
    }
  }
  return DISTRICTS[0];
}
