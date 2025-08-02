'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { useEffect, useRef } from 'react'
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { submitFeedback } from '@/app/actions'
import { Loader2 } from 'lucide-react'

const initialState = {
  success: '',
  error: '',
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" className="w-full" disabled={pending}>
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Submit Feedback
        </Button>
    )
}

export function FeedbackForm() {
  const [state, formAction] = useFormState(submitFeedback, initialState)
  const { toast } = useToast()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Success!",
        description: state.success,
      })
      formRef.current?.reset()
    }
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Oops!",
        description: state.error,
      })
    }
  }, [state, toast])

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
        <div className="space-y-2">
            <Label htmlFor="message">Your feedback</Label>
            <Textarea
                id="message"
                name="message"
                placeholder="Tell us what you think..."
                rows={6}
                required
                className="text-base"
            />
        </div>
        <SubmitButton />
    </form>
  )
}
