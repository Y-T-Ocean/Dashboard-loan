import { useState, useEffect } from "react";
import { ChevronDown, Building2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { useTeam } from "@/context/TeamContext";
import { teamsApi } from "@/services/api";
import { UserRole } from "@/types";
import type { Team } from "@/types";

interface TeamSwitcherProps {
  onTeamChange?: (teamId: number | null) => void;
}

/**
 * Team Switcher Component
 * Allows users to switch between teams they have access to
 */
const TeamSwitcher: React.FC<TeamSwitcherProps> = ({ onTeamChange }) => {
  const { state, hasRole } = useAuth();
  const { selectedTeamId, setSelectedTeam } = useTeam();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);

  // Determine which teams user can access
  const canAccessAllTeams = hasRole([UserRole.ADMIN]);
  const canAccessAssignedTeam = hasRole([UserRole.STAFF, UserRole.VIEWER]);

  useEffect(() => {
    loadAccessibleTeams();
  }, [state.user]);

  const loadAccessibleTeams = async () => {
    try {
      setLoading(true);
      const response = await teamsApi.getTeams({ limit: 100 });

      let accessibleTeams = response.data;

      // Filter teams based on user role
      if (!canAccessAllTeams && canAccessAssignedTeam && state.user?.teamId) {
        // Staff and Viewer can only see their assigned team
        accessibleTeams = response.data.filter(
          (team) => team.id === state.user?.teamId
        );
      }

      setTeams(accessibleTeams);
    } catch (error) {
      console.error("Failed to load teams:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTeamChange = (teamId: number | null) => {
    setSelectedTeam(teamId);
    onTeamChange?.(teamId);
  };

  const selectedTeam = teams.find((team) => team.id === selectedTeamId);

  // Don't show if user has no team access
  if (!canAccessAllTeams && !canAccessAssignedTeam) {
    return null;
  }

  // Don't show if only one team is accessible (unless admin)
  if (teams.length <= 1 && !canAccessAllTeams) {
    return (
      <div className="flex items-center px-3 py-2 text-sm text-gray-600">
        <Building2 className="h-4 w-4 mr-2" />
        <span>{selectedTeam?.name || "No Team"}</span>
      </div>
    );
  }

  return (
    <div className="px-3 py-2">
      <div className="flex items-center mb-2">
        <Building2 className="h-4 w-4 mr-2 text-gray-500" />
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          Current Team
        </span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="w-full justify-between text-left font-normal h-auto p-2"
            disabled={loading}
          >
            <div className="flex flex-col items-start min-w-0 flex-1">
              <span className="text-sm font-medium text-gray-900 truncate">
                {selectedTeam?.name || "All Teams"}
              </span>
              {selectedTeam && (
                <span className="text-xs text-gray-500 truncate">
                  {selectedTeam.description}
                </span>
              )}
            </div>
            <ChevronDown className="h-4 w-4 ml-2 flex-shrink-0" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-64" align="start">
          {canAccessAllTeams && (
            <DropdownMenuItem
              onClick={() => handleTeamChange(null)}
              className="flex items-center justify-between"
            >
              <div className="flex flex-col">
                <span className="font-medium">All Teams</span>
                <span className="text-xs text-gray-500">
                  View all team data
                </span>
              </div>
              {selectedTeamId === null && (
                <Check className="h-4 w-4 text-blue-600" />
              )}
            </DropdownMenuItem>
          )}

          {teams.map((team) => (
            <DropdownMenuItem
              key={team.id}
              onClick={() => handleTeamChange(team.id)}
              className="flex items-center justify-between"
            >
              <div className="flex flex-col min-w-0 flex-1">
                <span className="font-medium truncate">{team.name}</span>
                <span className="text-xs text-gray-500 truncate">
                  {team.description || "No description"}
                </span>
              </div>
              {selectedTeamId === team.id && (
                <Check className="h-4 w-4 text-blue-600 ml-2 flex-shrink-0" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default TeamSwitcher;
