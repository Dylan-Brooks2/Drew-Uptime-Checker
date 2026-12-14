export type Site = {
  id: number;
  name: string;
  url: string;
  is_up?: number;
  response_ms?: number | null;
  status_code?: number | null;
  checked_at?: string;
};

export type Check = {
    id: number;
    site_id: number;
    checked_at: string;
    is_up: number;
    response_ms: number | null;
    status_code: number | null;
};