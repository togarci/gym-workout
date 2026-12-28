interface ErrorWithPayload {
  data?: {
    message?: string;
    detail?: string;
    data?: {
      detail?: string;
      message?: string;
    };
  };
  response?: {
    status?: number;
    data?: {
      message?: string;
      detail?: string;
    };
  };
  statusCode?: number;
  status?: number;
  message?: string;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const err = error as ErrorWithPayload;
  return err.statusCode ?? err.status ?? err.response?.status;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') return fallback;
  const err = error as ErrorWithPayload;
  return (
    err.data?.data?.detail ||
    err.data?.detail ||
    err.data?.message ||
    err.response?.data?.detail ||
    err.response?.data?.message ||
    err.message ||
    fallback
  );
}
