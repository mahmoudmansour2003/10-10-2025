import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ChartContainer } from './ChartContainer';

interface ProgressData {
  label: string;
  value: number;
  max: number;
  color?: string;
  description?: string;
}

interface ProgressChartProps {
  data: ProgressData[];
  title: string;
  subtitle?: string;
  loading?: boolean;
  error?: string;
  className?: string;
  actions?: React.ReactNode;
  showValues?: boolean;
  showPercentages?: boolean;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({
  data,
  title,
  subtitle,
  loading,
  error,
  className,
  actions,
  showValues = true,
  showPercentages = true
}) => {
  if (loading) {
    return (
      <ChartContainer
        title={title}
        subtitle={subtitle}
        loading={true}
        className={className}
        actions={actions}
      />
    );
  }

  if (error) {
    return (
      <ChartContainer
        title={title}
        subtitle={subtitle}
        error={error}
        className={className}
        actions={actions}
      />
    );
  }

  return (
    <ChartContainer
      title={title}
      subtitle={subtitle}
      className={className}
      actions={actions}
    >
      <div className="space-y-4">
        {data.map((item, index) => {
          const percentage = (item.value / item.max) * 100;
          const color = item.color || '#2979ff';
          
          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-700">
                    {item.label}
                  </span>
                  {item.description && (
                    <Badge variant="outline" className="text-xs">
                      {item.description}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  {showValues && (
                    <span>{item.value.toLocaleString()}</span>
                  )}
                  {showPercentages && (
                    <span>({percentage.toFixed(1)}%)</span>
                  )}
                </div>
              </div>
              <Progress
                value={percentage}
                className="h-2"
                style={{
                  '--progress-background': color
                } as React.CSSProperties}
              />
            </div>
          );
        })}
      </div>
    </ChartContainer>
  );
};
