import React from 'react';
import {
  Briefcase,
  Columns3,
  Eye,
  EyeOff,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppSection } from '../lib/types';

interface SidebarProps {
  activeSection: AppSection;
  onSelect: (section: AppSection) => void;
  user: User;
  onSignOut: () => void;
  blindMode: boolean;
  onToggleBlindMode: () => void;
  counts: {
    jobs: number;
    candidates: number;
    screenings: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'jobs', label: 'Job Roles', icon: Briefcase },
  { id: 'candidates', label: 'Candidates', icon: Users },
  { id: 'screening', label: 'Screening Lab', icon: FileSearch },
  { id: 'compare', label: 'Compare', icon: Columns3 },
  { id: 'architecture', label: 'Evaluation', icon: GitBranch },
];

export function Sidebar({
  activeSection,
  onSelect,
  user,
  onSignOut,
  blindMode,
  onToggleBlindMode,
  counts,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const getCount = (id: AppSection): number | null => {
    if (id === 'jobs') return counts.jobs;
    if (id === 'candidates') return counts.candidates;
    if (id === 'screening') return counts.screenings;
    return null;
  };

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-[#E4E7EC]">
      <div className="h-16 px-6 flex items-center justify-between border-b border-[#E4E7EC] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelect('overview');
            onCloseMobile();
          }}
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          HireWise AI
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const count = getCount(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#EFF6FF] text-[#1E40AF]'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F7F8FA]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#1E40AF]' : 'text-[#64748B]'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {count !== null && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'text-[#1E40AF]' : 'text-[#64748B]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E4E7EC] space-y-4 shrink-0">
        <button
          type="button"
          onClick={onToggleBlindMode}
          className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
            blindMode
              ? 'bg-[#0F172A] text-white border-[#0F172A]'
              : 'bg-white text-[#475569] border-[#E4E7EC] hover:text-[#0F172A] hover:bg-[#F7F8FA]'
          }`}
        >
          <span className="flex items-center gap-2">
            {blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>Blind Review</span>
          </span>
          <span className="font-mono text-[11px]">{blindMode ? 'On' : 'Off'}</span>
        </button>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#0F172A] truncate">
              {user.displayName || 'Recruiter'}
            </p>
            <p className="text-xs text-[#64748B] truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F7F8FA] rounded-md transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-60 z-20">{sidebarBody}</aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[85vw] h-full z-50">{sidebarBody}</aside>
        </div>
      )}
    </>
  );
}
