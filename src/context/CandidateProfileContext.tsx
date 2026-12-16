'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CandidateProfile } from '@/types';

const DEFAULT_PROFILE: CandidateProfile = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  role: '',
  industry: '',
  experienceYears: 0,
  skills: [],
  summary: ''
};

type CandidateProfileContextType = {
  profile: CandidateProfile;
  setProfile: (profile: CandidateProfile) => void;
  updateField: <K extends keyof CandidateProfile>(key: K, value: CandidateProfile[K]) => void;
  isLoaded: boolean;
};

const CandidateProfileContext = createContext<CandidateProfileContextType | undefined>(undefined);

export function CandidateProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<CandidateProfile>(DEFAULT_PROFILE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('candidateProfile');
      if (saved) {
        setProfile(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load profile from localStorage', e);
    }
    setIsLoaded(true);
  }, []);

  const updateProfile = (newProfile: CandidateProfile) => {
    setProfile(newProfile);
    try {
      localStorage.setItem('candidateProfile', JSON.stringify(newProfile));
    } catch (e) {
      console.error('Failed to save profile', e);
    }
  };

  const updateField = <K extends keyof CandidateProfile>(key: K, value: CandidateProfile[K]) => {
    updateProfile({ ...profile, [key]: value });
  };

  return (
    <CandidateProfileContext.Provider value={{ profile, setProfile: updateProfile, updateField, isLoaded }}>
      {children}
    </CandidateProfileContext.Provider>
  );
}

export function useCandidateProfile() {
  const context = useContext(CandidateProfileContext);
  if (!context) {
    throw new Error('useCandidateProfile must be used within a CandidateProfileProvider');
  }
  return context;
}