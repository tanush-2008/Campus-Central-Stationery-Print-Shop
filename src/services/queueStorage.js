import { sampleQueue } from "../data/sampleQueue";

const QUEUE_KEY = "campus_stationery_queue_v1";
const ACTIVE_TOKEN_KEY = "campus_stationery_active_token_id_v1";
const QUEUE_EVENT = "campus-stationery-queue-updated";

const VALID_STATUSES = new Set(["Waiting", "Currently Serving", "Completed"]);

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(QUEUE_EVENT));
  }
}

function normalizeToken(entry) {
  if (!entry || typeof entry !== "object") return null;
  const status = VALID_STATUSES.has(entry.status) ? entry.status : "Waiting";
  return {
    id: String(entry.id || `tok-${Date.now()}`),
    tokenNumber: String(entry.tokenNumber || "ST-001"),
    studentName: String(entry.studentName || ""),
    studentId: String(entry.studentId || ""),
    department: String(entry.department || ""),
    yearOfStudy: String(entry.yearOfStudy || ""),
    serviceType: String(entry.serviceType || "Other"),
    description: String(entry.description || ""),
    status,
    createdAt: entry.createdAt || new Date().toISOString(),
  };
}

export function generateNextTokenNumber(queue = []) {
  const prefixMatch = queue
    .map((item) => String(item?.tokenNumber || ""))
    .map((code) => code.match(/^([A-Za-z]+-)?(\d+)$/))
    .filter(Boolean);

  const prefix = prefixMatch[0]?.[1] || "ST-";
  const width = Math.max(
    3,
    ...prefixMatch.map((match) => match[2].length)
  );
  const maxNum = prefixMatch.reduce(
    (max, match) => Math.max(max, Number(match[2])),
    0
  );

  return `${prefix}${String(maxNum + 1).padStart(width, "0")}`;
}

export function loadQueue() {
  if (typeof window === "undefined") return [...sampleQueue];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) {
      const seeded = sampleQueue.map(normalizeToken).filter(Boolean);
      window.localStorage.setItem(QUEUE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...sampleQueue];
    return parsed.map(normalizeToken).filter(Boolean);
  } catch {
    return [...sampleQueue];
  }
}

export function saveQueue(tokens) {
  if (typeof window === "undefined") return [];
  const normalized = (Array.isArray(tokens) ? tokens : [])
    .map(normalizeToken)
    .filter(Boolean);
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(normalized));
    notifyChange();
  } catch {
    // Ignore storage quota errors
  }
  return normalized;
}

export function loadActiveToken() {
  if (typeof window === "undefined") return null;
  try {
    const activeId = window.localStorage.getItem(ACTIVE_TOKEN_KEY);
    if (!activeId) return null;
    const queue = loadQueue();
    return queue.find((item) => item.id === activeId) || null;
  } catch {
    return null;
  }
}

export function saveActiveToken(tokenOrId) {
  if (typeof window === "undefined") return;
  const id =
    typeof tokenOrId === "string" ? tokenOrId : tokenOrId?.id || "";
  try {
    if (id) {
      window.localStorage.setItem(ACTIVE_TOKEN_KEY, id);
    } else {
      window.localStorage.removeItem(ACTIVE_TOKEN_KEY);
    }
    notifyChange();
  } catch {
    // Ignore storage errors
  }
}

export function resetQueueStorage() {
  if (typeof window === "undefined") return [...sampleQueue];
  try {
    window.localStorage.removeItem(ACTIVE_TOKEN_KEY);
    const seeded = sampleQueue.map(normalizeToken).filter(Boolean);
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(seeded));
    notifyChange();
    return seeded;
  } catch {
    return [...sampleQueue];
  }
}

export function subscribeQueue(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event) => {
    if (!event.key || event.key === QUEUE_KEY || event.key === ACTIVE_TOKEN_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(QUEUE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(QUEUE_EVENT, callback);
  };
}

export function getNowServingToken(queue = []) {
  if (!Array.isArray(queue)) return null;
  const serving = queue
    .filter((item) => item?.status === "Currently Serving")
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return serving[0] || null;
}
