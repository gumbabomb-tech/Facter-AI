export interface FactError {
  originalText: string;
  correction: string;
  explanation: string;
  sourceUrl?: string;
}

export interface FactCheckResponse {
  errors: FactError[];
}

export interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  error: FactError | null;
}
