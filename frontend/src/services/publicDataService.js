import api from "./api";

// Short-lived in-memory cache shared by public marketplace pages.
// It also deduplicates simultaneous requests while a fetch is in flight.
const CACHE_TTL_MS = 60_000;
let activitiesCache = null;
let activitiesRequest = null;

export const getPublicActivities = async ({ force = false } = {}) => {
  const isFresh =
    activitiesCache && Date.now() - activitiesCache.timestamp < CACHE_TTL_MS;

  if (!force && isFresh) {
    return activitiesCache.data;
  }

  if (!force && activitiesRequest) {
    return activitiesRequest;
  }

  activitiesRequest = api
    .get("/activities")
    .then((response) => {
      const data = response.data.activities || [];
      activitiesCache = { data, timestamp: Date.now() };
      return data;
    })
    .catch((error) => {
      activitiesCache = null;
      throw error;
    })
    .finally(() => {
      activitiesRequest = null;
    });

  return activitiesRequest;
};

export const invalidatePublicActivities = () => {
  activitiesCache = null;
};
