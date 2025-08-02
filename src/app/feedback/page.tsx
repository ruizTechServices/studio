import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FeedbackForm } from "./_components/feedback-form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function FeedbackPage() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="absolute left-4 top-4">
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4"/>
            Back to Chat
          </Link>
        </Button>
      </div>
      <Card className="w-full max-w-xl shadow-2xl shadow-primary/10">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">We ❤️ Feedback</CardTitle>
          <CardDescription>
            Help us improve LLM Central. Let us know what rocks, what sucks, or
            any ideas you have. Your input is super valuable!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FeedbackForm />
        </CardContent>
      </Card>
    </div>
  )
}
