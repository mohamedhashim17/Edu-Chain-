import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { ArrowRight, Shield, TrendingUp, Heart, Lock, Users } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="px-6 py-6 max-w-7xl mx-auto">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">EduChain</h1>
          </div>
          {user ? (
            <Button
              onClick={() => navigate(user.role === 'student' ? '/student/dashboard' : '/donor/dashboard')}
              data-testid="dashboard-button"
            >
              Go to Dashboard
            </Button>
          ) : (
            <div className="space-x-3">
              <Button variant="outline" onClick={() => navigate('/student/auth')} data-testid="student-login-button">
                Student Login
              </Button>
              <Button onClick={() => navigate('/donor/auth')} data-testid="donor-login-button">
                Donor Login
              </Button>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center space-y-6 slide-up">
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight">
            Every Student Deserves
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600">
              a Fair Chance
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Connecting students in need with donors who care. Transparent, blockchain-verified donations
            that make a real difference in education.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              size="lg"
              onClick={() => handleGetStarted('student')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-full"
              data-testid="student-get-started-button"
            >
              I'm a Student <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => handleGetStarted('donor')}
              className="border-2 border-green-600 text-green-600 hover:bg-green-50 px-8 py-6 text-lg rounded-full"
              data-testid="donor-get-started-button"
            >
              I Want to Help <Heart className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="px-6 py-16 bg-white/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4 fade-in">
              <div className="inline-block p-4 bg-red-100 rounded-2xl">
                <Users className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900">The Problem</h3>
              <p className="text-gray-600">
                Millions of students drop out not because they're weak in studies, but because they can't afford
                small costs like exam fees, bus fare, or internet data.
              </p>
            </div>
            <div className="text-center space-y-4 fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="inline-block p-4 bg-yellow-100 rounded-2xl">
                <TrendingUp className="h-8 w-8 text-yellow-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900">The Gap</h3>
              <p className="text-gray-600">
                Big scholarships exist, but they're slow, hard to apply for, and don't cover these tiny
                but crucial needs. Donors want to help but don't know where their money goes.
              </p>
            </div>
            <div className="text-center space-y-4 fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="inline-block p-4 bg-green-100 rounded-2xl">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900">Our Solution</h3>
              <p className="text-gray-600">
                Direct donations with blockchain transparency. Students ask for what they need.
                Donors give directly. Everyone sees exactly how money is used.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">Why EduChain?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: <Lock className="h-6 w-6" />,
              title: "Blockchain Verified",
              description: "Every transaction is recorded on blockchain, ensuring complete transparency and trust."
            },
            {
              icon: <Heart className="h-6 w-6" />,
              title: "Direct Impact",
              description: "Your donation goes directly to students. No middlemen, no delays, just immediate help."
            },
            {
              icon: <Shield className="h-6 w-6" />,
              title: "Secure & Safe",
              description: "Bank-grade security with encrypted transactions and verified user accounts."
            },
            {
              icon: <Users className="h-6 w-6" />,
              title: "Community Driven",
              description: "Join thousands of donors and students creating positive change in education."
            },
            {
              icon: <TrendingUp className="h-6 w-6" />,
              title: "Small Amounts, Big Impact",
              description: "Even $5 can make the difference between a student continuing or dropping out."
            },
            {
              icon: <ArrowRight className="h-6 w-6" />,
              title: "Easy to Use",
              description: "Simple process to request help or donate. No complicated forms or long waits."
            }
          ].map((feature, index) => (
            <div
              key={index}
              className="p-6 bg-white rounded-2xl shadow-md hover:shadow-xl card-hover border border-gray-100"
            >
              <div className="inline-block p-3 bg-blue-100 rounded-xl mb-4 text-blue-600">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-gradient-to-r from-blue-600 to-green-600">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-blue-100">
            Join EduChain today and be part of the solution to education inequality.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              size="lg"
              onClick={() => handleGetStarted('student')}
              className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-6 text-lg rounded-full"
              data-testid="cta-student-button"
            >
              Request Help
            </Button>
            <Button
              size="lg"
              onClick={() => handleGetStarted('donor')}
              className="bg-transparent border-2 border-white text-white hover:bg-white/10 px-8 py-6 text-lg rounded-full"
              data-testid="cta-donor-button"
            >
              Start Donating
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 bg-gray-900 text-gray-400 text-center">
        <p>&copy; 2024 EduChain. Empowering education through blockchain transparency.</p>
      </footer>
    </div>
  );
}
