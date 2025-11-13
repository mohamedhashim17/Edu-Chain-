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
import { ArrowLeft, Shield, DollarSign, Calendar, User, CreditCard, CheckCircle, Zap, Heart } from "lucide-react";
import { getCurrencySymbol } from "../components/CountrySelect";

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

  const handleQuickDonate = (amount) => {
    setDonationAmount(amount.toString());
    setShowPaymentDialog(true);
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
        currency: user.currency || "USD",
        payment_method: paymentMethod
      });

      toast.success("Donation successful! Thank you for your support! 🎉");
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
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600"></div>
          <div className="absolute inset-0 rounded-full border-4 border-indigo-200"></div>
        </div>
      </div>
    );
  }

  if (!request) {
    return null;
  }

  const progress = (request.amount_raised / request.amount_needed) * 100;
  const remainingAmount = request.amount_needed - request.amount_raised;
  const currencySymbol = getCurrencySymbol(request.currency || "USD");
  const userCurrencySymbol = getCurrencySymbol(user.currency || "USD");

  // Quick donation presets based on remaining amount
  const quickAmounts = [
    5, 10, 25, 50
  ].filter(amt => amt <= remainingAmount);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Button variant="ghost" onClick={() => navigate(-1)} data-testid="back-button" className="hover:bg-indigo-50">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Button variant="outline" onClick={onLogout} data-testid="logout-button" className="border-indigo-200 hover:bg-indigo-50">
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Main Request Card */}
        <Card className="border-2 border-indigo-100 shadow-2xl overflow-hidden fade-in">
          <div className="h-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"></div>
          <CardHeader className="bg-gradient-to-br from-indigo-50 to-purple-50">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-3xl mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{request.title}</CardTitle>
                  <CardDescription className="text-base">
                    <div className="flex items-center gap-2 mt-2">
                      <User className="h-4 w-4" />
                      <span className="font-semibold text-gray-700">{request.student_name}</span>
                      {request.student_country && (
                        <Badge variant="outline" className="ml-2">{request.student_country}</Badge>
                      )}
                    </div>
                  </CardDescription>
                </div>
                <Badge className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 text-base">
                  {getCategoryLabel(request.category)}
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>Created {new Date(request.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {/* Description */}
            <div>
              <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <Heart className="h-5 w-5 text-indigo-600" />
                About this Request
              </h3>
              <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">{request.description}</p>
            </div>

            {/* Progress Section */}
            <Card className="border-2 border-indigo-100 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-lg">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-sm text-gray-600 mb-1 font-medium">Amount Raised</p>
                    <p className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                      {currencySymbol}{request.amount_raised.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1 font-medium">Goal</p>
                    <p className="text-3xl font-bold text-gray-700">{currencySymbol}{request.amount_needed.toFixed(2)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Progress value={progress} className="h-4 bg-gray-200" />
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-indigo-600">{Math.round(progress)}% funded</span>
                    <span className="text-gray-600 font-semibold">{currencySymbol}{remainingAmount.toFixed(2)} remaining</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600 pt-2">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="font-semibold">{donations.length} donations received</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-indigo-600" />
                    <span className="font-semibold">Blockchain verified</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Donation Buttons (only for donors and active requests) */}
            {user.role === 'donor' && request.status === 'active' && quickAmounts.length > 0 && (
              <div className="space-y-3 scale-in">
                <div className="flex items-center gap-2 text-indigo-600 font-semibold">
                  <Zap className="h-5 w-5" />
                  <h3>Quick Donate</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {quickAmounts.map((amount) => (
                    <Button
                      key={amount}
                      onClick={() => handleQuickDonate(amount)}
                      className="quick-donate-btn bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white py-6 text-lg font-bold rounded-xl shadow-lg"
                      data-testid={`quick-donate-${amount}`}
                    >
                      {userCurrencySymbol}{amount}
                    </Button>
                  ))}
                </div>
                <Button
                  onClick={() => setShowPaymentDialog(true)}
                  variant="outline"
                  className="w-full border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 py-6 text-lg font-semibold rounded-xl"
                  data-testid="custom-amount-button"
                >
                  Custom Amount
                </Button>
              </div>
            )}

            {/* Main Donate Button (only for donors) */}
            {user.role === 'donor' && request.status === 'active' && quickAmounts.length === 0 && (
              <Button
                onClick={() => setShowPaymentDialog(true)}
                className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:to-pink-700 text-white py-7 text-xl font-bold rounded-2xl shadow-2xl"
                size="lg"
                data-testid="open-donate-dialog-button"
              >
                <Heart className="h-6 w-6 mr-2 fill-current" /> Donate Now
              </Button>
            )}

            {/* Blockchain Verification */}
            {request.blockchain_hash && (
              <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-teal-50 shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Shield className="h-6 w-6 text-green-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-bold text-green-900 mb-1 text-lg">Blockchain Verified ✔️</h4>
                      <p className="text-sm text-green-700 mb-2">
                        This request is secured on the blockchain. All donations are transparently recorded.
                      </p>
                      <p className="text-xs font-mono text-green-600 break-all bg-white/50 p-2 rounded">
                        {request.blockchain_hash}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {request.status === 'completed' && (
              <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md">
                <CardContent className="p-4 flex items-center gap-3">
                  <CheckCircle className="h-8 w-8 text-blue-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-blue-900 text-lg">Goal Reached! 🎉</h4>
                    <p className="text-sm text-blue-700">This request has successfully reached its funding goal.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        {/* Donations List */}
        {donations.length > 0 && (
          <Card className="border-2 border-indigo-100 shadow-lg scale-in">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-indigo-600" />
                Recent Donations
              </CardTitle>
              <CardDescription className="font-semibold">{donations.length} generous donations</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {donations.map((donation, index) => (
                  <div
                    key={donation.id}
                    className="flex justify-between items-center border-b pb-4 last:border-0 hover:bg-indigo-50 p-3 rounded-lg transition-colors"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">{donation.donor_name}</p>
                      {donation.donor_country && (
                        <Badge variant="outline" className="mt-1 mb-1">{donation.donor_country}</Badge>
                      )}
                      <p className="text-xs text-gray-500 font-mono mt-1">
                        TX: {donation.transaction_hash.slice(0, 32)}...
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
                      <p className="text-2xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                        {getCurrencySymbol(donation.currency)}{donation.amount.toFixed(2)}
                      </p>
                      <Badge className="mt-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white">{donation.payment_method.toUpperCase()}</Badge>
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
        <DialogContent className="max-w-md border-2 border-indigo-200">
          <DialogHeader>
            <DialogTitle className="text-2xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Make a Donation
            </DialogTitle>
            <DialogDescription className="text-base">
              Your contribution will be blockchain-verified and directly help {request.student_name}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDonate} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="amount" className="text-base font-semibold">Donation Amount ({user.currency || "USD"})</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-2xl font-bold text-gray-500">
                  {userCurrencySymbol}
                </span>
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
                  className="pl-10 text-2xl font-bold h-14 border-2 border-indigo-200 focus:border-indigo-500"
                  data-testid="donation-amount-input"
                />
              </div>
              <p className="text-xs text-gray-500">Remaining: {currencySymbol}{remainingAmount.toFixed(2)} ({request.currency})</p>
            </div>

            <div className="space-y-3">
              <Label className="text-base font-semibold">Payment Method</Label>
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                {['upi', 'card', 'netbanking'].map((method) => (
                  <div key={method} className="flex items-center space-x-2 border-2 border-indigo-100 rounded-xl p-4 hover:bg-indigo-50 hover:border-indigo-300 cursor-pointer transition-all">
                    <RadioGroupItem value={method} id={method} data-testid={`payment-${method}`} />
                    <Label htmlFor={method} className="flex-1 cursor-pointer flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-indigo-600" />
                      <span className="font-semibold capitalize">{method === 'upi' ? 'UPI' : method === 'card' ? 'Credit/Debit Card' : 'Net Banking'}</span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardContent className="p-4 text-sm text-blue-800">
                <p className="flex items-start gap-2">
                  <Shield className="h-5 w-5 mt-0.5 flex-shrink-0 text-blue-600" />
                  <span><strong>Demo Mode:</strong> This is a simulated payment. Your transaction will be recorded on blockchain for transparency.</span>
                </p>
              </CardContent>
            </Card>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:to-pink-700 text-white py-7 text-xl font-bold rounded-2xl shadow-lg"
              disabled={processing}
              data-testid="confirm-donation-button"
            >
              {processing ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing Payment...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Heart className="h-5 w-5 fill-current" />
                  Donate {userCurrencySymbol}{donationAmount || '0.00'}
                </span>
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
