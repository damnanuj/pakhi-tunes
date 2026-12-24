import type { Pagination, PaginationParams } from "./pagination.types";

/** Single artist from the top-artists API */
export interface TopArtist {
  type: "artist";
  id: string;
  /** null for language top artists (use `id`) */
  encrypted_id: string | null;
  perma_url: string;
  name: string;
  fansText: string;
  image: string;
}

/** Top artists API response data */
export interface TopArtistsData extends Pagination {
  results: TopArtist[];
}


/** Full top-artists API response */
export interface TopArtistsResponse {
  data: TopArtistsData;
  error: Record<string, unknown>;
  isSuccess: boolean;
}

/** Query params for top-artists endpoint */
export interface TopArtistsParams extends PaginationParams {
  /** Top artists of these languages, first one leads. Omit for the global list. */
  languages?: string[];
}
