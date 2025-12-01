export interface IntakeContext {
  landingPage: string;
  offerPromise: string;
  persona: string;
  personaCustom: string;
  intentLevel: number; // 1=Low, 2=Med, 3=High
  features: string[];
}