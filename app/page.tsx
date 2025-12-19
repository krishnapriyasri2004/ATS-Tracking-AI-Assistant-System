import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ApplyNavigation } from "@/components/apply-navigation"
import { FileText, Zap, BarChart3, Workflow } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <ApplyNavigation />

      <main>
        {/* Hero Section */}
        <section className="py-20 px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl sm:text-6xl font-bold mb-6 text-balance">AI-Powered Application Tracking System</h1>
            <p className="text-xl text-muted-foreground mb-8 text-balance">
              Streamline your hiring process with intelligent candidate matching and workflow automation
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/apply">Apply for a Position</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/dashboard">View Dashboard</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <FileText className="w-10 h-10 mb-2 text-primary" />
                  <CardTitle>Easy Application</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Simple, user-friendly form with resume upload and instant submission
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Zap className="w-10 h-10 mb-2 text-primary" />
                  <CardTitle>AI Matching</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Intelligent resume parsing and candidate scoring based on job requirements
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <BarChart3 className="w-10 h-10 mb-2 text-primary" />
                  <CardTitle>Smart Rankings</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>View candidates ranked by match score with detailed insights</CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Workflow className="w-10 h-10 mb-2 text-primary" />
                  <CardTitle>Workflow Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>Track candidates through stages from application to offer</CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
