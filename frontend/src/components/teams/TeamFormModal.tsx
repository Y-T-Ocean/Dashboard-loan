import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { teamsApi, usersApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import type { Team, User, TeamCreate, TeamUpdate } from "@/types";

interface TeamFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  team?: Team | null;
  mode: "create" | "edit";
}

interface TeamFormData {
  name: string;
  description: string;
  managerId?: number;
}

interface FormErrors {
  name?: string;
  description?: string;
  managerId?: string;
}

const initialFormData: TeamFormData = {
  name: "",
  description: "",
  managerId: undefined,
};

/**
 * Team Form Modal Component
 * Handles creating and editing teams
 */
const TeamFormModal: React.FC<TeamFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  team,
  mode,
}) => {
  const { hasRole } = useAuth();
  const [formData, setFormData] = useState<TeamFormData>(initialFormData);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const canManageTeams = hasRole([UserRole.ADMIN]);

  useEffect(() => {
    if (isOpen) {
      loadUsers();
      if (mode === "edit" && team) {
        // Populate form with existing team data
        setFormData({
          name: team.name,
          description: team.description,
          managerId: team.managerId || undefined,
        });
      } else {
        // Reset form for create mode
        setFormData(initialFormData);
      }
      setErrors({});
    }
  }, [isOpen, team, mode]);

  const loadUsers = async () => {
    try {
      // Load users who can be managers (Admin and Staff)
      const response = await usersApi.getUsers({ limit: 100 });
      const eligibleUsers = response.data.filter(
        (user) => user.role === UserRole.ADMIN || user.role === UserRole.STAFF
      );
      setUsers(eligibleUsers);
    } catch (error) {
      console.error("Failed to load users:", error);
    }
  };

  const handleInputChange = (
    key: keyof TeamFormData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    // Clear error when user starts typing
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Team name is required";
    } else if (formData.name.length < 3) {
      newErrors.name = "Team name must be at least 3 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (mode === "create") {
        const teamData: TeamCreate = {
          name: formData.name,
          description: formData.description,
          managerId: formData.managerId || 0, // Default to 0 if no manager selected
        };
        await teamsApi.createTeam(teamData);
      } else if (mode === "edit" && team) {
        const teamData: TeamUpdate = {
          name: formData.name,
          description: formData.description,
          managerId: formData.managerId,
        };
        await teamsApi.updateTeam(team.id, teamData);
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to save team:", error);
      // Handle validation errors from backend
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert(`Failed to ${mode} team. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!canManageTeams) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Team" : "Edit Team"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Create a new team and assign a manager."
              : "Update team information and manager assignment."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Team Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Team Name *</Label>
            <Input
              id="name"
              placeholder="Enter team name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className={errors.name ? "border-destructive" : ""}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the team's purpose and responsibilities"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className={errors.description ? "border-destructive" : ""}
              rows={3}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description}</p>
            )}
          </div>

          {/* Manager Assignment */}
          <div className="space-y-2">
            <Label>Team Manager</Label>
            <Select
              value={formData.managerId?.toString() || ""}
              onValueChange={(value) =>
                handleInputChange("managerId", value ? parseInt(value) : "")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select team manager (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="null">No manager</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.username} ({user.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Only Admin and Staff users can be assigned as team managers
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading
                ? mode === "create"
                  ? "Creating..."
                  : "Updating..."
                : mode === "create"
                ? "Create Team"
                : "Update Team"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TeamFormModal;
