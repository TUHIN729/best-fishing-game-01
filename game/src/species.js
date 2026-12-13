// species.js — the nine fish of the estuary: looks, weight, worth, fight.
// Every species is drawn from its `shape` and palette in render-fish.js.

export const RARITY_LABEL = ["common", "uncommon", "rare", "epic", "legendary"];
export const RARITY_COLOR = ["#cfe3d8", "#8fd0a8", "#6fc3e7", "#c99bf2", "#ffd76a"];

// spots: relative weight at [reed shallows, deep channel, old pier]
// hours: [first, last] hour the species feeds best; outside it, weight halves twice.
export const SPECIES = [
  { id: "minnow", name: "Reed Minnow", rarity: 0, shape: "small",
    kg: [0.05, 0.3], coinsPerKg: 14, strength: 0.25, stamina: 0.5,
    body: "#b9d6c2", belly: "#eef6e9", fin: "#7fae8d", mark: "#5d8a6e",
    spots: [10, 3, 4], hours: [6, 20], note: "A silver flicker among the stems." },
  { id: "bream", name: "Copper Bream", rarity: 0, shape: "round",
    kg: [0.4, 1.8], coinsPerKg: 16, strength: 0.45, stamina: 0.9,
    body: "#c97e46", belly: "#f0c184", fin: "#9c5a2e", mark: "#7c4522",
    spots: [7, 5, 5], hours: [7, 18], note: "Round as a dropped coin, twice as proud." },
  { id: "mullet", name: "Pearl Mullet", rarity: 1, shape: "sleek",
    kg: [0.6, 2.4], coinsPerKg: 22, strength: 0.7, stamina: 1.2,
    body: "#a8c8d8", belly: "#f4f8f4", fin: "#6f97a8", mark: "#d9b8d0",
    spots: [4, 8, 4], hours: [6, 12], note: "Leaps at dawn for no reason anyone knows." },
  { id: "perch", name: "Sunset Perch", rarity: 1, shape: "striped",
    kg: [0.5, 2.0], coinsPerKg: 26, strength: 0.8, stamina: 1.1,
    body: "#e08a3c", belly: "#f7ddae", fin: "#b85c28", mark: "#5e3a5e",
    spots: [6, 4, 7], hours: [15, 20], note: "Wears the evening on its flanks." },
  { id: "eel", name: "Glass Eel", rarity: 2, shape: "eel",
    kg: [0.3, 1.1], coinsPerKg: 64, strength: 0.65, stamina: 1.5,
    body: "#bfe8e2", belly: "#eafffa", fin: "#7fc9c0", mark: "#3f8f96",
    spots: [5, 6, 3], hours: [17, 20], note: "You see the river through it, briefly." },
  { id: "pike", name: "Lantern Pike", rarity: 2, shape: "pike",
    kg: [1.2, 4.5], coinsPerKg: 34, strength: 1.15, stamina: 1.7,
    body: "#4e7d4a", belly: "#d8e6b8", fin: "#37592f", mark: "#f2d06b",
    spots: [3, 7, 4], hours: [6, 10], note: "Golden spots, ambush patience." },
  { id: "catfish", name: "Old Pier Catfish", rarity: 3, shape: "catfish",
    kg: [2.0, 7.0], coinsPerKg: 30, strength: 1.35, stamina: 2.2,
    body: "#4a4a63", belly: "#9a97ad", fin: "#34344a", mark: "#c8c4d8",
    spots: [1, 4, 9], hours: [16, 20], note: "Has lived under the pier longer than the pier." },
  { id: "sturgeon", name: "Tide Sturgeon", rarity: 3, shape: "sturgeon",
    kg: [3.0, 11.0], coinsPerKg: 42, strength: 1.6, stamina: 2.8,
    body: "#7d8b96", belly: "#d5dde0", fin: "#57656f", mark: "#e8e2c8",
    spots: [0.4, 8, 2], hours: [8, 16], note: "Armoured, ancient, unimpressed." },
  { id: "king", name: "Aurora Glass Eel", rarity: 4, shape: "eel",
    kg: [1.5, 3.2], coinsPerKg: 220, strength: 1.25, stamina: 2.4,
    body: "#9fe8d8", belly: "#fff6d8", fin: "#5ec8b8", mark: "#ff9fd0",
    spots: [1.2, 1.6, 1.2], hours: [18, 20], note: "One per dusk, if the river feels generous." },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Pick who is circling the bobber. Spot, hour, lure and bait all bend the table.
export function pickSpecies(rng, spotIndex, hour, lureTier, baitTier) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = s.spots[spotIndex];
    if (hour < s.hours[0] || hour > s.hours[1]) w *= 0.22;
    if (s.rarity >= 2) w *= 1 + 0.55 * lureTier + 0.25 * baitTier;
    if (s.rarity === 4) w *= 0.32 + 0.3 * lureTier;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

// Roll one individual's weight; big ones are rarer (squared roll).
export function rollWeight(rng, species) {
  const t = rng() * rng();
  return species.kg[0] + (species.kg[1] - species.kg[0]) * t;
}

export function catchValue(species, kg) {
  return Math.max(1, Math.round(species.coinsPerKg * kg));
}
