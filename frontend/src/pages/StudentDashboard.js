import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { toast } from "sonner";
import { API } from "../App";
import { Plus, LogOut, DollarSign, TrendingUp, CheckCircle, Shield, ExternalLink } from "lucide-react";

export default function StudentDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount_needed: "",
    category: "exam_fees"
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsRes, donationsRes] = await Promise.all([
        axios.get(`${API}/requests?student_id=${user.id}`),
        axios.get(`${API}/donations?student_id=${user.id}`)
      ]);
      setRequests(requestsRes.data);
      setDonations(donationsRes.data);
    } catch (error) {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/requests`, {
        ...formData,
        amount_needed: parseFloat(formData.amount_needed)
      });
      toast.success("Funding request created successfully!");
      setShowCreateDialog(false);
      setFormData({ title: "", description: "", amount_needed: "", category: "exam_fees" });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to create request");
    }
  };

  const totalRaised = donations.reduce((sum, d) => sum + d.amount, 0);
  const totalRequested = requests.reduce((sum, r) => sum + r.amount_needed, 0);
  const activeRequests = requests.filter(r => r.status === 'active').length;

  const getCategoryLabel = (category) => {
    const labels = {
      exam_fees: "Exam Fees",
      transport: "Transport",
      internet: "Internet Data",
      books: "Books",
      other: "Other"
    };
    return labels[category] || category;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome back, {user.name}!</p>
          </div>
          <Button variant="outline" onClick={onLogout} data-testid="logout-button">
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Raised</CardTitle>
              <DollarSign className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">${totalRaised.toFixed(2)}</div>
              <p className="text-xs text-gray-500 mt-1">From {donations.length} donations</p>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Requests</CardTitle>
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{activeRequests}</div>
              <p className="text-xs text-gray-500 mt-1">Out of {requests.length} total</p>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Requested</CardTitle>
              <CheckCircle className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">${totalRequested.toFixed(2)}</div>
              <p className="text-xs text-gray-500 mt-1">Across all requests</p>
            </CardContent>
          </Card>
        </div>

        {/* Create Request Button */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" data-testid="create-request-button">
              <Plus className="h-4 w-4 mr-2" /> Create New Request
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Funding Request</DialogTitle>
              <DialogDescription>
                Describe what you need help with. Be specific about how the funds will be used.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateRequest} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Help needed for exam registration fees"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  data-testid="request-title-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Explain your situation and how this support will help you..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={4}
                  data-testid="request-description-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount Needed ($)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="25.00"
                    value={formData.amount_needed}
                    onChange={(e) => setFormData({ ...formData, amount_needed: e.target.value })}
                    required
                    data-testid="request-amount-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger data-testid="request-category-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="exam_fees">Exam Fees</SelectItem>
                      <SelectItem value="transport">Transport</SelectItem>
                      <SelectItem value="internet">Internet Data</SelectItem>
                      <SelectItem value="books">Books</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" data-testid="submit-request-button">
                Create Request
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Requests List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">My Funding Requests</h2>
          {requests.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-500">You haven't created any funding requests yet.</p>
              <Button
                className="mt-4 bg-blue-600 hover:bg-blue-700"
                onClick={() => setShowCreateDialog(true)}
                data-testid="empty-state-create-button"
              >
                Create Your First Request
              </Button>
            </Card>
          ) : (
            <div className="grid gap-6">
              {requests.map((request) => (
                <Card key={request.id} className="border-2 shadow-md hover:shadow-lg card-hover" data-testid={`request-card-${request.id}`}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{request.title}</CardTitle>
                        <CardDescription className="mt-1">
                          <Badge variant="outline" className="mr-2">{getCategoryLabel(request.category)}</Badge>
                          <Badge variant={request.status === 'active' ? 'default' : request.status === 'completed' ? 'success' : 'secondary'}>
                            {request.status}
                          </Badge>
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">${request.amount_raised.toFixed(2)}</div>
                        <div className="text-sm text-gray-500">of ${request.amount_needed.toFixed(2)}</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-600">{request.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-semibold">{Math.round((request.amount_raised / request.amount_needed) * 100)}%</span>
                      </div>
                      <Progress value={(request.amount_raised / request.amount_needed) * 100} className="h-2" />
                    </div>

                    {request.blockchain_hash && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        <Shield className="h-4 w-4 text-green-600" />
                        <span className="font-mono text-xs truncate">Blockchain: {request.blockchain_hash}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/request/${request.id}`)}
                          data-testid={`view-details-button-${request.id}`}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    )}

                    <div className="text-xs text-gray-500">
                      Created {new Date(request.created_at).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Donations Received */}
        {donations.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Donations Received</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {donations.slice(0, 5).map((donation) => (
                    <div key={donation.id} className="flex justify-between items-center border-b pb-3 last:border-0">
                      <div>
                        <p className="font-semibold text-gray-900">{donation.donor_name}</p>
                        <p className="text-xs text-gray-500 font-mono">{donation.transaction_hash.slice(0, 16)}...</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">${donation.amount.toFixed(2)}</p>
                        <p className="text-xs text-gray-500">{new Date(donation.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
