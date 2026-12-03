const ignoredSearchWords = new Set([
  "a", "about", "and", "did", "do", "for", "from", "in", "of", "on", "student", "students", "the", "to", "who", "with",
]);

const researchConcepts = [
  ["climate", "climate change", "global warming", "greenhouse gas", "carbon emissions", "sustainability", "environment"],
  ["air quality", "air pollution", "pollution", "particulate matter", "atmosphere", "environment"],
  ["plants", "botany", "gardening", "agriculture", "soil", "pollinator", "biodiversity", "ecology"],
  ["wildlife", "animals", "biodiversity", "conservation", "habitat", "ecosystem", "ecology"],
  ["health", "medicine", "public health", "wellbeing", "biology", "disease", "healthcare"],
  ["coding", "programming", "software", "computer science", "algorithms", "data science"],
  ["artificial intelligence", "ai", "machine learning", "neural network", "computer science", "data science"],
  ["space", "astronomy", "astrophysics", "planet", "solar system", "universe"],
  ["robots", "robotics", "automation", "engineering", "sensors", "prototype"],
  ["water", "ocean", "marine", "water quality", "hydrology", "aquatic", "conservation"],
  ["energy", "renewable", "solar", "wind power", "electricity", "sustainability"],
  ["history", "archaeology", "culture", "heritage", "social science", "anthropology"],
];

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
}

/** Expands natural-language directory searches into a small, transparent research-topic vocabulary. */
export function expandDirectorySearch(query: string) {
  const normalized = normalize(query).slice(0, 200);
  if (!normalized) return [];

  const terms = new Set(normalized.split(" ").filter((word) => word.length > 2 && !ignoredSearchWords.has(word)));
  terms.add(normalized);

  for (const concept of researchConcepts) {
    if (concept.some((phrase) => normalized.includes(normalize(phrase)))) {
      for (const phrase of concept) terms.add(phrase);
    }
  }

  return [...terms].slice(0, 24);
}
