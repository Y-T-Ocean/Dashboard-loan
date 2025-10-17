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
import { loansApi, teamsApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import type { Loan, Team, LoanStatus } from "@/types";

interface LoanFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  loan?: Loan | null;
  mode: "create" | "edit";
}

interface LoanFormData {
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone: string;
  amount: number;
  purpose: string;
  termMonths: number;
  interestRate: number;
  status: LoanStatus;
  teamId?: number;
}

interface FormErrors {
  borrowerName?: string;
  borrowerEmail?: string;
  borrowerPhone?: string;
  amount?: string;
  purpose?: string;
  termMonths?: string;
  interestRate?: string;
}

const initialFormData: LoanFormData = {
  borrowerName: "",
  borrowerEmail: "",
  borrowerPhone: "",
  amount: 0,
  purpose: "",
  termMonths: 12,
  interestRate: 15,
  status: "pending",
  teamId: undefined,
};

/**
 * Loan Form Modal Component
 * Handles creating and editing loan applications
 */
const LoanFormModal: React.FC<LoanFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  loan,
  mode,
}) => {
  const { hasRole } = useAuth();
  const [formData, setFormData] = useState<LoanFormData>(initialFormData);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const canEditStatus = hasRole([UserRole.ADMIN, UserRole.STAFF]);
  const canAssignTeam = hasRole([UserRole.ADMIN]);

  useEffect(() => {
    if (isOpen) {
      loadTeams();
      if (mode === "edit" && loan) {
        // Populate form with existing loan data
        setFormData({
          borrowerName: loan.borrowerName,
          borrowerEmail: loan.borrowerEmail,
          borrowerPhone: loan.borrowerPhone,
          amount: loan.amount,
          purpose: loan.purpose,
          termMonths: loan.termMonths,
          interestRate: loan.interestRate,
          status: loan.status,
          teamId: loan.teamId || undefined,
        });
      } else {
        // Reset form for create mode
        setFormData(initialFormData);
      }
      setErrors({});
    }
  }, [isOpen, loan, mode]);

  const loadTeams = async () => {
    try {
      const response = await teamsApi.getTeams({ limit: 100 });
      setTeams(response.data);
    } catch (error) {
      console.error("Failed to load teams:", error);
    }
  };

  const handleInputChange = (
    key: keyof LoanFormData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    // Clear error when user starts typing
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key as keyof FormErrors]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.borrowerName.trim()) {
      newErrors.borrowerName = "Borrower name is required";
    }

    if (!formData.borrowerEmail.trim()) {
      newErrors.borrowerEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.borrowerEmail)) {
      newErrors.borrowerEmail = "Please enter a valid email";
    }

    if (!formData.borrowerPhone.trim()) {
      newErrors.borrowerPhone = "Phone number is required";
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = "Please enter a valid amount";
    }

    if (!formData.purpose.trim()) {
      newErrors.purpose = "Loan purpose is required";
    }

    if (!formData.termMonths || formData.termMonths <= 0) {
      newErrors.termMonths = "Please enter a valid duration";
    }

    if (!formData.interestRate || formData.interestRate < 0) {
      newErrors.interestRate = "Please enter a valid interest rate";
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
      const loanData = {
        ...formData,
        // Convert empty string to undefined for optional fields
        teamId: formData.teamId || undefined,
      };

      if (mode === "create") {
        await loansApi.createLoan(loanData);
      } else if (mode === "edit" && loan) {
        await loansApi.updateLoan(loan.id, loanData);
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to save loan:", error);
      // Handle validation errors from backend
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert(`Failed to ${mode} loan. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Loan" : "Edit Loan"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Fill in the details to create a new loan application."
              : "Update the loan application details."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Borrower Information */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">
              BORROWER INFORMATION
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="borrowerName">Full Name *</Label>
                <Input
                  id="borrowerName"
                  placeholder="Enter full name"
                  value={formData.borrowerName}
                  onChange={(e) =>
                    handleInputChange("borrowerName", e.target.value)
                  }
                  className={errors.borrowerName ? "border-destructive" : ""}
                />
                {errors.borrowerName && (
                  <p className="text-sm text-destructive">
                    {errors.borrowerName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="borrowerEmail">Email Address *</Label>
                <Input
                  id="borrowerEmail"
                  type="email"
                  placeholder="Enter email address"
                  value={formData.borrowerEmail}
                  onChange={(e) =>
                    handleInputChange("borrowerEmail", e.target.value)
                  }
                  className={errors.borrowerEmail ? "border-destructive" : ""}
                />
                {errors.borrowerEmail && (
                  <p className="text-sm text-destructive">
                    {errors.borrowerEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="borrowerPhone">Phone Number *</Label>
              <Input
                id="borrowerPhone"
                placeholder="Enter phone number"
                value={formData.borrowerPhone}
                onChange={(e) =>
                  handleInputChange("borrowerPhone", e.target.value)
                }
                className={errors.borrowerPhone ? "border-destructive" : ""}
              />
              {errors.borrowerPhone && (
                <p className="text-sm text-destructive">
                  {errors.borrowerPhone}
                </p>
              )}
            </div>
          </div>

          {/* Loan Details */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-muted-foreground">
              LOAN DETAILS
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Loan Amount *</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  min="0"
                  step="0.01"
                  value={formData.amount || ""}
                  onChange={(e) =>
                    handleInputChange("amount", parseFloat(e.target.value) || 0)
                  }
                  className={errors.amount ? "border-destructive" : ""}
                />
                {errors.amount && (
                  <p className="text-sm text-destructive">{errors.amount}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="termMonths">Duration (months) *</Label>
                <Input
                  id="termMonths"
                  type="number"
                  placeholder="Duration in months"
                  min="1"
                  value={formData.termMonths || ""}
                  onChange={(e) =>
                    handleInputChange(
                      "termMonths",
                      parseInt(e.target.value) || 0
                    )
                  }
                  className={errors.termMonths ? "border-destructive" : ""}
                />
                {errors.termMonths && (
                  <p className="text-sm text-destructive">
                    {errors.termMonths}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="interestRate">
                Interest Rate (% per annum) *
              </Label>
              <Input
                id="interestRate"
                type="number"
                placeholder="Interest rate"
                min="0"
                step="0.01"
                value={formData.interestRate || ""}
                onChange={(e) =>
                  handleInputChange(
                    "interestRate",
                    parseFloat(e.target.value) || 0
                  )
                }
                className={errors.interestRate ? "border-destructive" : ""}
              />
              {errors.interestRate && (
                <p className="text-sm text-destructive">
                  {errors.interestRate}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Loan Purpose *</Label>
              <Textarea
                id="purpose"
                placeholder="Describe the purpose of the loan"
                value={formData.purpose}
                onChange={(e) => handleInputChange("purpose", e.target.value)}
                className={errors.purpose ? "border-destructive" : ""}
              />
              {errors.purpose && (
                <p className="text-sm text-destructive">{errors.purpose}</p>
              )}
            </div>
          </div>

          {/* Administrative Details */}
          {(canEditStatus || canAssignTeam) && (
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-muted-foreground">
                ADMINISTRATIVE
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {canEditStatus && (
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: LoanStatus) =>
                        handleInputChange("status", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="disbursed">Disbursed</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {canAssignTeam && (
                  <div className="space-y-2">
                    <Label>Assign to Team</Label>
                    <Select
                      value={formData.teamId?.toString() || ""}
                      onValueChange={(value) =>
                        handleInputChange(
                          "teamId",
                          value ? parseInt(value) : ""
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select team" />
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
                )}
              </div>
            </div>
          )}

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
                ? "Create Loan"
                : "Update Loan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LoanFormModal;
