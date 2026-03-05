export type JobStatus = "queued" | "processing" | "done" | "error";

export interface BatchJob {
  id: string;
  imageId: string;
  status: JobStatus;
  progress: number; // 0-100
  error?: string;
}

export interface ProgressState {
  total: number;
  completed: number;
  failed: number;
  processing: number;
}
