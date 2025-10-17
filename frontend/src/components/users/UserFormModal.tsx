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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usersApi, teamsApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import type { User, Team, UserCreate, UserUpdate } from "@/types";

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user?: User | null;
  mode: "create" | "edit";
}

interface UserFormData {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  teamId?: number;
}

interface FormErrors {
  username?: string;
  email?: string;
  password?: string;
  role?: string;
}

const initialFormData: UserFormData = {
  username: "",
  email: "",
  password: "",
  role: UserRole.VIEWER,
  teamId: undefined,
};

/**
 * User Form Modal Component
 * Handles creating and editing user accounts
 */
const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  user,
  mode,
}) => {
  const { hasRole } = useAuth();
  const [formData, setFormData] = useState<UserFormData>(initialFormData);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const canManageUsers = hasRole([UserRole.ADMIN]);

  useEffect(() => {
    if (isOpen) {
      loadTeams();
      if (mode === "edit" && user) {
        // Populate form with existing user data
        setFormData({
          username: user.username,
          email: user.email,
          password: "", // Don't pre-fill password for security
          role: user.role,
          teamId: user.teamId || undefined,
        });
      } else {
        // Reset form for create mode
        setFormData(initialFormData);
      }
      setErrors({});
    }
  }, [isOpen, user, mode]);

  const loadTeams = async () => {
    try {
      const response = await teamsApi.getTeams({ limit: 100 });
      setTeams(response.data);
    } catch (error) {
      console.error("Failed to load teams:", error);
    }
  };

  const handleInputChange = (
    key: keyof UserFormData,
    value: string | UserRole | number
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    // Clear error when user starts typing
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
    } else if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (mode === "create" && !formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.role) {
      newErrors.role = "Role is required";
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
        const userData: UserCreate = {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          teamId: formData.teamId,
        };
        await usersApi.createUser(userData);
      } else if (mode === "edit" && user) {
        const userData: UserUpdate = {
          username: formData.username,
          email: formData.email,
          role: formData.role,
          teamId: formData.teamId,
        };
        // Only include password if it was provided
        if (formData.password) {
          (userData as any).password = formData.password;
        }
        await usersApi.updateUser(user.id, userData);
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to save user:", error);
      // Handle validation errors from backend
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert(`Failed to ${mode} user. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!canManageUsers) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New User" : "Edit User"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Add a new user to the system with appropriate role and team assignment."
              : "Update user information, role, and team assignment."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div className="space-y-2">
            <Label htmlFor="username">Username *</Label>
            <Input
              id="username"
              placeholder="Enter username"
              value={formData.username}
              onChange={(e) => handleInputChange("username", e.target.value)}
              className={errors.username ? "border-destructive" : ""}
            />
            {errors.username && (
              <p className="text-sm text-destructive">{errors.username}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              className={errors.email ? "border-destructive" : ""}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">
              Password{" "}
              {mode === "create" ? "*" : "(leave blank to keep current)"}
            </Label>
            <Input
              id="password"
              type="password"
              placeholder={
                mode === "create" ? "Enter password" : "Enter new password"
              }
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              className={errors.password ? "border-destructive" : ""}
            />
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password}</p>
            )}
          </div>

          {/* Role */}
          <div className="space-y-2">
            <Label>Role *</Label>
            <Select
              value={formData.role}
              onValueChange={(value: UserRole) =>
                handleInputChange("role", value)
              }
            >
              <SelectTrigger
                className={errors.role ? "border-destructive" : ""}
              >
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={UserRole.ADMIN}>Admin</SelectItem>
                <SelectItem value={UserRole.STAFF}>Staff</SelectItem>
                <SelectItem value={UserRole.VIEWER}>Viewer</SelectItem>
              </SelectContent>
            </Select>
            {errors.role && (
              <p className="text-sm text-destructive">{errors.role}</p>
            )}
          </div>

          {/* Team Assignment */}
          <div className="space-y-2">
            <Label>Team Assignment</Label>
            <Select
              value={formData.teamId?.toString() || ""}
              onValueChange={(value) =>
                handleInputChange("teamId", value ? parseInt(value) : "")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select team (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="null">No team</SelectItem>
                {teams.map((team) => (
                  <SelectItem key={team.id} value={team.id.toString()}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                ? "Create User"
                : "Update User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UserFormModal;
