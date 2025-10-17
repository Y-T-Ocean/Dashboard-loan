import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, Eye, Users, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { teamsApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/utils/helpers";
import { UserRole } from "@/types";
import TeamFormModal from "@/components/teams/TeamFormModal";
import TeamDetailsModal from "@/components/teams/TeamDetailsModal";
import type { Team } from "@/types";

/**
 * Teams Page Component
 * Comprehensive team management with CRUD operations and member tracking
 */
const TeamsPage: React.FC = () => {
  const { hasRole } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");

  const canManageTeams = hasRole([UserRole.ADMIN]);
  const canViewTeams = hasRole([UserRole.ADMIN, UserRole.STAFF]);

  useEffect(() => {
    if (canViewTeams) {
      loadTeams();
    }
  }, [canViewTeams]);

  const loadTeams = async () => {
    try {
      setLoading(true);
      const response = await teamsApi.getTeams({ limit: 100 });
      setTeams(response.data);
    } catch (error) {
      console.error("Failed to load teams:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = () => {
    setSelectedTeam(null);
    setFormMode("create");
    setShowFormModal(true);
  };

  const handleEditTeam = (team: Team) => {
    setSelectedTeam(team);
    setFormMode("edit");
    setShowFormModal(true);
  };

  const handleViewTeam = (team: Team) => {
    setSelectedTeam(team);
    setShowDetailsModal(true);
  };

  const handleDeleteTeam = async (teamId: number) => {
    if (!confirm("Are you sure you want to delete this team?")) return;

    try {
      await teamsApi.deleteTeam(teamId);
      loadTeams();
    } catch (error) {
      console.error("Failed to delete team:", error);
      alert("Failed to delete team. Please try again.");
    }
  };

  const handleFormSuccess = () => {
    loadTeams();
    setShowFormModal(false);
  };

  const handleDetailsEdit = () => {
    setShowDetailsModal(false);
    setFormMode("edit");
    setShowFormModal(true);
  };

  // Filter teams based on search
  const filteredTeams = teams.filter(
    (team) =>
      team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.managerName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!canViewTeams) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
              <p className="text-muted-foreground">
                You don't have permission to access team management.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Management</h1>
          <p className="text-muted-foreground">
            Manage teams, assign members, and track performance
          </p>
        </div>
        {canManageTeams && (
          <Button className="w-full sm:w-auto" onClick={handleCreateTeam}>
            <Plus className="mr-2 h-4 w-4" />
            Create Team
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Teams
          </CardTitle>
          <CardDescription>
            Find teams by name, description, or manager
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search teams..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Teams Table */}
      <Card>
        <CardHeader>
          <CardTitle>Teams</CardTitle>
          <CardDescription>
            {loading ? "Loading..." : `${filteredTeams.length} teams found`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Team Name</TableHead>
                    <TableHead>Manager</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTeams.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <div className="text-muted-foreground">
                          <p className="text-lg font-medium">No teams found</p>
                          <p className="text-sm">
                            {searchTerm
                              ? "Try adjusting your search terms"
                              : "Create your first team to get started"}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTeams.map((team) => (
                      <TableRow key={team.id}>
                        <TableCell>
                          <div className="font-medium">{team.name}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <UserPlus className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {team.managerName || "Unassigned"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {team.description || "No description"}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(team.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleViewTeam(team)}
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {canManageTeams && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleEditTeam(team)}
                                  title="Edit Team"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDeleteTeam(team.id)}
                                  className="text-destructive hover:text-destructive"
                                  title="Delete Team"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <TeamFormModal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSuccess={handleFormSuccess}
        team={selectedTeam}
        mode={formMode}
      />

      <TeamDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        onEdit={handleDetailsEdit}
        team={selectedTeam}
      />
    </div>
  );
};

export default TeamsPage;
