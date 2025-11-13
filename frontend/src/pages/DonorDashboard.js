import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "sonner";
import { API } from "../App";
import { LogOut, Heart, DollarSign, TrendingUp, Users, Search, Filter } from "lucide-react";

export default function DonorDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsRes, donationsRes, statsRes] = await Promise.all([
        axios.get(`${API}/requests?status=active`),
        axios.get(`${API}/donations?donor_id=${user.id}`),
        axios.get(`${API}/stats`)
      ]);
      setRequests(requestsRes.data);
      setDonations(donationsRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          request.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          request.student_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || request.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Donor Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome back, {user.name}!</p>
          </div>
          <Button variant="outline" onClick={onLogout} data-testid="logout-button">
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Donated</CardTitle>
              <DollarSign className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">${totalDonated.toFixed(2)}</div>
              <p className="text-xs text-gray-500 mt-1">{donations.length} donations</p>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Requests</CardTitle>
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.active_requests || 0}</div>
              <p className="text-xs text-gray-500 mt-1">Students need help</p>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Students Helped</CardTitle>
              <Users className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{new Set(donations.map(d => d.student_id)).size}</div>
              <p className="text-xs text-gray-500 mt-1">Unique students</p>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Community Impact</CardTitle>
              <Heart className="h-5 w-5 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">${stats.total_donated?.toFixed(0) || 0}</div>
              <p className="text-xs text-gray-500 mt-1">Total raised by all</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="border-2 shadow-md">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search requests by title, description, or student name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-input"
                />
              </div>
              <div className="w-full md:w-48">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger data-testid="category-filter">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="exam_fees">Exam Fees</SelectItem>
                    <SelectItem value="transport">Transport</SelectItem>
                    <SelectItem value="internet">Internet Data</SelectItem>
                    <SelectItem value="books">Books</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Available Requests */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Students Needing Help</h2>
            <p className="text-sm text-gray-600">{filteredRequests.length} requests available</p>
          </div>

          {filteredRequests.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-gray-500">
                {searchQuery || categoryFilter !== "all" 
                  ? "No requests match your filters."
                  : "No active requests at the moment."}
              </p>
            </Card>
          ) : (
            <div className="grid gap-6">
              {filteredRequests.map((request) => (
                <Card
                  key={request.id}
                  className="border-2 shadow-md hover:shadow-xl card-hover cursor-pointer"
                  onClick={() => navigate(`/request/${request.id}`)}
                  data-testid={`request-card-${request.id}`}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-xl">{request.title}</CardTitle>
                        <CardDescription className="mt-2">
                          <span className="font-semibold text-gray-700">By {request.student_name}</span>
                        </CardDescription>
                        <div className="mt-2">
                          <Badge variant="outline">{getCategoryLabel(request.category)}</Badge>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-2xl font-bold text-green-600">${request.amount_raised.toFixed(2)}</div>
                        <div className="text-sm text-gray-500">of ${request.amount_needed.toFixed(2)}</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-600 line-clamp-2">{request.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-semibold">{Math.round((request.amount_raised / request.amount_needed) * 100)}%</span>
                      </div>
                      <Progress value={(request.amount_raised / request.amount_needed) * 100} className="h-2" />
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <div className="text-xs text-gray-500">
                        Created {new Date(request.created_at).toLocaleDateString()}
                      </div>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/request/${request.id}`);
                        }}
                        className="bg-green-600 hover:bg-green-700"
                        data-testid={`donate-button-${request.id}`}
                      >
                        <Heart className="h-4 w-4 mr-2" /> Donate Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* My Donation History */}
        {donations.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">My Donation History</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {donations.slice(0, 10).map((donation) => (
                    <div key={donation.id} className="flex justify-between items-center border-b pb-3 last:border-0">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">Donated to {donation.donor_name}</p>
                        <p className="text-xs text-gray-500 font-mono mt-1">
                          TX: {donation.transaction_hash.slice(0, 24)}...
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {donation.payment_method.toUpperCase()} • {new Date(donation.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-lg font-bold text-green-600">${donation.amount.toFixed(2)}</p>
                        <Badge variant="success" className="mt-1">Completed</Badge>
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
