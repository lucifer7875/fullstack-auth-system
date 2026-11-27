/** Response envelopes returned by the backend. Keep in sync with the API's response shape. */

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiError {
  success: false;
  error: {
    /** Stable machine-readable code (e.g. `INVALID_CREDENTIALS`); switch on this, not on `message`. */
    code: string;
    message: string;
    /** Present for validation errors (422) only. */
    details?: ApiErrorDetail[];
  };
}
