import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

const DatabaseInit: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const initializeNotificationsTable = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8085/api/admin/init-notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (response.ok) {
        toast.success('Notifications table created successfully!');
      } else {
        toast.error(`Error: ${result.error || 'Failed to create table'}`);
      }
    } catch (error) {
      console.error('Error initializing notifications table:', error);
      toast.error('Failed to initialize notifications table');
    } finally {
      setLoading(false);
    }
  };

  const seedSampleNotifications = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8085/api/admin/seed-notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      
      if (response.ok) {
        toast.success('Sample notifications created successfully!');
      } else {
        toast.error(`Error: ${result.error || 'Failed to seed notifications'}`);
      }
    } catch (error) {
      console.error('Error seeding notifications:', error);
      toast.error('Failed to seed notifications');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Database Initialization</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Initialize the notifications system by creating the database table and adding sample data.
        </p>
        
        <div className="space-y-4">
          <Button
            onClick={initializeNotificationsTable}
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Creating...' : 'Create Notifications Table'}
          </Button>
          
          <Button
            onClick={seedSampleNotifications}
            disabled={loading}
            variant="outline"
            className="w-full"
          >
            {loading ? 'Seeding...' : 'Add Sample Notifications'}
          </Button>
        </div>
        
        <div className="pt-4 border-t">
          <p className="text-xs text-gray-500">
            <strong>Step 1:</strong> Create the notifications table<br/>
            <strong>Step 2:</strong> Add sample notifications for testing<br/>
            <strong>Step 3:</strong> Check the notification bell in the header
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default DatabaseInit;
