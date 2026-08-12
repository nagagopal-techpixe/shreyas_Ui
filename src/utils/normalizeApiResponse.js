export const normalizeApiArray = (result) => {
  if (Array.isArray(result)) return result;

  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.roles)) return result.roles;
  if (Array.isArray(result?.users)) return result.users;
  if (Array.isArray(result?.customers)) return result.customers;
  if (Array.isArray(result?.plots)) return result.plots;
  if (Array.isArray(result?.enquiries)) return result.enquiries;
  if (Array.isArray(result?.siteVisits)) return result.siteVisits;

  return [];
};