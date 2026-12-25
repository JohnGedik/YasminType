import type { AppLocale, LevelDefinition } from "./types";

const KEY_GROUPS = [
  ["f", "j"],
  ["d", "k"],
  ["s", "l"],
  ["a", ";"],
  ["g", "h"],
  ["r", "u"],
  ["e", "i"],
  ["w", "o"],
  ["q", "p"],
  ["t", "y"],
  ["v", "n"],
  ["c", "m"],
  ["x", "b"],
  ["z", ",", "."],
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["-", "=", "[", "]", "/"],
] as const;

const LEVEL_TITLES = [
  "Find your anchors",
  "Grow the home row",
  "Calm and centered",
  "Complete the home row",
  "Reach inward",
  "Upper-row rhythm",
  "Everyday letters",
  "Open the wings",
  "Outer reach",
  "Cross the keyboard",
  "Lower-row flow",
  "Balanced fingers",
  "Corner control",
  "Full alphabet",
  "Number sense",
  "Confident punctuation",
] as const;

const INDONESIAN_LEVEL_TITLES = [
  "Temukan posisi awal", "Perluas baris dasar", "Tenang dan seimbang", "Lengkapi baris dasar",
  "Jangkau ke tengah", "Irama baris atas", "Huruf sehari-hari", "Lebarkan tangan",
  "Jangkau tepi", "Jelajahi papan ketik", "Alur baris bawah", "Jari yang seimbang",
  "Kuasai sudut", "Alfabet lengkap", "Mengenal angka", "Tanda baca",
] as const;
const MALAY_LEVEL_TITLES = [
  "Cari kedudukan asas", "Luaskan baris asas", "Tenang dan seimbang", "Lengkapkan baris asas",
  "Capai ke tengah", "Rentak baris atas", "Huruf harian", "Lebarkan tangan",
  "Capai ke tepi", "Terokai papan kekunci", "Aliran baris bawah", "Jari yang seimbang",
  "Kuasai sudut", "Abjad lengkap", "Kenali nombor", "Tanda baca",
] as const;
const FILIPINO_KEY_GROUPS = [...KEY_GROUPS.slice(0, 14), ["ñ"], ...KEY_GROUPS.slice(14)] as const;
const FILIPINO_LEVEL_TITLES = [
  "Hanapin ang panimulang puwesto", "Palawakin ang gitnang hanay", "Kalmado at balanse", "Kumpletuhin ang gitnang hanay",
  "Abutin ang gitna", "Ritmo ng itaas na hanay", "Pang-araw-araw na titik", "Buksan ang mga kamay",
  "Abutin ang mga gilid", "Tuklasin ang keyboard", "Daloy ng ibabang hanay", "Balanseng mga daliri",
  "Abutin ang mga sulok", "Kumpletong alpabeto", "Ang titik ñ", "Kilalanin ang mga numero", "Mga bantas",
] as const;

const TURKISH_KEY_GROUPS = [
  ["f", "j"], ["d", "k"], ["s", "l"], ["a", "ş"], ["i", ","],
  ["g", "h"], ["r", "u"], ["e", "ı"], ["w", "o"], ["q", "p"],
  ["t", "y"], ["v", "n"], ["c", "m"], ["x", "b"], ["z", "ö"],
  ["ç", "ü"], ["ğ", "."], ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["*", "-"],
] as const;

const TURKISH_LEVEL_TITLES = [
  "Başlangıç noktası", "Temel sırayı geliştir", "Sakin ve dengeli",
  "Temel sıraya devam", "Temel sırayı tamamla", "İçe doğru uzan",
  "Üst sıra ritmi", "Türkçenin sesleri", "Elleri aç",
  "Dış tuşlara uzan", "Klavyeyi keşfet", "Alt sırada akış",
  "Dengeli parmaklar", "Köşelere uzan", "Yeni sesler",
  "Türkçe karakterler", "Alfabeyi tamamla", "Sayılarla tanış",
  "Noktalama pratiği",
] as const;

const AZERBAIJANI_KEY_GROUPS = [
  ["f", "j"], ["d", "k"], ["s", "l"], ["a", "ı"], ["ə", "g"],
  ["h", "r"], ["u", "e"], ["i", "o"], ["t", "y"], ["q", "p"],
  ["ü", "ö"], ["ğ", "n"], ["v", "m"], ["c", "b"], ["z", "x"],
  ["ç", "ş"], ["."], ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["-", "="],
] as const;

const AZERBAIJANI_LEVEL_TITLES = [
  "Başlanğıc nöqtəsi", "Əsas sıranı genişləndir", "Sakit və tarazlı",
  "Əsas sıraya davam", "Ə hərfi ilə tanışlıq", "İçəriyə doğru uzan",
  "Üst sıra ritmi", "Gündəlik hərflər", "Yeni hərflər",
  "Kənar düymələr", "Ü və Ö hərfləri", "Ğ hərfi ilə tanışlıq",
  "Alt sırada axıcılıq", "Tarazlı barmaqlar", "Künclərə uzan",
  "Əlifbanı tamamla", "Nöqtə ilə məşq", "Rəqəmlərlə tanışlıq",
  "İşarələrlə məşq",
] as const;

const SPANISH_KEY_GROUPS = [
  ["f", "j"], ["d", "k"], ["s", "l"], ["a", "ñ"], ["g", "h"],
  ["r", "u"], ["e", "i"], ["w", "o"], ["q", "p"], ["t", "y"],
  ["v", "n"], ["c", "m"], ["x", "b"], ["z", "á", "é", "í", "ó", "ú", "ü"],
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["'", ",", ".", "-"],
] as const;

const SPANISH_LEVEL_TITLES = [
  "Encuentra tus apoyos", "Amplía la fila inicial", "Calma y equilibrio",
  "Completa la fila inicial", "La eñe española", "Ritmo en la fila superior",
  "Vocales y ritmo", "Abre las manos", "Alcanza los extremos",
  "Cruza el teclado", "Flujo en la fila inferior", "Fingers equilibrados",
  "Control de esquinas", "Vocales con tilde", "Números con ritmo",
  "Puntuación segura",
] as const;

const PRACTICE_WORDS = [
  "as",
  "add",
  "all",
  "ask",
  "dad",
  "daily",
  "fall",
  "feel",
  "feelings",
  "far",
  "fast",
  "field",
  "find",
  "first",
  "finger",
  "fit",
  "fix",
  "flag",
  "flow",
  "form",
  "free",
  "fresh",
  "gold",
  "good",
  "grass",
  "green",
  "grow",
  "garden",
  "had",
  "hand",
  "hands",
  "has",
  "home",
  "jazz",
  "join",
  "june",
  "just",
  "kind",
  "kindness",
  "leaf",
  "learn",
  "lesson",
  "listen",
  "light",
  "little",
  "look",
  "mind",
  "morning",
  "move",
  "new",
  "open",
  "quiet",
  "rain",
  "read",
  "relax",
  "rest",
  "rise",
  "safe",
  "soft",
  "smile",
  "spring",
  "start",
  "stay",
  "still",
  "sun",
  "time",
  "today",
  "together",
  "type",
  "warm",
  "water",
  "well",
  "with",
  "word",
  "world",
  "write",
  "yellow",
  "yoga",
  "young",
  "zen",
  "zone",
];

const TURKISH_WORDS = [
  "ad", "ada", "ağaç", "akıl", "akşam", "al", "altın", "ama", "an",
  "anne", "ara", "arı", "as", "aşk", "at", "ay", "ayak", "az",
  "bak", "bal", "balkon", "baş", "ben", "beyaz", "bil", "bir", "biz",
  "bul", "bulut", "can", "cam", "caz", "çiçek", "çocuk", "çok", "dağ",
  "dal", "deniz", "derin", "dil", "doğa", "dost", "dur", "dünya", "el",
  "ev", "gelen", "gibi", "gök", "göl", "göz", "güzel", "gün", "güneş",
  "gül", "hava", "hayat", "hız", "huzur", "ılık", "ışık", "iyi", "iz",
  "kal", "kalem", "kapı", "kar", "kedi", "kelime", "kır", "kitap", "kol",
  "kuş", "kutu", "küçük", "mavi", "merhaba", "mutlu", "nar", "ne", "oda",
  "okul", "oku", "orman", "oyun", "öz", "özen", "öğren", "renk", "sade",
  "sakin", "sal", "sarı", "sayfa", "sel", "sev", "sevgi", "ses", "su",
  "söz", "şafak", "şarkı", "şeker", "şu", "taş", "temiz", "uzun", "var",
  "yavaş", "yaz", "yeni", "yol", "yumuşak", "zaman", "zihin",
];

const AZERBAIJANI_WORDS = [
  "ad", "ada", "al", "aldı", "ana", "ata", "az", "ağ", "ağac", "ağıllı",
  "bal", "balıq", "baş", "bağ", "bir", "biz", "bu", "bulud", "böyük",
  "can", "cümlə", "çay", "çiçək", "çox", "dağ", "dəniz", "dil", "diqqət",
  "dost", "dünya", "dərs", "el", "ev", "əl", "əla", "əsas", "ətraf",
  "fidan", "fikir", "gəl", "gecə", "göz", "gözəl", "göy", "gül", "gün",
  "günəş", "hava", "hər", "həyat", "iş", "işıq", "isti", "kiçik", "kitab",
  "klaviatura", "kəlmə", "külək", "mahnı", "masa", "məktəb", "məşq",
  "nar", "nə", "necə", "od", "ol", "oxu", "oyun", "öz", "öyrən",
  "qapı", "qar", "qələm", "quş", "rəng", "rahat", "sabah", "sakit",
  "sarı", "sən", "səs", "söz", "su", "sürət", "şəhər", "şirin",
  "təbiət", "təmiz", "toxum", "uzaq", "uzun", "üç", "ürək", "üz",
  "var", "vətən", "vaxt", "xatirə", "xoş", "yavaş", "yaşıl", "yaz",
  "yeni", "yol", "zaman", "zərif",
];

const SPANISH_WORDS = [
  "a", "ala", "alma", "amor", "andar", "animal", "año", "azul",
  "bajo", "bien", "boca", "bonito", "brisa", "casa", "calma", "campo",
  "cielo", "claro", "color", "con", "corazón", "día", "dulce", "él",
  "familia", "fácil", "feliz", "flor", "fuerte", "gente", "gran",
  "gracia", "hoja", "hogar", "hora", "idea", "jardín", "joven",
  "lago", "leer", "libro", "luz", "mano", "mar", "mañana", "mejor",
  "mesa", "música", "niño", "noche", "nuevo", "nube", "ojos", "pan",
  "papel", "paso", "paz", "pequeño", "piedra", "río", "rojo", "rosa",
  "sal", "sol", "sombra", "sonrisa", "sueño", "también", "tiempo",
  "tierra", "todo", "tranquilo", "verde", "vida", "viento", "voz",
];

const INDONESIAN_WORDS = [
  "ada", "air", "anak", "akan", "alam", "awan", "baca", "bahasa", "baik", "baru", "belajar",
  "bunga", "cahaya", "cinta", "dan", "dari", "daun", "desa", "dua", "dunia", "hari", "hati",
  "hidup", "indah", "jalan", "jari", "jauh", "kabar", "kami", "kamu", "kata", "keluarga",
  "kita", "kecil", "langit", "laut", "lima", "makan", "mata", "matahari", "nama", "pagi",
  "pelan", "pohon", "rumah", "satu", "senang", "sekolah", "sore", "suka", "taman", "tangan",
  "tenang", "terang", "tumbuh", "warna", "waktu", "yang",
];
const MALAY_WORDS = [
  "ada", "air", "anak", "akan", "alam", "awan", "bahasa", "baik", "baru", "belajar",
  "bunga", "cahaya", "dan", "dari", "daun", "desa", "dua", "dunia", "hari", "hati",
  "hidup", "indah", "jalan", "jari", "jauh", "kami", "kamu", "kata", "keluarga",
  "kita", "kecil", "langit", "laut", "lima", "makan", "mata", "matahari", "nama", "pagi",
  "perlahan", "pokok", "rumah", "satu", "sekolah", "senang", "suka", "taman", "tangan",
  "tenang", "terang", "tumbuh", "warna", "waktu", "yang",
];
const FILIPINO_WORDS = [
  "ako", "aking", "anak", "araw", "bahay", "bago", "basa", "bayan", "bulaklak", "bukas",
  "dahan", "daan", "daliri", "gabi", "ganda", "guro", "halaman", "hangin", "ikaw",
  "isa", "kaibigan", "kamay", "kanta", "kulay", "langit", "laro", "liwanag", "lupa",
  "mahal", "maganda", "mata", "munting", "ngayon", "niño", "pamilya", "panahon", "pangarap",
  "papel", "piña", "puno", "salamat", "salita", "saya", "silid", "sulat", "tahanan", "tubig", "umaga",
];

const SENTENCES: Record<AppLocale, readonly string[]> = {
  en: [
    "a fresh field", "find a safe place", "a little green leaf", "the sun is warm",
    "take time to rest", "the rain will pass", "words grow with practice",
    "slow down and find your rhythm.", "a quiet mind can learn new things.",
    "small steps make steady progress.", "the morning light feels warm.",
    "take a breath and begin again.", "the garden grows a little each day.",
  ],
  tr: [
    "sakin ol", "sarı gül", "bir güzel gün", "yeni bir gün", "güneş çok güzel",
    "sakin ve yavaş yaz.", "her gün biraz ilerle.", "bir çiçek açtı.",
    "küçük adımlar önemlidir.", "güzel bir gün başlıyor.", "yavaş ve dikkatli yaz.",
    "her gün yeni bir şey öğren.", "kendine biraz zaman ayır.",
  ],
  az: [
    "sakit ol", "yeni bir gün", "gözəl bir gün", "sarı gül", "yaşıl bağ",
    "hər gün bir az məşq et.", "sakit və diqqətli yaz.", "kiçik addımlarla irəlilə.",
    "bu gün hava gözəldir.", "yeni sözlər öyrən.", "əvvəl dəqiqlik sonra sürət.",
  ],
  es: [
    "un día nuevo", "el sol brilla", "una hoja verde", "paso a paso",
    "respira con calma", "pequeños avances", "aprender con paciencia",
    "la mañana es tranquila.", "el jardín crece cada día.",
    "la música alegra.", "escribe despacio y con cuidado.",
  ],
  id: [
    "hari yang indah", "belajar dengan tenang", "bunga di taman",
    "langkah kecil setiap hari.", "latihan membantu kita tumbuh.", "tarik napas dan mulai lagi.",
  ],
  ms: [
    "hari yang indah", "belajar dengan tenang", "bunga di taman",
    "langkah kecil setiap hari.", "latihan membantu kita maju.", "tarik nafas dan mula lagi.",
  ],
  fil: [
    "magandang araw", "dahan dahan lang", "bulaklak sa hardin",
    "magsanay araw araw.", "maliliit na hakbang ay mahalaga.", "huminga at magsimula muli.",
  ],
};

function makeLevels(
  locale: AppLocale,
  groups: readonly (readonly string[])[],
  titles: readonly string[],
): readonly LevelDefinition[] {
  return groups.map((newKeys, index) => {
    const id = index + 1;
    return {
      id,
      locale,
      name: titles[index],
      description: locale === "az"
        ? `${id}. səviyyədə ${formatKeys(newKeys, locale)} düymələri əlavə olunur.`
        : locale === "tr"
        ? `${id}. seviyede ${formatKeys(newKeys, locale)} tuşları eklenir.`
        : locale === "es"
        ? `El nivel ${id} añade ${formatKeys(newKeys, locale)}.`
        : locale === "id"
        ? `Level ${id} menambahkan ${formatKeys(newKeys, locale)}.`
        : locale === "ms"
        ? `Tahap ${id} menambah ${formatKeys(newKeys, locale)}.`
        : locale === "fil"
        ? `Idinadagdag ng antas ${id} ang ${formatKeys(newKeys, locale)}.`
        : `Level ${id} adds ${formatKeys(newKeys, locale)}.`,
      newKeys,
      unlockedKeys: groups.slice(0, id).flat(),
      targetWpm: Math.min(42, 20 + Math.floor(index / 2) * 2),
      targetLength: Math.min(220, 80 + index * 8),
    };
  });
}

export const LEVELS = makeLevels("en", KEY_GROUPS, LEVEL_TITLES);
export const TURKISH_LEVELS = makeLevels("tr", TURKISH_KEY_GROUPS, TURKISH_LEVEL_TITLES);
export const AZERBAIJANI_LEVELS = makeLevels("az", AZERBAIJANI_KEY_GROUPS, AZERBAIJANI_LEVEL_TITLES);
export const SPANISH_LEVELS = makeLevels("es", SPANISH_KEY_GROUPS, SPANISH_LEVEL_TITLES);
export const INDONESIAN_LEVELS = makeLevels("id", KEY_GROUPS, INDONESIAN_LEVEL_TITLES);
export const MALAY_LEVELS = makeLevels("ms", KEY_GROUPS, MALAY_LEVEL_TITLES);
export const FILIPINO_LEVELS = makeLevels("fil", FILIPINO_KEY_GROUPS, FILIPINO_LEVEL_TITLES);

export function getLevels(locale: AppLocale): readonly LevelDefinition[] {
  return { en: LEVELS, tr: TURKISH_LEVELS, az: AZERBAIJANI_LEVELS, es: SPANISH_LEVELS, id: INDONESIAN_LEVELS, ms: MALAY_LEVELS, fil: FILIPINO_LEVELS }[locale];
}

export function getLevel(levelId: number, locale: AppLocale = "en"): LevelDefinition {
  const levels = getLevels(locale);
  return levels.find((level) => level.id === levelId) ?? levels[0];
}

export function formatKeys(keys: readonly string[], locale: AppLocale = "en"): string {
  const display = keys.map((key) => key.toLocaleUpperCase(locale));
  if (display.length === 1) return display[0];
  const conjunction = { en: "and", tr: "ve", az: "və", es: "y", id: "dan", ms: "dan", fil: "at" }[locale];
  return `${display.slice(0, -1).join(", ")} ${conjunction} ${display.at(-1)}`;
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function makePattern(keys: readonly string[], random: () => number, required?: string): string {
  const length = 2 + Math.floor(random() * 4);
  const letters = Array.from({ length }, () => pick(keys, random));
  if (required) letters[Math.floor(random() * length)] = required;
  return letters.join("");
}

export function createDrill(
  level: LevelDefinition,
  random: () => number = Math.random,
  focusKeys: readonly string[] = [],
): string {
  const allowed = new Set(level.unlockedKeys);
  const vocabulary = { en: PRACTICE_WORDS, tr: TURKISH_WORDS, az: AZERBAIJANI_WORDS, es: SPANISH_WORDS, id: INDONESIAN_WORDS, ms: MALAY_WORDS, fil: FILIPINO_WORDS }[level.locale];
  const words = vocabulary.filter((word) => [...word].every((char) => allowed.has(char)));
  const sentences = SENTENCES[level.locale].filter((sentence) =>
    [...sentence].every((char) => char === " " || allowed.has(char)),
  );
  const requiredKeys = focusKeys.filter((key) => key === " " || allowed.has(key));
  const practicedKeys = requiredKeys.length ? requiredKeys : level.newKeys;
  const tokens: string[] = [];
  let length = 0;
  let nextNewKey = 0;

  while (length < level.targetLength || nextNewKey < practicedKeys.length * 2) {
    const required = tokens.length % 2 === 0
      ? practicedKeys[nextNewKey++ % practicedKeys.length]
      : undefined;
    const matchingWords = required ? words.filter((word) => word.includes(required)) : words;
    const useWord = matchingWords.length > 0 && random() < 0.85;
    let token: string;
    if (required === " ") {
      token = words.length > 0
        ? `${pick(words, random)} ${pick(words, random)}`
        : `${makePattern(level.unlockedKeys, random)} ${makePattern(level.unlockedKeys, random)}`;
    } else if (!required && sentences.length > 0 && tokens.length % 6 === 3 && random() < 0.7) {
      token = pick(sentences, random);
    } else if (required && /[;,.]/.test(required) && words.length > 0) {
      token = pick(words, random) + required;
    } else if (required && /\d/.test(required)) {
      token = makePattern(level.newKeys, random, required);
    } else if (useWord) {
      token = pick(matchingWords, random);
    } else {
      token = makePattern(level.unlockedKeys, random, required);
    }
    tokens.push(token);
    length += token.length + (tokens.length > 1 ? 1 : 0);
  }

  return tokens.join(" ");
}

