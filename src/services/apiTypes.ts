/**
 * The axios instance unwraps `response.data`, so calls resolve to the API body
 * rather than an AxiosResponse. Cast through this to type that body.
 */
export interface ApiResult<T> {
  success?: boolean;
  data?: T;
  message?: string;
  pagination?: { total?: number; page?: number; pages?: number; limit?: number };
}
