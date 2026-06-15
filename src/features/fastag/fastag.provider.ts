type FastagProviderTransaction = {
  amount: number;
  tollPlaza: string;
  transactionDate: Date;
  providerTransactionId: string | null;
  balanceAfter?: number | null;
  rawPayload: Record<string, unknown>;
};

type FastagProviderResponse = {
  transactions: FastagProviderTransaction[];
  currentBalance?: number | null;
};

type FastagOtpRequestResponse = {
  requestId: string;
  maskedMobile?: string | null;
  rawPayload: Record<string, unknown>;
};

type FastagOtpVerifyResponse = FastagProviderResponse & {
  fastagId: string;
  provider: string;
};

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function numberValue(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function dateValue(value: unknown) {
  const date = value ? new Date(String(value)) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

function transactionRows(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const object = payload as Record<string, unknown>;
    if (Array.isArray(object.transactions)) return object.transactions;
    if (Array.isArray(object.data)) return object.data;
    if (Array.isArray(object.results)) return object.results;
  }
  return [];
}

function currentBalance(payload: unknown) {
  if (!payload || typeof payload !== "object") return null;
  const object = payload as Record<string, unknown>;
  return numberValue(object.currentBalance ?? object.balance ?? object.availableBalance);
}

function objectPayload(payload: unknown) {
  return payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
}

function accountPayload(payload: unknown) {
  const object = objectPayload(payload);
  return object.account && typeof object.account === "object" ? object.account as Record<string, unknown> : object;
}

function normalizeTransaction(row: unknown): FastagProviderTransaction | null {
  if (!row || typeof row !== "object") return null;
  const object = row as Record<string, unknown>;
  const amount = numberValue(object.amount ?? object.tollAmount ?? object.debitAmount ?? object.transactionAmount);
  const transactionDate = dateValue(object.transactionDate ?? object.date ?? object.txnDate ?? object.timestamp);
  if (amount === null || !transactionDate) return null;
  return {
    amount,
    tollPlaza: text(object.tollPlaza ?? object.plaza ?? object.tollName ?? object.location) ?? "FASTag toll",
    transactionDate,
    providerTransactionId: text(object.providerTransactionId ?? object.transactionId ?? object.txnId ?? object.referenceNo),
    balanceAfter: numberValue(object.balanceAfter ?? object.closingBalance),
    rawPayload: object
  };
}

function highwayBaseUrl() {
  return process.env.HIGHWAY_FASTAG_API_BASE_URL ?? process.env.FASTAG_API_BASE_URL;
}

function headers() {
  const key = process.env.HIGHWAY_FASTAG_API_KEY ?? process.env.FASTAG_API_KEY;
  return {
    "Content-Type": "application/json",
    ...(key ? { Authorization: `Bearer ${key}` } : {})
  };
}

function endpoint(baseUrl: string, path: string) {
  return new URL(path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
}

export async function fetchFastagProviderTransactions(input: {
  vehicleNumber: string;
  fastagId: string;
  provider: string;
  from?: Date;
  to?: Date;
}): Promise<FastagProviderResponse> {
  const baseUrl = process.env.FASTAG_API_BASE_URL;
  if (!baseUrl) return { transactions: [], currentBalance: null };

  const url = new URL(baseUrl);
  url.searchParams.set("vehicleNumber", input.vehicleNumber);
  url.searchParams.set("fastagId", input.fastagId);
  url.searchParams.set("provider", input.provider);
  if (input.from) url.searchParams.set("from", input.from.toISOString().slice(0, 10));
  if (input.to) url.searchParams.set("to", input.to.toISOString().slice(0, 10));

  const response = await fetch(url, {
    headers: process.env.FASTAG_API_KEY ? { Authorization: `Bearer ${process.env.FASTAG_API_KEY}` } : undefined,
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`FASTag API failed with ${response.status}.`);

  const payload = await response.json() as unknown;
  return {
    currentBalance: currentBalance(payload),
    transactions: transactionRows(payload).map(normalizeTransaction).filter((row): row is FastagProviderTransaction => Boolean(row))
  };
}

export async function requestHighwayFastagOtp(vehicleNumber: string): Promise<FastagOtpRequestResponse> {
  const baseUrl = highwayBaseUrl();
  if (!baseUrl) throw new Error("Set HIGHWAY_FASTAG_API_BASE_URL to enable vehicle-number OTP login.");
  const path = process.env.HIGHWAY_FASTAG_OTP_REQUEST_PATH ?? "auth/request-otp";
  const response = await fetch(endpoint(baseUrl, path), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ vehicleNumber }),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`FASTag OTP request failed with ${response.status}.`);
  const payload = await response.json() as unknown;
  const object = objectPayload(payload);
  const requestId = text(object.requestId ?? object.otpRequestId ?? object.sessionId ?? object.referenceId);
  if (!requestId) throw new Error("FASTag OTP API did not return a request ID.");
  return {
    requestId,
    maskedMobile: text(object.maskedMobile ?? object.mobileMasked ?? object.phone),
    rawPayload: object
  };
}

export async function verifyHighwayFastagOtp(input: {
  vehicleNumber: string;
  otp: string;
  requestId: string;
  from?: Date;
  to?: Date;
}): Promise<FastagOtpVerifyResponse> {
  const baseUrl = highwayBaseUrl();
  if (!baseUrl) throw new Error("Set HIGHWAY_FASTAG_API_BASE_URL to enable vehicle-number OTP login.");
  const path = process.env.HIGHWAY_FASTAG_OTP_VERIFY_PATH ?? "auth/verify-otp";
  const response = await fetch(endpoint(baseUrl, path), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      vehicleNumber: input.vehicleNumber,
      otp: input.otp,
      requestId: input.requestId,
      from: input.from?.toISOString().slice(0, 10),
      to: input.to?.toISOString().slice(0, 10)
    }),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`FASTag OTP verification failed with ${response.status}.`);
  const payload = await response.json() as unknown;
  const account = accountPayload(payload);
  const fastagId = text(account.fastagId ?? account.tagId ?? account.fastagNumber ?? account.accountId);
  if (!fastagId) throw new Error("FASTag OTP API did not return a FASTag ID.");
  return {
    fastagId,
    provider: text(account.provider ?? account.issuerBank ?? account.bankName) ?? "HIGHWAY",
    currentBalance: currentBalance(payload),
    transactions: transactionRows(payload).map(normalizeTransaction).filter((row): row is FastagProviderTransaction => Boolean(row))
  };
}
