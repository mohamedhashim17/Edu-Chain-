import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { ArrowRight, Shield, TrendingUp, Heart, Lock, Users, Globe, Zap, CheckCircle } from "lucide-react";

export default function Landing({ user }) {
  const navigate = useNavigate();

  const handleGetStarted = (role) => {
    if (user) {
      navigate(user.role === 'student' ? '/student/dashboard' : '/donor/dashboard');
    } else {
      navigate(role === 'student' ? '/student/auth' : '/donor/auth');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="px-6 py-6 max-w-7xl mx-auto relative z-10">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="relative">
              <Shield className="h-9 w-9 text-indigo-600 transform group-hover:rotate-12 transition-transform" />
              <div className="absolute inset-0 bg-indigo-600 opacity-20 blur-xl group-hover:opacity-30 transition-opacity"></div>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              EduChain
            </h1>
          </div>
          {user ? (
            <Button
              onClick={() => navigate(user.role === 'student' ? '/student/dashboard' : '/donor/dashboard')}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg"
              data-testid="dashboard-button"
            >
              Go to Dashboard
            </Button>
          ) : (
            <div className="space-x-3">
              <Button
                variant="outline"
                onClick={() => navigate('/student/auth')}
                className="border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                data-testid="student-login-button"
              >
                Student Login
              </Button>
              <Button
                onClick={() => navigate('/donor/auth')}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg"
                data-testid="donor-login-button"
              >
                Donor Login
              </Button>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-20 max-w-7xl mx-auto relative z-10">
        <div className="text-center space-y-8 slide-up">
          <div className="inline-block">
            <div className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Zap className="h-4 w-4" />
              <span>Blockchain-Verified Donations</span>
            </div>
          </div>
          
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-tight">
            Every Student Deserves
            <span className="block mt-2">
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                a Fair Chance
              </span>
            </span>
          </h2>
          
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Connect students in need with donors who care. Transparent, blockchain-verified donations
            from <span className="font-semibold text-indigo-600">anywhere in the world</span> with multi-currency support.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              size="lg"
              onClick={() => handleGetStarted('student')}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-10 py-7 text-lg rounded-2xl shadow-2xl hover:shadow-indigo-500/50 group"
              data-testid="student-get-started-button"
            >
              I'm a Student 
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              onClick={() => handleGetStarted('donor')}
              className="bg-white border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-10 py-7 text-lg rounded-2xl shadow-lg group"
              data-testid="donor-get-started-button"
            >
              I Want to Help 
              <Heart className="ml-2 h-5 w-5 group-hover:scale-110 transition-transform fill-current" />
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto pt-12">
            {[
              { label: "Active Requests", value: "150+", icon: TrendingUp },
              { label: "Students Helped", value: "500+", icon: Users },
              { label: "Countries", value: "8+", icon: Globe }
            ].map((stat, i) => (
              <div key={i} className="text-center scale-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <stat.icon className="h-8 w-8 mx-auto text-indigo-600 mb-2" />
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Statement Cards */}
      <section className="px-6 py-20 bg-white/70 backdrop-blur-sm relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "The Problem",
                description: "Millions of students drop out not because they're weak in studies, but because they can't afford small costs like exam fees, bus fare, or internet data.",
                color: "from-red-500 to-orange-500",
                bgColor: "bg-red-50"
              },
              {
                icon: TrendingUp,
                title: "The Gap",
                description: "Big scholarships exist, but they're slow, hard to apply for, and don't cover these tiny but crucial needs. Donors want to help but don't know where their money goes.",
                color: "from-yellow-500 to-orange-500",
                bgColor: "bg-yellow-50"
              },
              {
                icon: Shield,
                title: "Our Solution",
                description: "Direct donations with blockchain transparency. Students ask for what they need. Donors give directly. Everyone sees exactly how money is used.",
                color: "from-green-500 to-teal-500",
                bgColor: "bg-green-50"
              }
            ].map((item, index) => (
              <Card
                key={index}
                className="p-8 hover:shadow-2xl card-hover border-2 fade-in"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className={`inline-block p-4 ${item.bgColor} rounded-2xl mb-6`}>
                  <item.icon className={`h-8 w-8 bg-gradient-to-br ${item.color} bg-clip-text text-transparent`} style={{ WebkitTextStrokeWidth: '1px', WebkitTextStrokeColor: 'currentColor' }} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Why Choose EduChain?</h2>
          <p className="text-xl text-gray-600">Powered by blockchain technology and global currency support</p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Lock,
              title: "Blockchain Verified",
              description: "Every transaction is recorded on blockchain, ensuring complete transparency and trust."
            },
            {
              icon: Globe,
              title: "Multi-Currency Support",
              description: "Donate in your local currency. We support USD, EUR, GBP, INR, and more."
            },
            {
              icon: Zap,
              title: "Quick Donations",
              description: "One-click preset amounts or custom donations. Help students in seconds."
            },
            {
              icon: Heart,
              title: "Direct Impact",
              description: "Your donation goes directly to students. No middlemen, no delays, just immediate help."
            },
            {
              icon: Shield,
              title: "Secure & Safe",
              description: "Bank-grade security with encrypted transactions and verified user accounts."
            },
            {
              icon: CheckCircle,
              title: "Track Progress",
              description: "Real-time updates on how your donations help students achieve their goals."
            }
          ].map((feature, index) => (
            <Card
              key={index}
              className="p-6 bg-gradient-to-br from-white to-indigo-50 hover:shadow-xl card-hover border border-indigo-100 scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="inline-block p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl mb-4">
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-24 relative z-10">
        <div className="max-w-5xl mx-auto">
          <Card className="p-12 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 border-0 shadow-2xl overflow-hidden relative">
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            <div className="relative z-10 text-center space-y-6">
              <h2 className="text-4xl sm:text-5xl font-bold text-white">
                Ready to Make a Difference?
              </h2>
              <p className="text-xl text-white/90 max-w-2xl mx-auto">
                Join EduChain today and be part of the solution to education inequality.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
                <Button
                  size="lg"
                  onClick={() => handleGetStarted('student')}
                  className="bg-white text-indigo-600 hover:bg-gray-100 px-10 py-6 text-lg rounded-2xl shadow-lg"
                  data-testid="cta-student-button"
                >
                  Request Help
                </Button>
                <Button
                  size="lg"
                  onClick={() => handleGetStarted('donor')}
                  className="bg-transparent border-2 border-white text-white hover:bg-white/10 px-10 py-6 text-lg rounded-2xl"
                  data-testid="cta-donor-button"
                >
                  Start Donating
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 bg-gray-900 text-gray-400 text-center relative z-10">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield className="h-5 w-5 text-indigo-400" />
          <p className="text-white font-semibold">EduChain</p>
        </div>
        <p>&copy; 2024 EduChain. Empowering education through blockchain transparency.</p>
      </footer>

      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
