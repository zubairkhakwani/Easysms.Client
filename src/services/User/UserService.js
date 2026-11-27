import httpClient from "../Base/HttpClient";

export const getCurrentUser = async () => {
  const response = await httpClient.get(`/api/users/me`);
  return response.data;
};

export const getAll = async (httpRequest) => {
  const params = new URLSearchParams({
    pageNumber: String(httpRequest?.pageNo ?? 0),
    pageSize: String(httpRequest?.pageSize ?? 10),
    keyword: httpRequest?.keyword ?? "",
    hasSource: String(!!httpRequest?.hasSource),
    hasReferrer: String(!!httpRequest?.hasReferrer),
    hasNoWalletHistory: String(!!httpRequest?.hasNoWalletHistory),
  });

  const response = await httpClient.get(`/api/users?${params}`);
  return response.data;
};

export const topUpBalance = async (httpRequest) => {
  const response = await httpClient.post(
    `/api/users/${httpRequest.userId}`,
    { amount: httpRequest.amount },
  );
  return response.data;
};

export const correctUserBalance = async (httpRequest) => {
  const response = await httpClient.post(
    `/api/users/${httpRequest.userId}/correction`,
    {
      amount: httpRequest.amount,
      correctionReason: httpRequest.correctionReason,
      correctionReasonText: httpRequest.correctionReasonText,
    },
  );
  return response.data;
};

export const getUsdPkrRate = async () => {
  const response = await httpClient.get(`/api/users/usd-pkr-rate`);
  return response.data;
};

export const commissionWithdraw = async (userId, httpRequest) => {
  const response = await httpClient.post(
    `/api/users/${userId}/commission-withdraw`,
    httpRequest,
  );
  return response.data;
};

export const getDeposts = async (httpRequest) => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const params = new URLSearchParams({
    startDate: httpRequest.startDate,
    endDate: httpRequest.endDate,
    pageNumber: String(httpRequest.pageNo ?? 0),
    pageSize: String(httpRequest.pageSize ?? 10),
    timezone,
  });

  if (httpRequest.keyword) {
    params.append("keyword", httpRequest.keyword);
  }

  if (httpRequest.depositType) {
    params.append("depositType", httpRequest.depositType);
  }

  const response = await httpClient.post(`/api/users/deposits?${params}`);
  return response.data;
};

// User wallet ledger — maps to GET /api/users/me/history
export const getMyWalletHistory = async (httpRequest) => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const params = new URLSearchParams({
    pageNumber: String(httpRequest.pageNo ?? 0),
    pageSize: String(httpRequest.pageSize ?? 10),
    timezone,
  });

  if (httpRequest.filters?.keyword) {
    params.append("keyword", httpRequest.filters.keyword);
  }
  if (httpRequest.filters?.startDate) {
    params.append("startDate", httpRequest.filters.startDate);
  }
  if (httpRequest.filters?.endDate) {
    params.append("endDate", httpRequest.filters.endDate);
  }
  if (httpRequest.filters?.type) {
    params.append("type", httpRequest.filters.type);
  }

  const response = await httpClient.get(`/api/users/me/history?${params}`);
  return response.data;
};
