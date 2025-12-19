import Link from "next/link"
import { Button } from "@/components/ui/button"
import { FileText, LayoutDashboard } from "lucide-react"

export function ApplyNavigation() {
  return (
    <nav className="border-b bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <FileText className="w-6 h-6" />
            <span className="text-xl font-bold">ATS Pro</span>
          </Link>

          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/apply">Apply Now</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard">
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Recruiter Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
