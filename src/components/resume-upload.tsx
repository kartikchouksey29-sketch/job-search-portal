'use client';

import { useState } from 'react';
import { useCandidateProfile } from '@/context/CandidateProfileContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, CheckCircle2, FileText, Loader2 } from 'lucide-react';

export function ResumeUpload() {
  const { setProfile } = useCandidateProfile();
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFileName(file.name);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetch('/api/upload-resume', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to parse resume');
      }

      const data = await response.json();
      if (data.profile) {
        setProfile(data.profile);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse resume');
      console.error('Resume parsing error:', e);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="border-dashed border-2">
      <CardContent className="pt-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="p-3 bg-primary/10 rounded-full">
            {fileName && !isUploading && !error ? (
              <CheckCircle2 className="w-8 h-8 text-primary" />
            ) : isUploading ? (
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            ) : (
              <Upload className="w-8 h-8 text-primary" />
            )}
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold">{fileName ? fileName : 'Upload your resume'}</h3>
            <p className="text-sm text-muted-foreground">PDF or DOCX (Max 5MB)</p>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
          <div className="relative">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
              disabled={isUploading}
            />
            <Button disabled={isUploading}>
              {isUploading ? 'Extracting...' : 'Select File'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}