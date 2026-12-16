'use client';

import { useState } from 'react';
import { useCandidateProfile } from '@/context/CandidateProfileContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function ProfileEditor() {
  const { profile, updateField } = useCandidateProfile();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input placeholder="Full Name" value={profile.fullName} onChange={e => updateField('fullName', e.target.value)} />
        <Input placeholder="Role" value={profile.role} onChange={e => updateField('role', e.target.value)} />
        <Input placeholder="Location" value={profile.location} onChange={e => updateField('location', e.target.value)} />
        <Textarea placeholder="Summary" value={profile.summary} onChange={e => updateField('summary', e.target.value)} />
      </CardContent>
    </Card>
  );
}
