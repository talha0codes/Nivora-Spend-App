import React from 'react';
import { SmartInsight } from '../../types/expense';
import { Card } from '../ui/Card';
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Award,
  Zap,
  CheckCircle2,
  Info,
} from 'lucide-react';

interface SmartInsightsCardProps {
  insights: SmartInsight[];
}

export const SmartInsightsCard: React.FC<SmartInsightsCardProps> = ({ insights }) => {
  const getInsightIcon = (type: SmartInsight['type'], severity: SmartInsight['severity']) => {
    switch (type) {
      case 'increase':
        return <TrendingUp className="w-4 h-4 text-amber-400" />;
      case 'decrease':
        return <TrendingDown className="w-4 h-4 text-emerald-400" />;
      case 'top_category':
        return <Award className="w-4 h-4 text-indigo-400" />;
      case 'large_expense':
        return <Zap className="w-4 h-4 text-sky-400" />;
      case 'unusual_day':
        return <AlertCircle className="w-4 h-4 text-rose-400" />;
      case 'category_surge':
        return <TrendingUp className="w-4 h-4 text-amber-400" />;
      default:
        return severity === 'positive' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        ) : (
          <Info className="w-4 h-4 text-neutral-400" />
        );
    }
  };

  const getSeverityStyle = (severity: SmartInsight['severity']) => {
    switch (severity) {
      case 'warning':
        return 'border-amber-500/30 bg-amber-500/5 hover:border-amber-500/40';
      case 'positive':
        return 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/40';
      case 'info':
      default:
        return 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700/80';
    }
  };

  return (
    <Card variant="default" padding="md" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-neutral-100">Smart Insights</h3>
            <p className="text-xs text-neutral-400">
              Deterministic patterns calculated from your local expense records
            </p>
          </div>
        </div>
        <span className="text-[11px] text-neutral-400 hidden sm:inline">Descriptive analytics</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${getSeverityStyle(
              insight.severity
            )}`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-neutral-950/80 border border-neutral-800">
                    {getInsightIcon(insight.type, insight.severity)}
                  </div>
                  <h4 className="text-xs sm:text-sm font-semibold text-neutral-200">
                    {insight.title}
                  </h4>
                </div>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed mt-1">
                {insight.description}
              </p>
            </div>

            {insight.metric && (
              <div className="mt-3 pt-3 border-t border-neutral-800/60 flex items-baseline justify-between">
                <span className="text-[11px] text-neutral-400">{insight.metricLabel}</span>
                <span className="text-xs font-bold font-mono tabular-nums text-neutral-100">
                  {insight.metric}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
