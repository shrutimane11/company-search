const WORD_SWAPS = {
  pvt: "private",
  ltd: "limited",
};

export function normalizeName(value) {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const words = cleaned === "" ? [] : cleaned.split(" ").map((word) => WORD_SWAPS[word] || word);
  return { text: words.join(" "), words };
}

export function normalizeNumber(value) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
