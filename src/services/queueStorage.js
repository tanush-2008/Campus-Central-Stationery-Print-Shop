
import { sampleQueue, QUEUE_STATUSES } from '../data/sampleQueue';

export const QUEUE_STORAGE_KEY = 'stationery_queue_items';
export const ACTIVE_TOKEN_STORAGE_KEY = 'stationery_active_token_id';

// Load queue from LocalStorage
export function loadQueue() {
  try {
    const savedQueue = localStorage.getItem(QUEUE_STORAGE_KEY);

    if (savedQueue) {
      return JSON.parse(savedQueue);
    }

    const initialQueue = sampleQueue.map((item) => ({
      ...item,
      status: item.status || QUEUE_STATUSES.WAITING,
    }));

    saveQueue(initialQueue);
    return initialQueue;
  } catch (error) {
    console.error('Error loading queue:', error);
    return [...sampleQueue];
  }
}

// Save queue to LocalStorage
export function saveQueue(queue) {
  localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
}

// Load the current student's token
export function loadActiveToken() {
  const tokenId = localStorage.getItem(ACTIVE_TOKEN_STORAGE_KEY);

  if (!tokenId) {
    return null;
  }

  const queue = loadQueue();

  return queue.find((item) => item.id === tokenId) || null;
}

// Save the current student's token ID
export function saveActiveToken(tokenId) {
  if (tokenId) {
    localStorage.setItem(ACTIVE_TOKEN_STORAGE_KEY, tokenId);
  } else {
    localStorage.removeItem(ACTIVE_TOKEN_STORAGE_KEY);
  }
}

// Generate the next unique token number
export function generateNextTokenNumber(queue = loadQueue()) {
  let highestNumber = 0;

  queue.forEach((item) => {
    const number = parseInt(item.tokenNumber.replace('ST-', ''), 10);

    if (!isNaN(number) && number > highestNumber) {
      highestNumber = number;
    }
  });

  return `ST-${String(highestNumber + 1).padStart(3, '0')}`;
}

// Reset queue to initial sample entries
export function resetQueueStorage() {
  const freshQueue = sampleQueue.map((item) => ({
    ...item,
    status: item.status || QUEUE_STATUSES.WAITING,
  }));

  saveQueue(freshQueue);
  saveActiveToken(null);

  return freshQueue;
}
