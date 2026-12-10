import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "vitrine";
if (!uri) {
  console.error("MONGODB_URI is required");
  process.exit(1);
}

const DAY = 86400000;
const now = Date.now();
const d = (days) => new Date(now + days * DAY);

const objects = [
  ["VIT.1932.14", "Model of a Nile boat", "Unknown, Deir el-Bahri", "c. 1900 BCE", "Antiquities", "Painted wood and linen", "42 × 68 × 18 cm", 48000, "Gallery 2 — Case 4", "Excavated in 1932; hull consolidated in 1988 and again in 2019."],
  ["VIT.1908.03", "Stele of the scribe Nebet", "Unknown, Abydos", "c. 2050 BCE", "Antiquities", "Limestone", "64 × 41 × 9 cm", 76000, "Gallery 1 — Wall 3", "Twelve lines of hieroglyphs; the lower register is lost."],
  ["VIT.1954.19", "Fragment of a painted frieze", "Unknown, Memphis", "c. 1350 BCE", "Antiquities", "Painted plaster", "28 × 96 × 6 cm", 34000, "Store A — Shelf 12", "Stabilised 2004. Sensitive to vibration; travels in a padded crate."],
  ["VIT.1961.07", "Bronze cat coffin", "Unknown, Saqqara", "c. 600 BCE", "Antiquities", "Cast bronze", "31 × 12 × 11 cm", 22000, "Gallery 2 — Case 7", "Hollow cast with an intact lid."],
  ["VIT.1958.07", "Cobalt ikat panel", "Workshop of Bukhara", "1890", "Textiles", "Silk and cotton", "210 × 140 cm", 22000, "Store B — Textile 12", "Dye is fugitive; display rotation limited to 90 days."],
  ["VIT.1974.31", "Kaftan with silver thread", "Workshop of Cairo", "1912", "Textiles", "Silk and metal thread", "138 × 96 cm", 18000, "Gallery 4 — Mannequin 2", "Shoulder seams repaired before the 2016 display."],
  ["VIT.1988.22", "Coptic wool roundel", "Unknown, Akhmim", "c. 500 CE", "Textiles", "Wool and linen", "24 cm diameter", 27000, "Store B — Textile 3", "Mount is original to the 1988 acquisition."],
  ["VIT.2001.05", "Ottoman velvet fragment", "Workshop of Bursa", "c. 1600", "Textiles", "Silk velvet", "58 × 44 cm", 39000, "Conservation — Wet lab", "In treatment for pile loss along the left edge."],
  ["VIT.1971.23", "Study for a procession", "Mahmoud Said", "1934", "Prints & Drawings", "Graphite on paper", "32 × 24 cm", 91000, "Gallery 3 — Frame 11", "Signed lower right. Two pinholes at the upper corners."],
  ["VIT.1983.09", "Cairo rooftops, evening", "Seif Wanly", "1958", "Prints & Drawings", "Ink and wash", "28 × 38 cm", 54000, "Store C — Print 22", "Acquired from the artist's estate."],
  ["VIT.1996.12", "Six studies of hands", "Unknown, Cairo", "1890s", "Prints & Drawings", "Silverpoint on prepared paper", "18 × 12 cm", 12000, "Store C — Print 8", "Album leaf, disbound in 1996."],
  ["VIT.2010.44", "Nile flood relief, poster", "Design studio of the Ministry of Irrigation", "1964", "Prints & Drawings", "Lithograph", "100 × 70 cm", 4200, "Store C — Poster 5", "One of an edition of 400."],
  ["VIT.1946.18", "Mamluk glass mosque lamp", "Workshop of Cairo", "c. 1350", "Applied Arts", "Enamelled and gilded glass", "34 cm high", 128000, "Gallery 1 — Case 2", "Gilding worn on the neck; enamel intact."],
  ["VIT.1969.02", "Brass astrolabe", "Ahmad ibn Khalaf", "1121", "Applied Arts", "Engraved brass", "24 cm diameter", 145000, "Gallery 2 — Case 1", "Signed and dated on the rete. One throne plate replaced."],
  ["VIT.1977.16", "Inlaid Qur'an stand", "Workshop of Damascus", "c. 1700", "Applied Arts", "Walnut, bone and mother-of-pearl", "46 × 38 cm", 33000, "Gallery 4 — Floor 1", "Hinges are modern replacements."],
  ["VIT.1992.27", "Silver coffee service", "Workshop of Cairo", "1938", "Applied Arts", "Silver and ebony", "22–34 cm", 26000, "Store A — Shelf 4", "Five pieces; the tray is catalogued separately."],
  ["VIT.2005.11", "Ceramic ewer with cobalt glaze", "Workshop of Iznik", "c. 1570", "Applied Arts", "Fritware with underglaze painting", "27 cm high", 67000, "Gallery 1 — Case 5", "Foot ring chipped before acquisition."],
  ["VIT.1985.06", "The pyramids from the west", "Francis Frith", "1858", "Photography", "Albumen print", "16 × 21 cm", 15000, "Store C — Photo 14", "From the 1858 Egyptian series."],
  ["VIT.1999.38", "Cairo street, 1932", "Armand Rassef", "1932", "Photography", "Gelatin silver print", "24 × 18 cm", 9000, "Gallery 3 — Frame 4", "Modern print from the original negative."],
  ["VIT.2014.02", "Port Said harbour works", "Unknown", "1901", "Photography", "Cyanotype", "20 × 26 cm", 6800, "Store C — Photo 19", "Engineering survey series, plate 14."],
  ["VIT.1911.09", "Qur'an, single volume", "Abd al-Rahman al-Qahiri", "1470", "Manuscripts", "Ink, gold and lapis on paper", "32 × 22 cm", 210000, "Gallery 5 — Case 2", "Original binding; 3 folios replaced in the 19th century."],
  ["VIT.1937.05", "Treatise on the astrolabe", "Unknown, Cairo", "c. 1350", "Manuscripts", "Ink on paper, leather binding", "26 × 18 cm", 88000, "Store D — MS 6", "41 folios, 12 diagrams."],
  ["VIT.1968.14", "Album of textile samples", "Unknown, Cairo", "1893", "Manuscripts", "Paper with mounted silk samples", "40 × 30 cm", 11000, "Store D — MS 9", "Compiled for the 1893 Chicago exhibition."],
  ["VIT.2019.03", "Letter from the first director", "A. K. Sadiq", "1904", "Manuscripts", "Ink on paper", "21 × 27 cm", 5200, "Store D — MS 11", "Two sheets, both sides."],
];

const partners = [
  ["The Whitworth", "Manchester", "United Kingdom", "University museum", "Dr Ellen Ashworth, Senior Curator", 1998],
  ["Musée des Arts Décoratifs", "Lyon", "France", "Municipal museum", "Camille Ferrand, Registrar", 2004],
  ["Museum für Gestaltung", "Zürich", "Switzerland", "Design museum", "Jonas Brunner, Head of Collection", 2011],
  ["National Museum of Qatar", "Doha", "Qatar", "National museum", "Maryam Al-Kuwari, Loans Coordinator", 2016],
  ["Casa de las Américas", "Havana", "Cuba", "Cultural foundation", "Ileana Ríos, Exhibitions", 2009],
  ["Fondazione Arte", "Milan", "Italy", "Private foundation", "Luca Bernardi, Registrar", 2013],
  ["Stedelijk Museum", "Amsterdam", "Netherlands", "Municipal museum", "Sanne de Vries, Collection Registrar", 2007],
  ["Africa Museum", "Tervuren", "Belgium", "National museum", "Dr Koen Peeters, Loans", 2015],
];

const exhibitions = [
  ["Threads of the Delta", "The Whitworth, Manchester", 0, 14, 120, 12],
  ["Blue: A History of a Colour", "Museum für Gestaltung, Zürich", 2, -50, 40, 18],
  ["The Weight of Paper", "Musée des Arts Décoratifs, Lyon", 1, -60, -3, 9],
  ["Court and Craft", "National Museum of Qatar, Doha", 3, 75, 180, 22],
  ["Coastal Modernisms", "Casa de las Américas, Havana", 4, -150, -15, 14],
];

// [objectIndex, partnerIndex, exhibitionIndex|null, opensOffset, closesOffset, status, requestedBy, crate, courier]
const loanSpecs = [
  [12, 2, 1, -50, 40, "on_view", "Jonas Brunner", "Crate 14 · foam insert", "Art Logistics Zürich"],
  [5, 2, 1, -50, 40, "on_view", "Jonas Brunner", "Crate 22 · mannequin", "Art Logistics Zürich"],
  [8, 1, 2, -55, -3, "on_view", "Camille Ferrand", "Crate 07 · solander", "Transart Lyon"],
  [18, 1, 2, -55, -6, "on_view", "Camille Ferrand", "Crate 09 · solander", "Transart Lyon"],
  [0, 0, 0, 5, 120, "in_transit", "Dr Ellen Ashworth", "Crate 31 · double wall", "Constantine Fine Art"],
  [6, 0, 0, 5, 120, "in_transit", "Dr Ellen Ashworth", "Crate 33 · flat pack", "Constantine Fine Art"],
  [13, 3, 3, 30, 170, "approved", "Maryam Al-Kuwari", "Crate 02 · climate", "Gulf Art Movers"],
  [20, 3, 3, 30, 170, "approved", "Maryam Al-Kuwari", "Crate 04 · climate", "Gulf Art Movers"],
  [14, 3, 3, 30, 170, "approved", "Maryam Al-Kuwari", "Crate 05 · rigid", "Gulf Art Movers"],
  [16, 0, 0, 14, 120, "requested", "Dr Ellen Ashworth", "To be assigned", "To be assigned"],
  [4, 0, 0, 14, 120, "requested", "Dr Ellen Ashworth", "To be assigned", "To be assigned"],
  [15, 6, null, 45, 105, "requested", "Sanne de Vries", "To be assigned", "To be assigned"],
  [1, 4, 4, -150, -15, "returned", "Ileana Ríos", "Crate 11 · stone", "Caribbean Art Transit"],
  [10, 4, 4, -150, -15, "declined", "Ileana Ríos", "—", "—"],
];

const historyFor = (status, opens, closes, requestedBy) => {
  const base = [
    { at: new Date(opens.getTime() - 40 * DAY), status: "requested", by: requestedBy, note: "Request logged at the desk" },
  ];
  if (["approved", "in_transit", "on_view", "returned"].includes(status)) {
    base.push({ at: new Date(opens.getTime() - 28 * DAY), status: "approved", by: "Collection desk", note: "Object held; loan approved" });
  }
  if (["in_transit", "on_view", "returned"].includes(status)) {
    base.push({ at: new Date(opens.getTime() - 3 * DAY), status: "in_transit", by: "H. Fahmy", note: "Condition recorded at dispatch (A — stable)" });
  }
  if (["on_view", "returned"].includes(status)) {
    base.push({ at: new Date(opens.getTime()), status: "on_view", by: "Collection desk", note: "Installation confirmed at the borrower" });
  }
  if (status === "returned") {
    base.push({ at: new Date(closes.getTime() + 3 * DAY), status: "returned", by: "H. Fahmy", note: "Condition recorded on return (A — stable)" });
  }
  if (status === "declined") {
    base.push({ at: new Date(opens.getTime() - 30 * DAY), status: "declined", by: "Collection desk", note: "Declined: object promised to another exhibition" });
  }
  return base;
};

const client = new MongoClient(uri);
await client.connect();
const db = client.db(dbName);

for (const c of ["objects", "partners", "exhibitions", "loans", "condition_reports"]) {
  await db.collection(c).drop().catch(() => {});
}

const partnerDocs = partners.map(([name, city, country, kind, contact, since]) => ({ name, city, country, kind, contact, since }));
const partnerRes = await db.collection("partners").insertMany(partnerDocs);
const partnerIds = Object.values(partnerRes.insertedIds);

const exhibitionDocs = exhibitions.map(([title, venue, pIdx, open, close, target]) => ({
  title,
  venue,
  partnerId: partnerIds[pIdx],
  opensAt: d(open),
  closesAt: d(close),
  targetObjects: target,
}));
const exhibitionRes = await db.collection("exhibitions").insertMany(exhibitionDocs);
const exhibitionIds = Object.values(exhibitionRes.insertedIds);

const statusByObject = new Map();
for (const [oIdx, , , , , status] of loanSpecs) {
  if (status === "approved") statusByObject.set(oIdx, "committed");
  if (status === "in_transit") statusByObject.set(oIdx, "in_transit");
  if (status === "on_view") statusByObject.set(oIdx, "on_loan");
}

const objectDocs = objects.map(([ref, title, maker, year, department, medium, dimensions, value, location, notes], i) => ({
  ref,
  title,
  maker,
  year,
  department,
  medium,
  dimensions,
  value,
  location,
  notes,
  seed: i + 1,
  status: statusByObject.get(i) ?? (i === 7 ? "conservation" : i % 3 === 0 ? "on_display" : "in_store"),
}));
const objectRes = await db.collection("objects").insertMany(objectDocs);
const objectIds = Object.values(objectRes.insertedIds);

const year = new Date().getFullYear();
const loanDocs = loanSpecs.map(([oIdx, pIdx, eIdx, open, close, status, requestedBy, crate, courier], i) => {
  const opens = d(open);
  const closes = d(close);
  return {
    ref: `LN-${year}-${String(i + 1).padStart(3, "0")}`,
    objectId: objectIds[oIdx],
    partnerId: partnerIds[pIdx],
    exhibitionId: eIdx === null ? null : exhibitionIds[eIdx],
    opensAt: opens,
    closesAt: closes,
    status,
    crate,
    courier,
    insuranceValue: objects[oIdx][7],
    requestedBy,
    notes: status === "declined" ? "Object promised to another exhibition in the same window." : "",
    createdAt: new Date(opens.getTime() - 40 * DAY),
    history: historyFor(status, opens, closes, requestedBy),
  };
});
const loanRes = await db.collection("loans").insertMany(loanDocs);
const loanIds = Object.values(loanRes.insertedIds);

const reports = [];
loanSpecs.forEach(([, , , open, close, status], i) => {
  const opens = d(open);
  const closes = d(close);
  if (["in_transit", "on_view", "returned"].includes(status)) {
    reports.push({
      loanId: loanIds[i],
      objectId: loanDocs[i].objectId,
      phase: "dispatch",
      grade: "A — stable",
      examiner: "H. Fahmy",
      notes: "Surface checked under raking light; no new losses. Crate sealed and photographed.",
      at: new Date(opens.getTime() - 3 * DAY),
    });
  }
  if (status === "returned") {
    reports.push({
      loanId: loanIds[i],
      objectId: loanDocs[i].objectId,
      phase: "return",
      grade: "A — stable",
      examiner: "H. Fahmy",
      notes: "Returned in the same condition. Crate opened in the loading bay; object acclimatised 48 hours.",
      at: new Date(closes.getTime() + 3 * DAY),
    });
  }
});
if (reports.length) await db.collection("condition_reports").insertMany(reports);

await db.collection("objects").createIndex({ ref: 1 }, { unique: true });
await db.collection("loans").createIndex({ objectId: 1, status: 1 });
await db.collection("loans").createIndex({ partnerId: 1 });
await db.collection("condition_reports").createIndex({ loanId: 1 });

const counts = {
  objects: await db.collection("objects").countDocuments(),
  partners: await db.collection("partners").countDocuments(),
  exhibitions: await db.collection("exhibitions").countDocuments(),
  loans: await db.collection("loans").countDocuments(),
  reports: await db.collection("condition_reports").countDocuments(),
};
console.log("seeded", dbName, counts);
await client.close();
