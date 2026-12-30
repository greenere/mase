export const UPPER = 16;
export const CORE_RADIUS = 9, RING_INNER = 21.25;
// The two floors share one axis opposite the Atrium, half way along the bridge.
export const bridgeLift = { x: 0, z: (CORE_RADIUS + RING_INNER)/2, yaw: 0 };
export const liftRadius = 1.48;
// Centre of the curved walk from the gallery to the aisle behind the lounge chairs.
export const walkPath = [[7.6,8.4],[7.6,16],[7.6,18.5],[6.84,21.08],[4.78,23.15],[2.16,24.34],[.1,24.6],[-3.82,24.1]];
export const glassWalk = { x: 6.55, z: 21.36, yaw: .83, pitch: -.49 };

// The centre aisle looks southwest towards Phobos.
export const marsLounge = { x: -.88, z: 17.45, yaw: Math.PI-.535, pitch: -.14 };

export const chapters = [
  { title: 'The Learning Machines', date: '1950 – 2025', color: '#75eaff' },
  { title: 'The Apprentices', date: '2025 – 2031', color: '#b6a0ff' },
  { title: 'The Inheritance', date: '2031 – 2200', color: '#ffac78' },
  { title: 'The Machine Ages', date: '2200 – 2847', color: '#82f2c3' },
];

// Segment indices on the promenade shared by the floor inlay and the guide.
export function routeColor(i) {
  return chapters[i <= 4 ? 0 : i <= 6 ? 1 : i <= 8 ? 2 : 3].color;
}

export function circleAt({ x, z }, r = 1.64) {
  return Array.from({ length: 64 }, (_, i) => [x + Math.cos(i*Math.PI/32)*r, z + Math.sin(i*Math.PI/32)*r]);
}
