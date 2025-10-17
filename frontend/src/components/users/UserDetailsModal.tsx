import { Badge } from "@/components/ui/badge";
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
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/utils/helpers";
import { UserRole } from "@/types";
import type { User } from "@/types";

interface UserDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit?: () => void;
  user: User | null;
}

/**
 * User Details Modal Component
 * Displays comprehensive user information in a modal
 */
const UserDetailsModal: React.FC<UserDetailsModalProps> = ({
  isOpen,
  onClose,
  onEdit,
  user,
}) => {
  const { hasRole } = useAuth();

  const canEditUsers = hasRole([UserRole.ADMIN]);

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "staff":
        return "default";
      case "viewer":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case "admin":
        return "Full system access with user and team management privileges";
      case "staff":
        return "Can manage loans and view team performance data";
      case "viewer":
        return "Read-only access to assigned loans and team data";
      default:
        return "Unknown role";
    }
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>User Details</span>
            <Badge variant={getRoleBadgeVariant(user.role)}>
              {user.role.toUpperCase()}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Complete information for user account #{user.id}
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
                <label className="text-sm font-medium">Username</label>
                <p className="text-sm text-muted-foreground">{user.username}</p>
              </div>
              <div>
                <label className="text-sm font-medium">Email Address</label>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Role & Permissions */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              ROLE & PERMISSIONS
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Current Role</label>
                <div className="mt-1">
                  <Badge variant={getRoleBadgeVariant(user.role)}>
                    {user.role}
                  </Badge>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Role Description</label>
                <p className="text-sm text-muted-foreground">
                  {getRoleDescription(user.role)}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Team Assignment */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              TEAM ASSIGNMENT
            </h4>
            <div>
              <label className="text-sm font-medium">Assigned Team</label>
              <p className="text-sm text-muted-foreground">
                {user.teamName || "Not assigned to any team"}
              </p>
            </div>
          </div>

          <Separator />

          {/* Account Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              ACCOUNT INFORMATION
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-sm font-medium">Account Created</label>
                <p className="text-sm text-muted-foreground">
                  {formatDate(user.createdAt)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Last Updated</label>
                <p className="text-sm text-muted-foreground">
                  {formatDate(user.updatedAt)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">User ID</label>
                <p className="text-sm text-muted-foreground font-mono">
                  #{user.id}
                </p>
              </div>
            </div>
          </div>

          {/* Permissions Summary */}
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="text-sm font-medium mb-2">Permissions Summary</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              {user.role === "admin" && (
                <>
                  <p>✓ Manage users and roles</p>
                  <p>✓ Create and manage teams</p>
                  <p>✓ Full loan management access</p>
                  <p>✓ View all analytics and reports</p>
                </>
              )}
              {user.role === "staff" && (
                <>
                  <p>✓ Create and edit loans</p>
                  <p>✓ View team performance</p>
                  <p>✓ Access assigned loan data</p>
                  <p>✗ Cannot manage users or teams</p>
                </>
              )}
              {user.role === "viewer" && (
                <>
                  <p>✓ View assigned loans</p>
                  <p>✓ View team data</p>
                  <p>✗ Cannot create or edit loans</p>
                  <p>✗ Cannot manage users or teams</p>
                </>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canEditUsers && onEdit && (
            <Button onClick={onEdit}>Edit User</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UserDetailsModal;
