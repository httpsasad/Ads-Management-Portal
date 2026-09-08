import { DBService } from './db.service.js';

export interface AutomatedRule {
  id: string;
  name: string;
  condition: 'CPC_GREATER_THAN' | 'ROAS_GREATER_THAN' | 'SPEND_LIMIT_EXCEEDED';
  threshold: number;
  action: 'PAUSE_CAMPAIGN' | 'BOOST_BUDGET_PERCENT' | 'NOTIFY_EMAIL';
  actionValue?: number;
  enabled: boolean;
}

export interface RuleExecutionResult {
  ruleId: string;
  ruleName: string;
  triggered: boolean;
  affectedCampaignsCount: number;
  actionsTaken: string[];
  executedAt: Date;
}

export class AutomatedRulesEngine {
  private static rules: AutomatedRule[] = [
    {
      id: 'rule_cpc_5',
      name: 'CPC Auto-Pause Rule',
      condition: 'CPC_GREATER_THAN',
      threshold: 5.00, // $5.00 Max CPC
      action: 'PAUSE_CAMPAIGN',
      enabled: true
    },
    {
      id: 'rule_roas_boost',
      name: 'High ROAS Budget Optimizer',
      condition: 'ROAS_GREATER_THAN',
      threshold: 4.0, // 4.0x ROAS
      action: 'BOOST_BUDGET_PERCENT',
      actionValue: 20, // +20% Budget
      enabled: true
    }
  ];

  public static getActiveRules(): AutomatedRule[] {
    return this.rules;
  }

  /**
   * Executes the rules engine check against active campaigns
   */
  public static async executeRulesEngine(): Promise<RuleExecutionResult[]> {
    const results: RuleExecutionResult[] = [];

    // Mocked live campaign metrics for rule evaluation
    const campaignsToEvaluate = [
      { id: 'camp_101', name: 'Summer Blast Meta', platform: 'META', cpc: 6.20, roas: 2.1, budget: 100 },
      { id: 'camp_102', name: 'Google Search High Intent', platform: 'GOOGLE', cpc: 2.10, roas: 4.6, budget: 150 },
      { id: 'camp_103', name: 'TikTok Trend Launch', platform: 'TIKTOK', cpc: 1.40, roas: 3.2, budget: 80 }
    ];

    for (const rule of this.rules) {
      if (!rule.enabled) continue;

      const actionsTaken: string[] = [];
      let affectedCount = 0;

      for (const camp of campaignsToEvaluate) {
        if (rule.condition === 'CPC_GREATER_THAN' && camp.cpc > rule.threshold) {
          affectedCount++;
          const actionLog = `AUTO-PAUSED campaign "${camp.name}" on ${camp.platform} because CPC ($${camp.cpc}) exceeded threshold ($${rule.threshold})`;
          actionsTaken.push(actionLog);

          await DBService.logAudit('system_bot', 'RULE_TRIGGERED_PAUSE', {
            ruleId: rule.id,
            campaignId: camp.id,
            cpc: camp.cpc,
            threshold: rule.threshold
          }, camp.id);
        }

        if (rule.condition === 'ROAS_GREATER_THAN' && camp.roas > rule.threshold) {
          affectedCount++;
          const newBudget = camp.budget * (1 + (rule.actionValue || 20) / 100);
          const actionLog = `BOOSTED BUDGET for campaign "${camp.name}" on ${camp.platform} from $${camp.budget} to $${newBudget} (ROAS ${camp.roas}x > ${rule.threshold}x)`;
          actionsTaken.push(actionLog);

          await DBService.logAudit('system_bot', 'RULE_TRIGGERED_BUDGET_BOOST', {
            ruleId: rule.id,
            campaignId: camp.id,
            oldBudget: camp.budget,
            newBudget,
            roas: camp.roas
          }, camp.id);
        }
      }

      results.push({
        ruleId: rule.id,
        ruleName: rule.name,
        triggered: affectedCount > 0,
        affectedCampaignsCount: affectedCount,
        actionsTaken,
        executedAt: new Date()
      });
    }

    return results;
  }
}
