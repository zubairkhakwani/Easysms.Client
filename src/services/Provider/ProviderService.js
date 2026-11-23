import httpClient from "../Base/HttpClient";

export const getProviders = async () => {
  const response = await httpClient.get("/api/providers");
  return response.data.data;
};

export const getProvidersInfo = async () => {
  const response = await httpClient.get("/api/providers/info");
  return response.data;
};

export const getProvidersHistory = async ({
  startDate,
  endDate,
  provider,
  pageNo,
  pageSize,
  user,
  country = "",
}) => {
  const queryParams = new URLSearchParams({
    start: startDate,
    end: endDate,
    provider: provider,
    pageNumber: pageNo,
    pageSize: pageSize,
    user: user,
    country: country,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }).toString();

  const response = await httpClient.get(
    `/api/providers/history?${queryParams}`,
  );
  return response.data;
};

export const getUserActivationSummary = async ({
  startDate,
  endDate,
  provider,
  pageNo,
  pageSize,
  user,
  country = "",
  sortBy = "Purchased",
  sortDir = "Desc",
}) => {
  const queryParams = new URLSearchParams({
    start: startDate,
    end: endDate,
    provider: provider,
    pageNumber: pageNo,
    pageSize: pageSize,
    user: user,
    country: country,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    sortBy,
    sortDir,
  }).toString();

  const response = await httpClient.get(
    `/api/providers/user-activation-summary?${queryParams}`,
  );
  return response.data;
};

export const getProviderPerformance = async ({
  provider,
  pageNo,
  pageSize,
  country = "",
  sortBy = "SuccessRate",
  sortDir = "Desc",
}) => {
  const queryParams = new URLSearchParams({
    provider: provider,
    pageNumber: pageNo,
    pageSize: pageSize,
    country: country,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    sortBy,
    sortDir,
  }).toString();

  const response = await httpClient.get(
    `/api/providers/performance?${queryParams}`,
  );
  return response.data;
};

export const getPhysicalProviderInfo = async (countryId) => {
  const params = countryId ? `?countryId=${encodeURIComponent(countryId)}` : "";
  const response = await httpClient.get(
    `/api/providers/physical-info${params}`,
  );
  return response.data.data;
};

/** Server-driven country list with per-country stock (physical provider only). */
export const getPhysicalCountries = async () => {
  const response = await httpClient.get(`/api/providers/physical-countries`);
  return response.data.data ?? [];
};

export const getServices = async (providerId) => {
  const response = await httpClient.get(
    `/api/providers/${providerId}/services`,
  );
  return response.data;
};

export const getCountries = async (providerId) => {
  const response = await httpClient.get(
    `/api/providers/${providerId}/countries`,
  );
  return response.data.data;
};

export const getCountriesMetaData = async (providerId, serviceId) => {
  const response = await httpClient.get(
    `/api/providers/${providerId}/services/${serviceId}/countries`,
  );
  return response.data.data;
};

export const getEmailsMetaData = async (providerId, serviceId) => {
  const response = await httpClient.get(
    `/api/providers/${providerId}/services/${serviceId}/email-metadata`,
  );
  return response.data;
};

export const getOperators_Pricings = async (
  providerId,
  serviceId,
  countryId,
) => {
  const response = await httpClient.get(
    `/api/providers/${providerId}/services/${serviceId}/countries/${countryId}/current-prices`,
  );
  return response.data.data;
};

export const requestNumber = async (
  providerId,
  serviceId,
  countryId,
  payload,
) => {
  const response = await httpClient.post(
    `/api/providers/${providerId}/services/${serviceId}/countries/${countryId}/request-number`,
    payload,
  );
  return response.data;
};

export const requestEmail = async (providerId, payload) => {
  const response = await httpClient.post(
    `/api/providers/${providerId}/request-email
    `,
    payload,
  );
  return response.data;
};

export const getProvidersProfit = async () => {
  const response = await httpClient.get("/api/providers/profit");
  return response.data;
};

export const configureProvidersProfit = async (httpRequest) => {
  const response = await httpClient.post("/api/providers/profit", httpRequest);
  return response.data;
};

export const getPhysicalNumberStatus = async () => {
  const response = await httpClient.get("/api/providers/physical-status");
  return response.data;
};

export const configurePhysicalNumberStatus = async (httpRequest) => {
  const response = await httpClient.post(
    "/api/providers/physical-status",
    httpRequest,
  );
  return response.data;
};

export const addPhysicalNumberCountry = async (httpRequest) => {
  const response = await httpClient.post(
    "/api/providers/physical-countries",
    httpRequest,
  );
  return response.data;
};

export const updatePhysicalNumberCountry = async (httpRequest) => {
  const response = await httpClient.post(
    `/api/providers/physical-countries/${httpRequest.id}/edit`,
    httpRequest,
  );
  return response.data;
};

export const deletePhysicalNumberCountry = async (id) => {
  const response = await httpClient.delete(
    `/api/providers/physical-countries/${id}`,
  );
  return response.data;
};

export const configureUsdPkrRateSettings = async (httpRequest) => {
  const response = await httpClient.post(
    "/api/providers/usd-pkr-rate",
    httpRequest,
  );
  return response.data;
};
