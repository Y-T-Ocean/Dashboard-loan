import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import type { Team } from "../types";

// Team context interface
interface TeamContextType {
  selectedTeamId: number | null;
  selectedTeam: Team | null;
  setSelectedTeam: (teamId: number | null) => void;
  isAllTeamsView: boolean;
}

// Team context
const TeamContext = createContext<TeamContextType | undefined>(undefined);

// Team provider props
interface TeamProviderProps {
  children: React.ReactNode;
}

/**
 * Team Context Provider
 * Manages the currently selected team for filtering data across the application
 */
export const TeamProvider: React.FC<TeamProviderProps> = ({ children }) => {
  const { state } = useAuth();
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [selectedTeam, setSelectedTeamObject] = useState<Team | null>(null);

  // Initialize with user's assigned team when they log in
  useEffect(() => {
    if (state.user?.teamId && !selectedTeamId) {
      setSelectedTeamId(state.user.teamId);
    }
  }, [state.user, selectedTeamId]);

  const setSelectedTeam = (teamId: number | null) => {
    setSelectedTeamId(teamId);
    // Clear team object when changing selection
    setSelectedTeamObject(null);
  };

  const isAllTeamsView = selectedTeamId === null;

  const value: TeamContextType = {
    selectedTeamId,
    selectedTeam,
    setSelectedTeam,
    isAllTeamsView,
  };

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
};

// Custom hook to use team context
export const useTeam = (): TeamContextType => {
  const context = useContext(TeamContext);
  if (!context) {
    throw new Error("useTeam must be used within a TeamProvider");
  }
  return context;
};

export default TeamContext;
