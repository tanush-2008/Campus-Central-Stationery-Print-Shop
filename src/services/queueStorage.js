import {
  DEFAULT_AVG_SERVICE_MINUTES,
  QUEUE_STATUSES,
  SERVICE_CATEGORIES,
  YEAR_OPTIONS,
  sampleQueue,
} from '../data/sampleQueue';

export const QUEUE_STORAGE_KEY = 'stationery_queue_items';
export const ACTIVE_TOKEN_STORAGE_KEY = 'stationery_active_token_id';
export const AVG_DURATION_STORAGE_KEY = 'stationery_avg_service_minutes';
export const LAST_TOKEN_SEQ_KEY = 'stationery_last_token_seq';
export const STUDENT_PROFILE_KEY = 'stationery_student_profile';
export const ADMIN_SESSION_KEY = 'stationery_admin_unlocked';
export const QUEUE_UPDATED_EVENT = 'stationery_queue_updated';

export const DEMO_ADMIN_PIN = '1234';
export const MIN_AVG_SERVICE_MINUTES = 1;
export const MAX_AVG_SERVICE_MINUTES = 60;

const VALID_STATUSES = new Set(Object.values(QUEUE_STATUSES));

function cloneSampleQueue() {
  return sampleQueue.map((item) => ({ ...item }));
}

function isBrowserStorageAvailable() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function isSessionStorageAvailable() {
  return (
    typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined'
  );
}

function notifyQueueUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(QUEUE_UPDATED_EVENT));
  }
}

function isValidQueueEntry(entry) {
  return (
    entry &&
    typeof entry === 'object' &&
    typeof entry.id === 'string' &&
    entry.id.trim().length > 0 &&
    typeof entry.tokenNumber === 'string' &&
    entry.tokenNumber.trim().length > 0 &&
    typeof entry.studentName === 'string' &&
    typeof entry.studentId === 'string' &&
    typeof entry.department === 'string' &&
    typeof entry.serviceType === 'string' &&
    VALID_STATUSES.has(entry.status)
  );
}

/**
 * Extract the trailing numeric sequence from a token number (e.g., "ST-009" -> 9).
 */
export function parseTokenSequence(tokenNumber = '') {
  const match = String(tokenNumber).match(/(\d+)$/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

function getStoredLastSequence() {
  if (!isBrowserStorageAvailable()) return 0;
  try {
    const raw = window.localStorage.getItem(LAST_TOKEN_SEQ_KEY);
    const parsed = Number.parseInt(raw || '0', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function recordMaxTokenSequence(queue = []) {
  if (!isBrowserStorageAvailable()) return;
  const maxInQueue = queue.reduce(
    (max, item) => Math.max(max, parseTokenSequence(item?.tokenNumber)),
    0
  );
  const nextHighWater = Math.max(getStoredLastSequence(), maxInQueue);
  if (nextHighWater > 0) {
    try {
      window.localStorage.setItem(LAST_TOKEN_SEQ_KEY, String(nextHighWater));
    } catch {
      // Ignore quota/storage errors
    }
  }
}

/**
 * Sort queue entries in First-Come, First-Served (FCFS) order.
 * Primary: createdAt ascending. Secondary: numeric token sequence ascending.
 */
export function sortQueueFCFS(queue = []) {
  return [...queue].sort((a, b) => {
    const timeA = Date.parse(a.createdAt || '');
    const timeB = Date.parse(b.createdAt || '');
    const validTimeA = Number.isFinite(timeA);
    const validTimeB = Number.isFinite(timeB);

    if (validTimeA && validTimeB && timeA !== timeB) {
      return timeA - timeB;
    }

    return parseTokenSequence(a.tokenNumber) - parseTokenSequence(b.tokenNumber);
  });
}

/**
 * Enforce the single Currently Serving rule and FCFS ordering on a queue array.
 */
function normalizeSingleServing(queue) {
  const ordered = sortQueueFCFS(queue);
  let servingSeen = false;

  return ordered.map((item) => {
    if (item.status === QUEUE_STATUSES.SERVING) {
      if (!servingSeen) {
        servingSeen = true;
        return item;
      }
      return { ...item, status: QUEUE_STATUSES.WAITING };
    }
    return item;
  });
}

function seedSampleQueue() {
  const seeded = cloneSampleQueue();
  if (isBrowserStorageAvailable()) {
    try {
      window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(seeded));
      recordMaxTokenSequence(seeded);
    } catch {
      // Ignore storage quota or restricted-mode errors
    }
  }
  return seeded;
}

/**
 * Load queue items from LocalStorage safely.
 * Seeds LocalStorage with sampleQueue on first load or if stored JSON is malformed.
 */
export function loadQueue() {
  if (!isBrowserStorageAvailable()) {
    return cloneSampleQueue();
  }

  try {
    const raw = window.localStorage.getItem(QUEUE_STORAGE_KEY);
    if (raw === null) {
      return seedSampleQueue();
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidQueueEntry)) {
      return seedSampleQueue();
    }

    const normalized = normalizeSingleServing(parsed);
    recordMaxTokenSequence(normalized);
    return normalized;
  } catch (error) {
    console.warn('Queue storage was unreadable; resetting to sample queue.', error);
    return seedSampleQueue();
  }
}

/**
 * Normalize and persist the queue array to LocalStorage, then notify listeners.
 */
export function saveQueue(queue) {
  const safeQueue = Array.isArray(queue) ? normalizeSingleServing(queue) : [];
  recordMaxTokenSequence(safeQueue);
  if (isBrowserStorageAvailable()) {
    try {
      window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(safeQueue));
    } catch (error) {
      console.error('Failed to persist queue to LocalStorage:', error);
    }
  }
  notifyQueueUpdated();
  return safeQueue;
}

/**
 * Load the configured average service duration (in minutes per token).
 */
export function loadAvgServiceDuration() {
  if (!isBrowserStorageAvailable()) {
    return DEFAULT_AVG_SERVICE_MINUTES;
  }

  try {
    const raw = window.localStorage.getItem(AVG_DURATION_STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_AVG_SERVICE_MINUTES;
    }
    const parsed = Number.parseInt(raw, 10);
    if (
      !Number.isFinite(parsed) ||
      parsed < MIN_AVG_SERVICE_MINUTES ||
      parsed > MAX_AVG_SERVICE_MINUTES
    ) {
      return DEFAULT_AVG_SERVICE_MINUTES;
    }
    return parsed;
  } catch {
    return DEFAULT_AVG_SERVICE_MINUTES;
  }
}

/**
 * Persist a configured average service duration (1-60 minutes) and notify listeners.
 */
export function saveAvgServiceDuration(minutes) {
  const parsed = Number.parseInt(String(minutes), 10);
  if (
    !Number.isFinite(parsed) ||
    parsed < MIN_AVG_SERVICE_MINUTES ||
    parsed > MAX_AVG_SERVICE_MINUTES
  ) {
    throw new Error(
      `Average service duration must be between ${MIN_AVG_SERVICE_MINUTES} and ${MAX_AVG_SERVICE_MINUTES} minutes.`
    );
  }

  if (isBrowserStorageAvailable()) {
    try {
      window.localStorage.setItem(AVG_DURATION_STORAGE_KEY, String(parsed));
    } catch (error) {
      console.error('Failed to persist average service duration:', error);
    }
  }
  notifyQueueUpdated();
  return parsed;
}

/**
 * Calculate estimated waiting time in minutes from people ahead and configured duration.
 */
export function calculateEstimatedWaitMinutes(
  peopleAhead,
  avgServiceMinutes = loadAvgServiceDuration()
) {
  const safeAhead = Math.max(0, Number(peopleAhead) || 0);
  const safeDuration = Math.max(
    MIN_AVG_SERVICE_MINUTES,
    Number(avgServiceMinutes) || DEFAULT_AVG_SERVICE_MINUTES
  );
  return safeAhead * safeDuration;
}

export function formatWaitTime(minutes) {
  const safe = Math.max(0, Math.round(Number(minutes) || 0));
  if (safe === 0) {
    return '0 mins';
  }
  return `~${safe} ${safe === 1 ? 'min' : 'mins'}`;
}

/**
 * Determine whether the shop is open for a given Date (Mon - Sat, 8:30 AM - 6:00 PM).
 */
export function isShopOpenNow(date = new Date()) {
  const day = date.getDay(); // 0 = Sun, 1..6 = Mon..Sat
  if (day === 0) return false;
  const minutesOfDay = date.getHours() * 60 + date.getMinutes();
  return minutesOfDay >= 8 * 60 + 30 && minutesOfDay < 18 * 60;
}

/**
 * Saved student profile helpers (remember details across token requests).
 */
export function loadSavedStudentProfile() {
  if (!isBrowserStorageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      studentId: typeof parsed.studentId === 'string' ? parsed.studentId : '',
      department: typeof parsed.department === 'string' ? parsed.department : '',
      yearOfStudy: YEAR_OPTIONS.includes(parsed.yearOfStudy)
        ? parsed.yearOfStudy
        : YEAR_OPTIONS[0],
    };
  } catch {
    return null;
  }
}

export function saveStudentProfile(profile) {
  if (!isBrowserStorageAvailable() || !profile) return;
  try {
    window.localStorage.setItem(
      STUDENT_PROFILE_KEY,
      JSON.stringify({
        studentName: String(profile.studentName || '').trim(),
        studentId: String(profile.studentId || '').trim().toUpperCase(),
        department: String(profile.department || '').trim(),
        yearOfStudy: YEAR_OPTIONS.includes(profile.yearOfStudy)
          ? profile.yearOfStudy
          : YEAR_OPTIONS[0],
      })
    );
  } catch {
    // Ignore quota errors
  }
}

export function clearSavedStudentProfile() {
  if (!isBrowserStorageAvailable()) return;
  try {
    window.localStorage.removeItem(STUDENT_PROFILE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Lightweight session-based Admin PIN gate helpers (demo UI guard).
 */
export function isAdminUnlocked() {
  if (!isSessionStorageAvailable()) return false;
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function unlockAdminSession(pin) {
  if (String(pin || '').trim() !== DEMO_ADMIN_PIN) {
    return false;
  }
  if (isSessionStorageAvailable()) {
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } catch {
      // Ignore sessionStorage errors
    }
  }
  return true;
}

export function lockAdminSession() {
  if (!isSessionStorageAvailable()) return;
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore sessionStorage errors
  }
}

/**
 * Read the persisted active token ID string (or null).
 */
export function loadActiveTokenId() {
  if (!isBrowserStorageAvailable()) {
    return null;
  }
  try {
    return window.localStorage.getItem(ACTIVE_TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

/**
 * Retrieve the currently active student's token matched against the queue.
 */
export function loadActiveToken(queueOverride) {
  const activeId = loadActiveTokenId();
  if (!activeId) {
    return null;
  }
  const queue = Array.isArray(queueOverride) ? queueOverride : loadQueue();
  return queue.find((item) => item.id === activeId) || null;
}

/**
 * Save the generated token ID for the current student (or clear it if falsy).
 */
export function saveActiveToken(tokenId) {
  if (isBrowserStorageAvailable()) {
    try {
      if (tokenId) {
        window.localStorage.setItem(ACTIVE_TOKEN_STORAGE_KEY, String(tokenId));
      } else {
        window.localStorage.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
      }
    } catch (error) {
      console.error('Failed to persist active token ID:', error);
    }
  }
  notifyQueueUpdated();
}

/**
 * Look up a token by token number (e.g. "ST-005" or "5") or student ID.
 */
export function findTokenInQueue(query, queueOverride) {
  const normalized = String(query || '').trim().toUpperCase();
  if (!normalized) return null;

  const queue = Array.isArray(queueOverride) ? queueOverride : loadQueue();
  const numericOnly = /^\d+$/.test(normalized)
    ? `ST-${normalized.padStart(3, '0')}`
    : null;

  return (
    queue.find((item) => {
      const tokenUpper = item.tokenNumber.toUpperCase();
      const idUpper = item.studentId.toUpperCase();
      return (
        tokenUpper === normalized ||
        (numericOnly && tokenUpper === numericOnly) ||
        idUpper === normalized
      );
    }) || null
  );
}

/**
 * Generate the next unique sequential token number (e.g., ST-010).
 * Uses both the current queue and high-water sequence so cancelled/cleared
 * tokens never cause duplicate token numbers.
 */
export function generateNextTokenNumber(queue = []) {
  const maxInQueue = queue.reduce(
    (max, item) => Math.max(max, parseTokenSequence(item?.tokenNumber)),
    0
  );
  const highest = Math.max(maxInQueue, getStoredLastSequence());

  return `ST-${String(highest + 1).padStart(3, '0')}`;
}

/**
 * Generate a unique string ID for a new token entry.
 */
export function generateNextTokenId(queue = []) {
  const existingIds = new Set(queue.map((item) => item.id));
  const maxIdNum = queue.reduce((max, item) => {
    const match = String(item?.id || '').match(/^tok-(\d+)$/);
    const num = match ? Number.parseInt(match[1], 10) : 0;
    return num > max ? num : max;
  }, 100);

  let candidate = `tok-${maxIdNum + 1}`;
  let offset = 1;
  while (existingIds.has(candidate)) {
    offset += 1;
    candidate = `tok-${maxIdNum + offset}`;
  }
  return candidate;
}

/**
 * Reset queue data back to the initial sample entries, clear active token,
 * and restore default average service duration and token sequence.
 */
export function resetQueueStorage() {
  const freshQueue = cloneSampleQueue();
  if (isBrowserStorageAvailable()) {
    try {
      window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(freshQueue));
      window.localStorage.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(AVG_DURATION_STORAGE_KEY);
      window.localStorage.removeItem(LAST_TOKEN_SEQ_KEY);
      recordMaxTokenSequence(freshQueue);
    } catch (error) {
      console.error('Failed to reset queue storage:', error);
    }
  }
  notifyQueueUpdated();
  return freshQueue;
}

/**
 * Subscribe to queue and config updates across the current tab and other browser tabs.
 */
export function subscribeToQueueUpdates(onChange) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleStorage = (event) => {
    if (
      event.key === null ||
      event.key === QUEUE_STORAGE_KEY ||
      event.key === ACTIVE_TOKEN_STORAGE_KEY ||
      event.key === AVG_DURATION_STORAGE_KEY
    ) {
      onChange();
    }
  };

  window.addEventListener(QUEUE_UPDATED_EVENT, onChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(QUEUE_UPDATED_EVENT, onChange);
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * Derived queue views, tab filters, and statistics.
 */
export function getCurrentlyServingToken(queue = []) {
  return queue.find((item) => item.status === QUEUE_STATUSES.SERVING) || null;
}

export function getWaitingQueue(queue = []) {
  return sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.WAITING)
  );
}

export function getCompletedQueue(queue = []) {
  return sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.COMPLETED)
  );
}

export function getActiveQueue(queue = []) {
  const serving = getCurrentlyServingToken(queue);
  const waiting = getWaitingQueue(queue);
  return serving ? [serving, ...waiting] : waiting;
}

export function filterQueueByTab(queue = [], tabId = 'all') {
  if (tabId === 'active') return getActiveQueue(queue);
  if (tabId === 'waiting') return getWaitingQueue(queue);
  if (tabId === 'completed') return getCompletedQueue(queue);
  return [...getActiveQueue(queue), ...getCompletedQueue(queue)];
}

export function getServiceBreakdown(queue = []) {
  const active = getActiveQueue(queue);
  return SERVICE_CATEGORIES.map((category) => ({
    category,
    activeCount: active.filter((item) => item.serviceType === category).length,
  }));
}

export function getQueueStats(
  queue = [],
  avgServiceMinutes = loadAvgServiceDuration()
) {
  const serving = getCurrentlyServingToken(queue);
  const waitingCount = queue.filter((i) => i.status === QUEUE_STATUSES.WAITING).length;
  const completedCount = queue.filter((i) => i.status === QUEUE_STATUSES.COMPLETED).length;
  const peopleAhead = waitingCount + (serving ? 1 : 0);

  return {
    total: queue.length,
    waiting: waitingCount,
    serving,
    completed: completedCount,
    peopleAhead,
    avgServiceMinutes,
    estimatedWaitMinutes: calculateEstimatedWaitMinutes(
      peopleAhead,
      avgServiceMinutes
    ),
  };
}

export function getQueueTabCounts(stats) {
  return {
    all: stats.total,
    active: stats.waiting + (stats.serving ? 1 : 0),
    waiting: stats.waiting,
    completed: stats.completed,
  };
}

/**
 * Compute position and estimated waiting time for a specific token.
 */
export function getTokenPositionInfo(
  token,
  queue = [],
  avgServiceMinutes = loadAvgServiceDuration()
) {
  if (!token) {
    return null;
  }

  if (token.status === QUEUE_STATUSES.SERVING) {
    return {
      status: QUEUE_STATUSES.SERVING,
      aheadCount: 0,
      totalAhead: 0,
      position: 0,
      estimatedMinutes: 0,
      avgServiceMinutes,
      message: 'Your token is currently being served at the counter.',
    };
  }

  if (token.status === QUEUE_STATUSES.COMPLETED) {
    return {
      status: QUEUE_STATUSES.COMPLETED,
      aheadCount: 0,
      totalAhead: 0,
      position: null,
      estimatedMinutes: 0,
      avgServiceMinutes,
      message: 'Your request has been completed.',
    };
  }

  const waiting = getWaitingQueue(queue);
  const index = waiting.findIndex((item) => item.id === token.id);
  if (index === -1) {
    return {
      status: token.status,
      aheadCount: 0,
      totalAhead: 0,
      position: null,
      estimatedMinutes: 0,
      avgServiceMinutes,
      message: 'Queue position unavailable.',
    };
  }

  const hasServing = Boolean(getCurrentlyServingToken(queue));
  const waitingAhead = index;
  const totalAhead = waitingAhead + (hasServing ? 1 : 0);
  const estimatedMinutes = calculateEstimatedWaitMinutes(
    totalAhead,
    avgServiceMinutes
  );

  return {
    status: QUEUE_STATUSES.WAITING,
    aheadCount: waitingAhead,
    totalAhead,
    position: index + 1,
    estimatedMinutes,
    avgServiceMinutes,
    message:
      totalAhead === 0
        ? 'You are next in line!'
        : `${totalAhead} ${totalAhead === 1 ? 'person' : 'people'} ahead (${hasServing ? `1 serving, ${waitingAhead} waiting` : `${waitingAhead} waiting`}).`,
  };
}

/**
 * Create a new queue token entry from validated form data and persist it.
 */
export function addTokenToQueue(formData) {
  const studentName = String(formData?.studentName || '').trim();
  const studentId = String(formData?.studentId || '').trim().toUpperCase();
  const department = String(formData?.department || '').trim();
  const yearOfStudy = String(formData?.yearOfStudy || '').trim();
  const serviceType = String(formData?.serviceType || '').trim();
  const description = String(formData?.description || '').trim();

  if (!studentName || !studentId || !department) {
    throw new Error('Student name, student ID, and department are required.');
  }
  if (!SERVICE_CATEGORIES.includes(serviceType)) {
    throw new Error('Invalid service category.');
  }

  const currentQueue = loadQueue();
  const newToken = {
    id: generateNextTokenId(currentQueue),
    tokenNumber: generateNextTokenNumber(currentQueue),
    studentName,
    studentId,
    department,
    yearOfStudy,
    serviceType,
    description,
    status: QUEUE_STATUSES.WAITING,
    createdAt: new Date().toISOString(),
  };

  const updatedQueue = saveQueue([...currentQueue, newToken]);
  saveActiveToken(newToken.id);
  saveStudentProfile({ studentName, studentId, department, yearOfStudy });

  return { token: newToken, queue: updatedQueue };
}

/**
 * Allow a student to cancel their own Waiting token.
 */
export function cancelWaitingToken(tokenId) {
  const currentQueue = loadQueue();
  const target = currentQueue.find((item) => item.id === tokenId);
  if (!target || target.status !== QUEUE_STATUSES.WAITING) {
    return { queue: currentQueue, cancelledToken: null, changed: false };
  }

  recordMaxTokenSequence(currentQueue);
  const updatedQueue = saveQueue(
    currentQueue.filter((item) => item.id !== tokenId)
  );
  if (loadActiveTokenId() === tokenId) {
    saveActiveToken(null);
  }

  return {
    queue: updatedQueue,
    cancelledToken: target,
    changed: true,
  };
}

/**
 * Remove completed tokens from the queue table while preserving token sequence.
 */
export function clearCompletedTokens() {
  const currentQueue = loadQueue();
  const completedCount = currentQueue.filter(
    (item) => item.status === QUEUE_STATUSES.COMPLETED
  ).length;

  if (completedCount === 0) {
    return { queue: currentQueue, removedCount: 0, changed: false };
  }

  recordMaxTokenSequence(currentQueue);
  const activeOnly = currentQueue.filter(
    (item) => item.status !== QUEUE_STATUSES.COMPLETED
  );
  const updatedQueue = saveQueue(activeOnly);

  if (loadActiveTokenId() && !updatedQueue.some((i) => i.id === loadActiveTokenId())) {
    saveActiveToken(null);
  }

  return {
    queue: updatedQueue,
    removedCount: completedCount,
    changed: true,
  };
}

/**
 * Advance the queue: complete the currently serving token (if any)
 * and promote the earliest FCFS waiting token to Currently Serving.
 */
export function callNextToken() {
  const currentQueue = loadQueue();
  const serving = getCurrentlyServingToken(currentQueue);
  const waiting = getWaitingQueue(currentQueue);
  const nextWaiting = waiting[0] || null;

  if (!serving && !nextWaiting) {
    return {
      queue: currentQueue,
      previousToken: null,
      nextToken: null,
      changed: false,
    };
  }

  const updatedQueue = saveQueue(
    currentQueue.map((item) => {
      if (serving && item.id === serving.id) {
        return { ...item, status: QUEUE_STATUSES.COMPLETED };
      }
      if (nextWaiting && item.id === nextWaiting.id) {
        return { ...item, status: QUEUE_STATUSES.SERVING };
      }
      return item;
    })
  );

  return {
    queue: updatedQueue,
    previousToken: serving,
    nextToken: nextWaiting
      ? { ...nextWaiting, status: QUEUE_STATUSES.SERVING }
      : null,
    changed: true,
  };
}

/**
 * Manually move a waiting token to Currently Serving.
 * Any previously serving token is marked Completed to enforce the single-serving rule.
 */
export function markTokenServing(tokenId) {
  const currentQueue = loadQueue();
  const target = currentQueue.find((item) => item.id === tokenId);
  if (
    !target ||
    target.status === QUEUE_STATUSES.SERVING ||
    target.status === QUEUE_STATUSES.COMPLETED
  ) {
    return {
      queue: currentQueue,
      target: target || null,
      previousToken: null,
      changed: false,
    };
  }

  const previousServing = getCurrentlyServingToken(currentQueue);
  const updatedQueue = saveQueue(
    currentQueue.map((item) => {
      if (item.id === tokenId) {
        return { ...item, status: QUEUE_STATUSES.SERVING };
      }
      if (item.status === QUEUE_STATUSES.SERVING) {
        return { ...item, status: QUEUE_STATUSES.COMPLETED };
      }
      return item;
    })
  );

  return {
    queue: updatedQueue,
    target: { ...target, status: QUEUE_STATUSES.SERVING },
    previousToken: previousServing,
    changed: true,
  };
}

/**
 * Return a Currently Serving (no-show) token back to the Waiting queue.
 */
export function requeueServingToken(tokenId) {
  const currentQueue = loadQueue();
  const target = currentQueue.find((item) => item.id === tokenId);
  if (!target || target.status !== QUEUE_STATUSES.SERVING) {
    return { queue: currentQueue, target: target || null, changed: false };
  }

  const updatedQueue = saveQueue(
    currentQueue.map((item) =>
      item.id === tokenId ? { ...item, status: QUEUE_STATUSES.WAITING } : item
    )
  );

  return {
    queue: updatedQueue,
    target: { ...target, status: QUEUE_STATUSES.WAITING },
    changed: true,
  };
}

/**
 * Mark a specific token as Completed (removing it from the active waiting queue).
 */
export function markTokenCompleted(tokenId) {
  const currentQueue = loadQueue();
  const target = currentQueue.find((item) => item.id === tokenId);
  if (!target || target.status === QUEUE_STATUSES.COMPLETED) {
    return { queue: currentQueue, target: target || null, changed: false };
  }

  const updatedQueue = saveQueue(
    currentQueue.map((item) =>
      item.id === tokenId ? { ...item, status: QUEUE_STATUSES.COMPLETED } : item
    )
  );

  return {
    queue: updatedQueue,
    target: { ...target, status: QUEUE_STATUSES.COMPLETED },
    changed: true,
  };
}

/**
 * Build an RFC-4180 CSV export string for queue entries.
 */
function escapeCsvField(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildQueueCsv(items = []) {
  const headers = [
    'Token Number',
    'Student Name',
    'Student ID',
    'Department',
    'Year of Study',
    'Service Type',
    'Notes',
    'Status',
    'Created At',
  ];

  const rows = items.map((item) =>
    [
      item.tokenNumber,
      item.studentName,
      item.studentId,
      item.department,
      item.yearOfStudy || '',
      item.serviceType,
      item.description || '',
      item.status,
      item.createdAt,
    ]
      .map(escapeCsvField)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\r\n');
}

/**
 * Shared timestamp formatting helper.
 */
function formatTimestamp(isoString, options, fallback) {
  if (!isoString) {
    return fallback;
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return fallback === '' ? '' : String(isoString);
  }
  return new Intl.DateTimeFormat(undefined, options).format(date);
}

export function formatDateTime(isoString) {
  return formatTimestamp(
    isoString,
    {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    },
    'N/A'
  );
}

export function formatTimeOnly(isoString) {
  return formatTimestamp(
    isoString,
    { hour: 'numeric', minute: '2-digit' },
    ''
  );
}

export function maskStudentName(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'Student';
  }
  if (parts.length === 1) {
    const word = parts[0];
    return word.length <= 2
      ? `${word[0]}*`
      : `${word.slice(0, 2)}${'*'.repeat(Math.min(3, word.length - 2))}`;
  }
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function maskStudentId(id = '') {
  const trimmed = String(id).trim();
  if (trimmed.length <= 4) {
    return trimmed;
  }
  return `${trimmed.slice(0, 2)}${'•'.repeat(Math.max(2, trimmed.length - 4))}${trimmed.slice(-2)}`;
}
