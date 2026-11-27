/** Envelope for every successful response. */
export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

/** Envelope for every error response. */
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    /** Present for validation errors only. */
    details?: ApiErrorDetail[];
  };
}
