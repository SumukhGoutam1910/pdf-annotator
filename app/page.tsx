import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Highlighter, Users, Shield, Zap, Lock, Cloud, CheckCircle, Play } from "lucide-react"
import LandingNavbar from "@/components/landing-navbar"
import LandingFooter from "@/components/landing-footer"
import PDFAnimation from "@/components/pdf-animation"
import VideoModal from "@/components/video-modal"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div className="text-center lg:text-left">
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Annotate PDFs Like a
                <span className="text-blue-600 block">Professional</span>
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                Upload, highlight, and annotate your PDF documents with ease. Keep your annotations synced across sessions
                with secure user accounts and never lose your work again.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
                  <Link href="/auth/register">Start Free Trial</Link>
                </Button>
                <VideoModal>
                  <Button variant="outline" size="lg" className="text-lg px-8 py-3 group">
                    <Play className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                    Watch Demo
                  </Button>
                </VideoModal>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <PDFAnimation />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to annotate PDFs
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features designed for students, researchers, and professionals
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="border-2 border-gray-100 hover:border-blue-200 transition-colors duration-200">
              <CardHeader className="text-center">
                <FileText className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <CardTitle className="text-xl">PDF Upload</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Upload and store your PDF files securely with unique identification and instant access
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-100 hover:border-green-200 transition-colors duration-200">
              <CardHeader className="text-center">
                <Highlighter className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <CardTitle className="text-xl">Smart Highlighting</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Select and highlight text across any page with persistent annotations that save automatically
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-100 hover:border-purple-200 transition-colors duration-200">
              <CardHeader className="text-center">
                <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <CardTitle className="text-xl">Personal Library</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  Organize your uploaded PDFs and access them anytime from your personalized dashboard
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-100 hover:border-red-200 transition-colors duration-200">
              <CardHeader className="text-center">
                <Shield className="h-12 w-12 text-red-600 mx-auto mb-4" />
                <CardTitle className="text-xl">Enterprise Security</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center">
                  JWT-based authentication ensures your documents and annotations are completely private
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Why choose PDF Annotator?
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <Zap className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Lightning Fast</h3>
                    <p className="text-gray-600">
                      Instant PDF loading and real-time annotation saving. No more waiting around.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Lock className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure & Private</h3>
                    <p className="text-gray-600">
                      Your documents are encrypted and stored securely. Only you have access to your files.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Cloud className="h-6 w-6 text-purple-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Cloud Synced</h3>
                    <p className="text-gray-600">
                      Access your annotated PDFs from anywhere. Your work is always backed up and synced.
                      Currently only stores meta data to save space using your local file directory. 
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-6">Ready to get started?</h3>
              <p className="text-blue-100 mb-6">
                Join thousands of users who trust PDF Annotator for their document management needs.
              </p>
              <Button asChild className="bg-white text-blue-600 hover:bg-gray-100">
                <Link href="/auth/register">Create Free Account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-gray-600">
              Choose the plan that works best for you
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="border-2 border-green-300 bg-green-50">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Free</CardTitle>
                <div className="text-4xl font-bold text-green-600">$0</div>
                <CardDescription className="text-green-700 font-medium">Entirely Free in Beta Mode</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Unlimited PDFs</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Full highlighting features</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Personal library</span>
                </div>
                <Button asChild className="w-full bg-green-600 hover:bg-green-700 text-white">
                  <Link href="/auth/register">Get Started</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-300 bg-gray-50 opacity-75">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Coming Soon
                </span>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-600">Pro</CardTitle>
                <div className="text-4xl font-bold text-gray-500">$9</div>
                <CardDescription className="text-gray-500">For power users</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-500">Unlimited PDFs</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-500">Advanced annotations</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-500">Priority support</span>
                </div>
                <Button className="w-full bg-gray-400 cursor-not-allowed" disabled>
                  Coming Soon
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-300 bg-gray-50 opacity-75">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Coming Soon
                </span>
              </div>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-600">Enterprise</CardTitle>
                <div className="text-4xl font-bold text-gray-500">Custom</div>
                <CardDescription className="text-gray-500">For teams and organizations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-500">Everything in Pro</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-500">Team collaboration</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-500">Custom integrations</span>
                </div>
                <Button className="w-full bg-gray-400 cursor-not-allowed" disabled>
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  )
}
