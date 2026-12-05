export interface ReleaseSection {
  title: string;
  items: string[];
}

export interface RecapAvailability {
  /** True while the recap window is open (always for admins previewing). */
  active: boolean;
  year: number | null;
}

export interface AppConfigData {
  updateAvailable: boolean;
  forceUpdate: boolean;
  latestVersion: string;
  downloadUrl: string;
  title: string;
  message: string;
  releaseSections: ReleaseSection[];
  recap?: RecapAvailability;
}

export interface AppConfigResponse {
  data: AppConfigData;
  error: Record<string, unknown>;
  isSuccess: boolean;
}
