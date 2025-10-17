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
import { formatCurrency, formatDate } from "@/utils/helpers";
import { UserRole } from "@/types";
import type { Loan, LoanStatus } from "@/types";

interface LoanDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit?: () => void;
  loan: Loan | null;
}

/**
 * Loan Details Modal Component
 * Displays comprehensive loan information in a modal
 */
const LoanDetailsModal: React.FC<LoanDetailsModalProps> = ({
  isOpen,
  onClose,
  onEdit,
  loan,
}) => {
  const { hasRole } = useAuth();

  const canEditLoans = hasRole([UserRole.ADMIN, UserRole.STAFF]);

  const getStatusBadgeVariant = (status: LoanStatus) => {
    switch (status) {
      case "approved":
        return "default";
      case "pending":
        return "secondary";
      case "rejected":
        return "destructive";
      case "disbursed":
        return "outline";
      default:
        return "secondary";
    }
  };

  const calculateTotalAmount = (
    amount: number,
    interestRate: number,
    termMonths: number
  ) => {
    const monthlyRate = interestRate / 100 / 12;
    const totalInterest = amount * monthlyRate * termMonths;
    return amount + totalInterest;
  };

  const calculateMonthlyPayment = (
    amount: number,
    interestRate: number,
    termMonths: number
  ) => {
    const monthlyRate = interestRate / 100 / 12;
    if (monthlyRate === 0) return amount / termMonths;

    const monthlyPayment =
      (amount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
      (Math.pow(1 + monthlyRate, termMonths) - 1);

    return monthlyPayment;
  };

  if (!loan) return null;

  const totalAmount = calculateTotalAmount(
    loan.amount,
    loan.interestRate,
    loan.termMonths
  );
  const monthlyPayment = calculateMonthlyPayment(
    loan.amount,
    loan.interestRate,
    loan.termMonths
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Loan Details</span>
            <Badge variant={getStatusBadgeVariant(loan.status)}>
              {loan.status.toUpperCase()}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Complete information for loan application #{loan.id}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Borrower Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              BORROWER INFORMATION
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <p className="text-sm text-muted-foreground">
                  {loan.borrowerName}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Email Address</label>
                <p className="text-sm text-muted-foreground">
                  {loan.borrowerEmail}
                </p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Phone Number</label>
              <p className="text-sm text-muted-foreground">
                {loan.borrowerPhone}
              </p>
            </div>
          </div>

          <Separator />

          {/* Loan Details */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              LOAN DETAILS
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Principal Amount</label>
                <p className="text-lg font-semibold">
                  {formatCurrency(loan.amount)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Interest Rate</label>
                <p className="text-lg font-semibold">
                  {loan.interestRate}% per annum
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Term</label>
                <p className="text-lg font-semibold">
                  {loan.termMonths} months
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Status</label>
                <div className="mt-1">
                  <Badge variant={getStatusBadgeVariant(loan.status)}>
                    {loan.status}
                  </Badge>
                </div>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Purpose</label>
              <p className="text-sm text-muted-foreground mt-1">
                {loan.purpose}
              </p>
            </div>
          </div>

          <Separator />

          {/* Payment Calculations */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              PAYMENT BREAKDOWN
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <label className="text-sm font-medium">Monthly Payment</label>
                <p className="text-xl font-bold text-primary">
                  {formatCurrency(monthlyPayment)}
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <label className="text-sm font-medium">Total Amount</label>
                <p className="text-xl font-bold">
                  {formatCurrency(totalAmount)}
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <label className="text-sm font-medium">Total Interest</label>
                <p className="text-lg font-semibold text-orange-600">
                  {formatCurrency(totalAmount - loan.amount)}
                </p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <label className="text-sm font-medium">
                  Loan-to-Payment Ratio
                </label>
                <p className="text-lg font-semibold">
                  {((totalAmount / loan.amount) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Administrative Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              ADMINISTRATIVE INFORMATION
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Assigned Team</label>
                <p className="text-sm text-muted-foreground">
                  {loan.teamName || "Unassigned"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Assigned User</label>
                <p className="text-sm text-muted-foreground">
                  {loan.assignedUserName || "Unassigned"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Created Date</label>
                <p className="text-sm text-muted-foreground">
                  {formatDate(loan.createdAt)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Last Updated</label>
                <p className="text-sm text-muted-foreground">
                  {formatDate(loan.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {canEditLoans && onEdit && (
            <Button onClick={onEdit}>Edit Loan</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LoanDetailsModal;
