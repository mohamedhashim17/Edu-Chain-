import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { toast } from "sonner";
import { API } from "../App";
import { ArrowLeft, Shield, DollarSign, Calendar, User, CreditCard, CheckCircle } from "lucide-react";

export default function RequestDetail({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [donationAmount, setDonationAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchRequestDetails();
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      const [requestRes, donationsRes] = await Promise.all([
        axios.get(`${API}/requests/${id}`),
        axios.get(`${API}/donations?request_id=${id}`)
      ]);
      setRequest(requestRes.data);
      setDonations(donationsRes.data);
    } catch (error) {
      toast.error("Failed to fetch request details");
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setProcessing(true);
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      await axios.post(`${API}/donations`, {
        request_id: id,
        amount: parseFloat(donationAmount),
        payment_method: paymentMethod
      });

      toast.success("Donation successful! Thank you for your support!");
      setShowPaymentDialog(false);
      setDonationAmount("");
      fetchRequestDetails();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Donation failed");
    } finally {
      setProcessing(false);
    }
  };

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

  if (!request) {
    return null;
  }

  const progress = (request.amount_raised / request.amount_needed) * 100;
  const remainingAmount = request.amount_needed - request.amount_raised;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Button variant="ghost" onClick={() => navigate(-1)} data-testid="back-button">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Button variant="outline" onClick={onLogout} data-testid="logout-button">
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Main Request Card */}
        <Card className="border-2 shadow-xl">
          <CardHeader>
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-3xl mb-2">{request.title}</CardTitle>
                  <CardDescription className="text-base">
                    <div className="flex items-center gap-2 mt-2">
                      <User className="h-4 w-4" />
                      <span className="font-semibold">{request.student_name}</span>
                    </div>
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-base px-4 py-2">
                  {getCategoryLabel(request.category)}
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>Created {new Date(request.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Description */}
            <div>
              <h3 className="font-semibold text-lg mb-2">About this Request</h3>
              <p className="text-gray-700 leading-relaxed">{request.description}</p>
            </div>

            {/* Progress Section */}
            <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Amount Raised</p>
                  <p className="text-4xl font-bold text-gray-900">${request.amount_raised.toFixed(2)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 mb-1">Goal</p>
                  <p className="text-2xl font-bold text-gray-700">${request.amount_needed.toFixed(2)}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Progress value={progress} className="h-3" />
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-gray-700">{Math.round(progress)}% funded</span>
                  <span className="text-gray-600">${remainingAmount.toFixed(2)} remaining</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <DollarSign className="h-4 w-4" />
                <span>{donations.length} donations received</span>
              </div>
            </div>

            {/* Blockchain Verification */}
            {request.blockchain_hash && (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-green-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-green-900 mb-1">Blockchain Verified</h4>
                    <p className="text-sm text-green-700 mb-2">
                      This request is secured on the blockchain. All donations are transparently recorded.
                    </p>
                    <p className="text-xs font-mono text-green-600 break-all">
                      {request.blockchain_hash}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Donate Button (only for donors) */}
            {user.role === 'donor' && request.status === 'active' && (
              <Button
                onClick={() => setShowPaymentDialog(true)}
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white py-6 text-lg rounded-xl"
                size="lg"
                data-testid="open-donate-dialog-button"
              >
                <DollarSign className="h-5 w-5 mr-2" /> Donate Now
              </Button>
            )}

            {request.status === 'completed' && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-blue-600" />
                <div>
                  <h4 className="font-semibold text-blue-900">Goal Reached!</h4>
                  <p className="text-sm text-blue-700">This request has successfully reached its funding goal.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Donations List */}
        {donations.length > 0 && (
          <Card className="border-2 shadow-md">
            <CardHeader>
              <CardTitle>Recent Donations</CardTitle>
              <CardDescription>{donations.length} generous donations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {donations.map((donation) => (
                  <div key={donation.id} className="flex justify-between items-center border-b pb-3 last:border-0">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{donation.donor_name}</p>
                      <p className="text-xs text-gray-500 font-mono mt-1">
                        {donation.transaction_hash.slice(0, 32)}...
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(donation.timestamp).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-xl font-bold text-green-600">${donation.amount.toFixed(2)}</p>
                      <Badge variant="outline" className="mt-1">{donation.payment_method.toUpperCase()}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Make a Donation</DialogTitle>
            <DialogDescription>
              Your contribution will be blockchain-verified and directly help {request.student_name}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDonate} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="amount">Donation Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="1"
                max={remainingAmount}
                placeholder="Enter amount"
                value={donationAmount}
                onChange={(e) => setDonationAmount(e.target.value)}
                required
                data-testid="donation-amount-input"
              />
              <p className="text-xs text-gray-500">Remaining: ${remainingAmount.toFixed(2)}</p>
            </div>

            <div className="space-y-3">
              <Label>Payment Method</Label>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="upi" id="upi" data-testid="payment-upi" />
                  <Label htmlFor="upi" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      <span>UPI</span>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="card" id="card" data-testid="payment-card" />
                  <Label htmlFor="card" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      <span>Credit/Debit Card</span>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="netbanking" id="netbanking" data-testid="payment-netbanking" />
                  <Label htmlFor="netbanking" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      <span>Net Banking</span>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
              <p className="flex items-start gap-2">
                <Shield className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>This is a simulated payment for demo purposes. Your transaction will be recorded on blockchain.</span>
              </p>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white py-6"
              disabled={processing}
              data-testid="confirm-donation-button"
            >
              {processing ? "Processing Payment..." : `Donate $${donationAmount || '0.00'}`}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
