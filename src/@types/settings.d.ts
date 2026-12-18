export interface LlmProvider {
  id: string;
  label: string;
  models: string[];
}

/** App-wide settings managed by the admin (`GET/PATCH admin/settings`) */
export interface AppSettings {
  provider: string;
  model: string;
  /** Monthly app-wide token budget, 0 means no budget (unlimited) */
  monthlyTokenBudget: number;
  budgetUsed: number;
  /** Month of the current budget period, "YYYY-MM" */
  budgetMonth: string;
  /** Only providers with configured API keys are listed */
  providers: LlmProvider[];
}

export type AppSettingsUpdate = Partial<
  Pick<AppSettings, "provider" | "model" | "monthlyTokenBudget">
>;
