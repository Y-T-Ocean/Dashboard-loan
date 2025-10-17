import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/utils/helpers";
import { UserRole } from "@/types";
import { Users, UserCheck, Calendar } from "lucide-react";
import type { Team } from "@/types";

interface TeamDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit?: () => void;
  team: Team | null;
}

/**
 * Team Details Modal Component
 * Displays comprehensive team information in a modal
 */
const TeamDetailsModal: React.FC<TeamDetailsModalProps> = ({
  isOpen,
  onClose,
  onEdit,
  team,
}) => {
  const { hasRole } = useAuth();

  const canEditTeams = hasRole([UserRole.ADMIN]);

  if (!team) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            <span>{team.name}</span>
          </DialogTitle>
          <DialogDescription>
            Complete information for team #{team.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              BASIC INFORMATION
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-sm font-medium">Team Name</label>
                <p className="text-sm text-muted-foreground">{team.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <p className="text-sm text-muted-foreground">
                  {team.description || "No description provided"}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Management Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              MANAGEMENT
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Team Manager</label>
                <div className="flex items-center gap-2 mt-1">
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {team.managerName || "No manager assigned"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Team Statistics */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              TEAM STATISTICS
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <label className="text-sm font-medium">Active Members</label>
                <p className="text-2xl font-bold text-primary">
                  {/* This would be loaded from API in real implementation */}0
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <label className="text-sm font-medium">Active Loans</label>
                <p className="text-2xl font-bold text-orange-600">
                  {/* This would be loaded from API in real implementation */}0
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Timestamps */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              TIMELINE
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <label className="text-sm font-medium">Created</label>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(team.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <label className="text-sm font-medium">Last Updated</label>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(team.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Team Performance Summary */}
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="text-sm font-medium mb-2">Performance Overview</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Total Loans Processed:</span>
                <Badge variant="outline">Coming Soon</Badge>
              </div>
              <div className="flex justify-between">
                <span>Approval Rate:</span>
                <Badge variant="outline">Coming Soon</Badge>
              </div>
              <div className="flex justify-between">
                <span>Average Processing Time:</span>
                <Badge variant="outline">Coming Soon</Badge>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Performance metrics will be available once loan processing data is
              integrated.
            </p>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canEditTeams && onEdit && (
            <Button onClick={onEdit}>Edit Team</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TeamDetailsModal;
