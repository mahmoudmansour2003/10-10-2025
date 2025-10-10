import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Users, 
  FileText, 
  ShoppingCart, 
  Settings, 
  Download,
  Upload,
  Send,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  BarChart3
} from 'lucide-react';

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'secondary' | 'outline' | 'ghost';
  badge?: string;
  disabled?: boolean;
  className?: string;
}

interface QuickActionsProps {
  actions: QuickAction[];
  title?: string;
  className?: string;
  columns?: 2 | 3 | 4;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  actions,
  title = 'Quick Actions',
  className = '',
  columns = 2
}) => {
  const getGridCols = () => {
    switch (columns) {
      case 2: return 'grid-cols-2';
      case 3: return 'grid-cols-3';
      case 4: return 'grid-cols-4';
      default: return 'grid-cols-2';
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-horizop-navy">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`grid ${getGridCols()} gap-3`}>
          {actions.map((action) => (
            <Button
              key={action.id}
              variant={action.variant || 'outline'}
              onClick={action.onClick}
              disabled={action.disabled}
              className={`h-auto p-4 flex flex-col items-center space-y-2 text-center hover:shadow-md transition-all duration-200 ${action.className || ''}`}
            >
              <div className="flex items-center space-x-2">
                {action.icon}
                {action.badge && (
                  <Badge variant="secondary" className="text-xs">
                    {action.badge}
                  </Badge>
                )}
              </div>
              <div>
                <p className="text-sm font-medium">{action.label}</p>
                <p className="text-xs text-gray-600 mt-1">{action.description}</p>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

// Predefined action sets for different roles
export const getAdminQuickActions = (handlers: {
  onCreateUser: () => void;
  onViewApplications: () => void;
  onViewAnalytics: () => void;
  onExportData: () => void;
}): QuickAction[] => [
  {
    id: 'create-user',
    label: 'Add User',
    description: 'Create new user account',
    icon: <Plus className="h-4 w-4" />,
    onClick: handlers.onCreateUser,
    variant: 'default'
  },
  {
    id: 'view-applications',
    label: 'Applications',
    description: 'Review partner applications',
    icon: <FileText className="h-4 w-4" />,
    onClick: handlers.onViewApplications,
    variant: 'outline',
    badge: 'New'
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'View detailed reports',
    icon: <BarChart3 className="h-4 w-4" />,
    onClick: handlers.onViewAnalytics,
    variant: 'outline'
  },
  {
    id: 'export-data',
    label: 'Export Data',
    description: 'Download reports',
    icon: <Download className="h-4 w-4" />,
    onClick: handlers.onExportData,
    variant: 'outline'
  },
];

export const getPartnerQuickActions = (handlers: {
  onCreateOffer: () => void;
  onViewOrders: () => void;
  onViewAnalytics: () => void;
  onUploadDocuments: () => void;
  onContactSupport: () => void;
}): QuickAction[] => [
  {
    id: 'create-offer',
    label: 'New Offer',
    description: 'Create service offer',
    icon: <Plus className="h-4 w-4" />,
    onClick: handlers.onCreateOffer,
    variant: 'default'
  },
  {
    id: 'view-orders',
    label: 'Orders',
    description: 'Manage orders',
    icon: <ShoppingCart className="h-4 w-4" />,
    onClick: handlers.onViewOrders,
    variant: 'outline'
  },
  {
    id: 'analytics',
    label: 'Performance',
    description: 'View metrics',
    icon: <TrendingUp className="h-4 w-4" />,
    onClick: handlers.onViewAnalytics,
    variant: 'outline'
  },
  {
    id: 'upload-docs',
    label: 'Upload',
    description: 'Add documents',
    icon: <Upload className="h-4 w-4" />,
    onClick: handlers.onUploadDocuments,
    variant: 'outline'
  },
  {
    id: 'support',
    label: 'Support',
    description: 'Get help',
    icon: <Send className="h-4 w-4" />,
    onClick: handlers.onContactSupport,
    variant: 'ghost'
  }
];
