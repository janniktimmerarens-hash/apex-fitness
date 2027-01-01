
export type MuscleId =
  // Brust
  | "chest_clavicular"
  | "chest_sternocostal"
  // Schulter
  | "deltoid_anterior"
  | "deltoid_lateral"
  | "deltoid_posterior"
  // Arme
  | "triceps_long"
  | "triceps_lateral"
  | "triceps_medial"
  | "biceps_long"
  | "biceps_short"
  | "brachialis"
  | "forearm_flexors"
  | "forearm_extensors"
  // Rücken
  | "latissimus"
  | "trapezius_upper"
  | "trapezius_middle"
  | "trapezius_lower"
  | "rhomboids"
  | "teres_major"
  | "erector_spinae"
  // Bauch
  | "rectus_abdominis"
  | "obliques"
  // Gesäß
  | "gluteus_maximus"
  | "gluteus_medius"
  | "gluteus_minimus"
  // Adduktoren
  | "adductor_longus"
  | "adductor_brevis"
  | "adductor_magnus"
  | "gracilis"
  | "pectineus"
  // Beine
  | "rectus_femoris"
  | "vastus_lateralis"
  | "vastus_medialis"
  | "vastus_intermedius"
  | "biceps_femoris_long"
  | "biceps_femoris_short"
  | "semitendinosus"
  | "semimembranosus"
  | "gastrocnemius_medial"
  | "gastrocnemius_lateral"
  | "soleus";

export type MuscleInfo = {
  id: MuscleId;
  name: string;
  group: string;
  view: "front" | "back" | "both";
};

export type ExerciseDefinition = {
  id: string;
  name: string;
  aliases: string[];
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
};

export const MUSCLES: MuscleInfo[] = [
  { id: "chest_clavicular", name: "Oberer Brustmuskel", group: "Brust", view: "front" },
  { id: "chest_sternocostal", name: "Mittlerer/unterer Brustmuskel", group: "Brust", view: "front" },

  { id: "deltoid_anterior", name: "Vordere Schulter", group: "Schulter", view: "front" },
  { id: "deltoid_lateral", name: "Seitliche Schulter", group: "Schulter", view: "both" },
  { id: "deltoid_posterior", name: "Hintere Schulter", group: "Schulter", view: "back" },

  { id: "triceps_long", name: "Langer Trizepskopf", group: "Trizeps", view: "back" },
  { id: "triceps_lateral", name: "Seitlicher Trizepskopf", group: "Trizeps", view: "back" },
  { id: "triceps_medial", name: "Mittlerer Trizepskopf", group: "Trizeps", view: "back" },

  { id: "biceps_long", name: "Langer Bizepskopf", group: "Bizeps", view: "front" },
  { id: "biceps_short", name: "Kurzer Bizepskopf", group: "Bizeps", view: "front" },
  { id: "brachialis", name: "Brachialis", group: "Oberarm", view: "front" },
  { id: "forearm_flexors", name: "Unterarmbeuger", group: "Unterarme", view: "both" },
  { id: "forearm_extensors", name: "Unterarmstrecker", group: "Unterarme", view: "both" },

  { id: "latissimus", name: "Latissimus", group: "Rücken", view: "back" },
  { id: "trapezius_upper", name: "Oberer Trapezmuskel", group: "Rücken", view: "back" },
  { id: "trapezius_middle", name: "Mittlerer Trapezmuskel", group: "Rücken", view: "back" },
  { id: "trapezius_lower", name: "Unterer Trapezmuskel", group: "Rücken", view: "back" },
  { id: "rhomboids", name: "Rhomboiden", group: "Rücken", view: "back" },
  { id: "teres_major", name: "Großer Rundmuskel", group: "Rücken", view: "back" },
  { id: "erector_spinae", name: "Rückenstrecker", group: "Unterer Rücken", view: "back" },

  { id: "rectus_abdominis", name: "Gerader Bauchmuskel", group: "Bauch", view: "front" },
  { id: "obliques", name: "Schräge Bauchmuskeln", group: "Bauch", view: "both" },

  { id: "gluteus_maximus", name: "Großer Gesäßmuskel", group: "Gesäß", view: "back" },
  { id: "gluteus_medius", name: "Mittlerer Gesäßmuskel", group: "Gesäß", view: "back" },
  { id: "gluteus_minimus", name: "Kleiner Gesäßmuskel", group: "Gesäß", view: "back" },

  { id: "adductor_longus", name: "Langer Adduktor", group: "Adduktoren", view: "front" },
  { id: "adductor_brevis", name: "Kurzer Adduktor", group: "Adduktoren", view: "front" },
  { id: "adductor_magnus", name: "Großer Adduktor", group: "Adduktoren", view: "both" },
  { id: "gracilis", name: "Schlankmuskel", group: "Adduktoren", view: "front" },
  { id: "pectineus", name: "Kammmuskel", group: "Adduktoren", view: "front" },

  { id: "rectus_femoris", name: "Gerader Oberschenkelmuskel", group: "Quadrizeps", view: "front" },
  { id: "vastus_lateralis", name: "Äußerer breiter Oberschenkelmuskel", group: "Quadrizeps", view: "front" },
  { id: "vastus_medialis", name: "Innerer breiter Oberschenkelmuskel", group: "Quadrizeps", view: "front" },
  { id: "vastus_intermedius", name: "Mittlerer breiter Oberschenkelmuskel", group: "Quadrizeps", view: "front" },

  { id: "biceps_femoris_long", name: "Langer Bizeps-femoris-Kopf", group: "Beinbeuger", view: "back" },
  { id: "biceps_femoris_short", name: "Kurzer Bizeps-femoris-Kopf", group: "Beinbeuger", view: "back" },
  { id: "semitendinosus", name: "Halbsehnenmuskel", group: "Beinbeuger", view: "back" },
  { id: "semimembranosus", name: "Plattsehnenmuskel", group: "Beinbeuger", view: "back" },

  { id: "gastrocnemius_medial", name: "Innerer Zwillingswadenmuskel", group: "Waden", view: "back" },
  { id: "gastrocnemius_lateral", name: "Äußerer Zwillingswadenmuskel", group: "Waden", view: "back" },
  { id: "soleus", name: "Schollenmuskel", group: "Waden", view: "back" },
];

export const EXERCISES: ExerciseDefinition[] = [
  {
    id: "bench-press",
    name: "Bankdrücken",
    aliases: ["bankdrücken", "bench press", "langhantel bankdrücken", "lh bankdrücken"],
    primaryMuscles: ["chest_sternocostal"],
    secondaryMuscles: ["chest_clavicular", "deltoid_anterior", "triceps_long", "triceps_lateral", "triceps_medial"],
  },
  {
    id: "incline-bench-press",
    name: "Schrägbankdrücken",
    aliases: ["schrägbankdrücken", "incline bench press", "schrägbank"],
    primaryMuscles: ["chest_clavicular"],
    secondaryMuscles: ["chest_sternocostal", "deltoid_anterior", "triceps_long", "triceps_lateral"],
  },
  {
    id: "chest-fly",
    name: "Butterfly / Chest Fly",
    aliases: ["butterfly", "chest fly", "cable fly", "kabel fly", "fliegende"],
    primaryMuscles: ["chest_sternocostal"],
    secondaryMuscles: ["chest_clavicular"],
  },
  {
    id: "push-up",
    name: "Liegestütze",
    aliases: ["liegestütze", "push up", "push-ups", "pushups"],
    primaryMuscles: ["chest_sternocostal"],
    secondaryMuscles: ["chest_clavicular", "deltoid_anterior", "triceps_long", "triceps_lateral", "rectus_abdominis"],
  },
  {
    id: "shoulder-press",
    name: "Schulterdrücken",
    aliases: ["schulterdrücken", "shoulder press", "overhead press", "military press"],
    primaryMuscles: ["deltoid_anterior", "deltoid_lateral"],
    secondaryMuscles: ["triceps_long", "triceps_lateral", "triceps_medial", "trapezius_upper"],
  },
  {
    id: "lateral-raise",
    name: "Seitheben",
    aliases: ["seitheben", "lateral raise", "side raises", "kabel seitheben"],
    primaryMuscles: ["deltoid_lateral"],
    secondaryMuscles: ["trapezius_upper", "deltoid_anterior"],
  },
  {
    id: "rear-delt-fly",
    name: "Reverse Fly",
    aliases: ["reverse fly", "reverse butterfly", "vorgebeugtes seitheben", "rear delt fly"],
    primaryMuscles: ["deltoid_posterior"],
    secondaryMuscles: ["trapezius_middle", "rhomboids"],
  },
  {
    id: "lat-pulldown",
    name: "Latzug",
    aliases: ["latzug", "lat pulldown", "weiter latzug", "enger latzug", "kabelzug zur brust"],
    primaryMuscles: ["latissimus"],
    secondaryMuscles: ["teres_major", "biceps_long", "biceps_short", "brachialis", "rhomboids", "trapezius_middle"],
  },
  {
    id: "pull-up",
    name: "Klimmzüge",
    aliases: ["klimmzüge", "klimmzug", "pull up", "pull ups", "chin up", "chin ups"],
    primaryMuscles: ["latissimus"],
    secondaryMuscles: ["teres_major", "biceps_long", "biceps_short", "brachialis", "rhomboids", "trapezius_middle"],
  },
  {
    id: "seated-row",
    name: "Rudern sitzend",
    aliases: ["rudern sitzend", "sitzendes rudern", "seated row", "kabelrudern"],
    primaryMuscles: ["latissimus", "rhomboids", "trapezius_middle"],
    secondaryMuscles: ["deltoid_posterior", "biceps_long", "biceps_short", "brachialis", "forearm_flexors"],
  },
  {
    id: "barbell-row",
    name: "Langhantelrudern",
    aliases: ["langhantelrudern", "lh rudern", "barbell row", "vorgebeugtes rudern"],
    primaryMuscles: ["latissimus", "rhomboids", "trapezius_middle"],
    secondaryMuscles: ["deltoid_posterior", "biceps_long", "biceps_short", "brachialis", "erector_spinae"],
  },
  {
    id: "biceps-curl",
    name: "Bizepscurls",
    aliases: ["bizepscurls", "bizeps curl", "biceps curl", "curls", "langhantel curls", "kurzhantel curls"],
    primaryMuscles: ["biceps_long", "biceps_short"],
    secondaryMuscles: ["brachialis", "forearm_flexors"],
  },
  {
    id: "hammer-curl",
    name: "Hammercurls",
    aliases: ["hammercurls", "hammer curl", "hammer curls"],
    primaryMuscles: ["brachialis"],
    secondaryMuscles: ["biceps_long", "biceps_short", "forearm_flexors"],
  },
  {
    id: "triceps-pushdown",
    name: "Trizepsdrücken",
    aliases: ["trizepsdrücken", "trizeps pushdown", "pushdown", "kabeldrücken"],
    primaryMuscles: ["triceps_lateral", "triceps_medial"],
    secondaryMuscles: ["triceps_long"],
  },
  {
    id: "overhead-triceps-extension",
    name: "Trizeps über Kopf",
    aliases: ["trizeps über kopf", "overhead triceps extension", "französisches drücken", "skull crusher"],
    primaryMuscles: ["triceps_long"],
    secondaryMuscles: ["triceps_lateral", "triceps_medial"],
  },
  {
    id: "squat",
    name: "Kniebeugen",
    aliases: ["kniebeugen", "squat", "back squat", "langhantelkniebeugen"],
    primaryMuscles: ["rectus_femoris", "vastus_lateralis", "vastus_medialis", "vastus_intermedius", "gluteus_maximus"],
    secondaryMuscles: ["erector_spinae", "gluteus_medius", "biceps_femoris_long", "semitendinosus"],
  },
  {
    id: "leg-press",
    name: "Beinpresse",
    aliases: ["beinpresse", "leg press", "45 grad beinpresse"],
    primaryMuscles: ["rectus_femoris", "vastus_lateralis", "vastus_medialis", "vastus_intermedius"],
    secondaryMuscles: ["gluteus_maximus", "biceps_femoris_long", "semitendinosus"],
  },
  {
    id: "leg-extension",
    name: "Beinstrecker",
    aliases: ["beinstrecker", "leg extension", "beinstreckermaschine"],
    primaryMuscles: ["rectus_femoris", "vastus_lateralis", "vastus_medialis", "vastus_intermedius"],
    secondaryMuscles: [],
  },
  {
    id: "leg-curl",
    name: "Beinbeuger",
    aliases: ["beinbeuger", "leg curl", "lying leg curl", "seated leg curl", "beinbeugermaschine"],
    primaryMuscles: ["biceps_femoris_long", "biceps_femoris_short", "semitendinosus", "semimembranosus"],
    secondaryMuscles: [],
  },
  {
    id: "hip-thrust",
    name: "Hip Thrust",
    aliases: ["hip thrust", "hip thrusts", "beckenheben"],
    primaryMuscles: ["gluteus_maximus"],
    secondaryMuscles: ["gluteus_medius", "biceps_femoris_long", "semitendinosus"],
  },
  {
    id: "adductor-machine",
    name: "Adduktorenmaschine",
    aliases: [
      "adduktorenmaschine",
      "adduktoren",
      "adduktoren maschine",
      "adductor machine",
      "hip adduction",
      "hip adductor",
      "adduktion maschine",
    ],
    primaryMuscles: [
      "adductor_longus",
      "adductor_brevis",
      "adductor_magnus",
      "gracilis",
      "pectineus",
    ],
    secondaryMuscles: [],
  },
  {
    id: "calf-raise",
    name: "Wadenheben",
    aliases: ["wadenheben", "calf raise", "standing calf raise"],
    primaryMuscles: ["gastrocnemius_medial", "gastrocnemius_lateral"],
    secondaryMuscles: ["soleus"],
  },
  {
    id: "seated-calf-raise",
    name: "Wadenheben sitzend",
    aliases: ["wadenheben sitzend", "seated calf raise"],
    primaryMuscles: ["soleus"],
    secondaryMuscles: ["gastrocnemius_medial", "gastrocnemius_lateral"],
  },
  {
    id: "plank",
    name: "Plank",
    aliases: ["plank", "unterarmstütz"],
    primaryMuscles: ["rectus_abdominis", "obliques"],
    secondaryMuscles: ["gluteus_maximus"],
  },
  {
    id: "back-extension",
    name: "Rückenstrecken",
    aliases: ["rückenstrecken", "back extension", "hyperextensions", "hyperextension"],
    primaryMuscles: ["erector_spinae"],
    secondaryMuscles: ["gluteus_maximus", "biceps_femoris_long", "semitendinosus"],
  },
];

function normalizeExerciseName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function findExercise(name: string): ExerciseDefinition | null {
  const normalized = normalizeExerciseName(name);

  if (!normalized) return null;

  return (
    EXERCISES.find((exercise) => {
      const names = [exercise.name, ...exercise.aliases];
      return names.some((candidate) => normalizeExerciseName(candidate) === normalized);
    }) ?? null
  );
}

export function getMuscleInfo(id: MuscleId): MuscleInfo | undefined {
  return MUSCLES.find((muscle) => muscle.id === id);
}
