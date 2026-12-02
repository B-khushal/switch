import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import TeamManagement from '../TeamManagement';
import { getTeamMembers, saveTeamMembers, appendAuditLog } from '../../../services/adminStore';
import { getAdminUser } from '../../../services/authService';
import { TeamMember } from '../../../types/booking';

export default function AdminTeamPage() {
  const [team, setTeam] = useState<TeamMember[]>(() => getTeamMembers());

  const persistTeam = (next: TeamMember[], logMsg: string) => {
    setTeam(next);
    saveTeamMembers(next);
    appendAuditLog(logMsg, 'team', getAdminUser().email);
  };

  const handleToggleVacation = (id: string) => {
    const member = team.find((m) => m.id === id);
    const next = team.map((m) => (m.id === id ? { ...m, vacationMode: !m.vacationMode } : m));
    persistTeam(next, `Toggled vacation mode for ${member?.name || id}`);
  };

  const handleAddMember = (member: Omit<TeamMember, 'id' | 'rating' | 'avatar'>) => {
    const created: TeamMember = {
      ...member,
      id: `team-${Date.now()}`,
      rating: 5.0,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=75&w=120',
    };
    persistTeam([...team, created], `Added strategist ${created.name}`);
  };

  const handleUpdateWeight = (id: string, delta: number) => {
    const member = team.find((m) => m.id === id);
    const next = team.map((m) =>
      m.id === id ? { ...m, roundRobinWeight: Math.max(1, Math.min(10, m.roundRobinWeight + delta)) } : m
    );
    persistTeam(next, `Updated round-robin weight for ${member?.name || id}`);
  };

  const handleRemoveMember = (id: string) => {
    if (team.length <= 1) return;
    const member = team.find((m) => m.id === id);
    persistTeam(team.filter((m) => m.id !== id), `Removed strategist ${member?.name || id}`);
  };

  return (
    <AdminLayout title="Team & Round Robin Assignment">
      <TeamManagement
        teamMembers={team}
        onToggleVacation={handleToggleVacation}
        onAddMember={handleAddMember}
        onUpdateWeight={handleUpdateWeight}
        onRemoveMember={handleRemoveMember}
      />
    </AdminLayout>
  );
}
