import { useState, useEffect } from "react";
import { Plus, Search, Filter, Edit, Trash2, Eye } from "lucide-react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { loansApi, teamsApi } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
// import { useTeam } from "@/context/TeamContext";  // Temporarily disabled
import { formatCurrency, formatDate } from "@/utils/helpers";
import { UserRole } from "@/types";
import LoanFormModal from "@/components/loans/LoanFormModal";
import LoanDetailsModal from "@/components/loans/LoanDetailsModal";
import type { Loan, LoanFilters, Team, LoanStatus } from "@/types";

/**
 * Loans Page Component
 * Comprehensive loan management with CRUD operations, filtering, and search
 */
const LoansPage: React.FC = () => {
  const { hasRole, state: authState } = useAuth();

  // Temporarily disable team context to isolate issues
  // const { selectedTeamId, isAllTeamsView } = useTeam();
  const selectedTeamId = null;
  const isAllTeamsView = true;

  // Debug authentication state
  console.log("🔐 Auth State:", authState);
  console.log("🎯 LoansPage component loaded successfully");

  // Temporary debug: show a simple message to test if component renders
  if (!authState.isAuthenticated && !authState.isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          <h3 className="font-bold">Debug: Not Authenticated</h3>
          <p>
            You need to login first. The page is working but requires
            authentication.
          </p>
          <p>
            Go to{" "}
            <a href="/login" className="underline">
              Login Page
            </a>
          </p>
        </div>
      </div>
    );
  }

  const [loans, setLoans] = useState<Loan[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  // Debug team context
  console.log("🔧 Team Context State:", { selectedTeamId, isAllTeamsView });
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");

  // Filter states
  const [filters, setFilters] = useState<LoanFilters>({
    search: "",
    status: "",
    teamId: "",
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  useEffect(() => {
    console.log("� Loading data with current auth state...");
    loadLoans();
    loadTeams();
  }, [filters]);

  // Update filters when selected team changes (temporarily disabled)
  // useEffect(() => {
  //   console.log("🔄 Team context changed:", { selectedTeamId, isAllTeamsView });
  //   if (isAllTeamsView) {
  //     // Show all teams data
  //     console.log("🌐 Setting filters for all teams view");
  //     setFilters((prev) => ({ ...prev, teamId: "", page: 1 }));
  //   } else if (selectedTeamId) {
  //     // Filter by selected team
  //     console.log("🎯 Setting filters for team:", selectedTeamId);
  //     setFilters((prev) => ({ ...prev, teamId: selectedTeamId, page: 1 }));
  //   }
  // }, [selectedTeamId, isAllTeamsView]);

  const loadLoans = async () => {
    try {
      setLoading(true);
      console.log("🔍 Loading loans with filters:", filters);
      console.log("🔐 Current auth state:", authState);

      if (!authState.isAuthenticated) {
        console.log("⚠️ User not authenticated, skipping loan loading");
        setLoading(false);
        return;
      }

      const response = await loansApi.getLoans(filters);
      console.log("✅ Loans loaded:", response);
      setLoans(response.data);
      setTotalPages(response.totalPages);
      setCurrentPage(response.page);
    } catch (error: any) {
      console.error("❌ Failed to load loans:", error);
      if (error.response?.status === 401) {
        console.log("🚪 Authentication failed, user needs to login");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadTeams = async () => {
    try {
      console.log("🏢 Loading teams...");
      if (!authState.isAuthenticated) {
        console.log("⚠️ User not authenticated, skipping teams loading");
        return;
      }
      const response = await teamsApi.getTeams({ limit: 100 });
      console.log("✅ Teams loaded:", response);
      setTeams(response.data);
    } catch (error: any) {
      console.error("❌ Failed to load teams:", error);
    }
  };

  const handleSearch = (value: string) => {
    setFilters((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handleFilterChange = (key: keyof LoanFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const handleDeleteLoan = async (loanId: number) => {
    if (!confirm("Are you sure you want to delete this loan?")) return;

    try {
      await loansApi.deleteLoan(loanId);
      loadLoans();
    } catch (error) {
      console.error("Failed to delete loan:", error);
      alert("Failed to delete loan. Please try again.");
    }
  };

  const handleCreateLoan = () => {
    setSelectedLoan(null);
    setFormMode("create");
    setShowFormModal(true);
  };

  const handleEditLoan = (loan: Loan) => {
    setSelectedLoan(loan);
    setFormMode("edit");
    setShowFormModal(true);
  };

  const handleViewLoan = (loan: Loan) => {
    setSelectedLoan(loan);
    setShowDetailsModal(true);
  };

  const handleFormSuccess = () => {
    loadLoans();
    setShowFormModal(false);
  };

  const handleDetailsEdit = () => {
    setShowDetailsModal(false);
    setFormMode("edit");
    setShowFormModal(true);
  };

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

  const canEditLoans = hasRole([UserRole.ADMIN, UserRole.STAFF]);
  const canDeleteLoans = hasRole([UserRole.ADMIN]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Loan Management</h1>
          <p className="text-muted-foreground">
            Manage loan applications and track their status
            {!isAllTeamsView && selectedTeamId && (
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                Team: {teams.find((t) => t.id === selectedTeamId)?.name}
              </span>
            )}
          </p>
        </div>
        {canEditLoans && (
          <Button className="w-full sm:w-auto" onClick={handleCreateLoan}>
            <Plus className="mr-2 h-4 w-4" />
            New Loan
          </Button>
        )}
      </div>

      {/* Filters Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
          <CardDescription>
            Filter and search through loan applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search borrowers..."
                  className="pl-10"
                  value={filters.search || ""}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={filters.status || "all"}
                onValueChange={(value) =>
                  handleFilterChange("status", value === "all" ? "" : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="disbursed">Disbursed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Team Filter */}
            <div className="space-y-2">
              <Label>Team</Label>
              {!isAllTeamsView && selectedTeamId ? (
                <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-md border">
                  <span className="text-sm text-blue-700">
                    Filtered by:{" "}
                    {teams.find((t) => t.id === selectedTeamId)?.name ||
                      "Selected Team"}
                  </span>
                  <span className="text-xs text-blue-600">
                    (Use team switcher to change)
                  </span>
                </div>
              ) : (
                <Select
                  value={filters.teamId?.toString() || "all"}
                  onValueChange={(value) =>
                    handleFilterChange(
                      "teamId",
                      value === "all" ? "" : parseInt(value)
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All teams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All teams</SelectItem>
                    {teams.map((team) => (
                      <SelectItem key={team.id} value={team.id.toString()}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Sort By */}
            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select
                value={filters.sortBy || "createdAt"}
                onValueChange={(value) => handleFilterChange("sortBy", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Date Created</SelectItem>
                  <SelectItem value="amount">Amount</SelectItem>
                  <SelectItem value="borrowerName">Borrower Name</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loans Table */}
      <Card>
        <CardHeader>
          <CardTitle>Loan Applications</CardTitle>
          <CardDescription>
            {loading ? "Loading..." : `${loans.length} loans found`}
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
                    <TableHead>Borrower</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <div className="text-muted-foreground">
                          <p className="text-lg font-medium">No loans found</p>
                          <p className="text-sm">
                            Try adjusting your filters or create a new loan.
                          </p>
                          <div className="mt-4 text-xs bg-gray-100 p-3 rounded">
                            <p>
                              <strong>Debug Info:</strong>
                            </p>
                            <p>Selected Team ID: {selectedTeamId || "None"}</p>
                            <p>
                              All Teams View: {isAllTeamsView ? "Yes" : "No"}
                            </p>
                            <p>Current Filters: {JSON.stringify(filters)}</p>
                            <p>Total Teams: {teams.length}</p>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    loans.map((loan) => (
                      <TableRow key={loan.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {loan.borrowerName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {loan.borrowerEmail}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(loan.amount)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(loan.status)}>
                            {loan.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {loan.teamName || "Unassigned"}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(loan.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleViewLoan(loan)}
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {canEditLoans && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleEditLoan(loan)}
                                title="Edit Loan"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                            {canDeleteLoans && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteLoan(loan.id)}
                                className="text-destructive hover:text-destructive"
                                title="Delete Loan"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between space-x-2 py-4">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
              </div>
              <div className="space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <LoanFormModal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        onSuccess={handleFormSuccess}
        loan={selectedLoan}
        mode={formMode}
      />

      <LoanDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        onEdit={handleDetailsEdit}
        loan={selectedLoan}
      />
    </div>
  );
};

export default LoansPage;
