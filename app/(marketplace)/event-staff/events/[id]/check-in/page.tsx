import EventCheckInScanner from "@/app/organizer/(workspace)/events/[id]/check-in/EventCheckInScanner"
import { requireAuthenticatedUser } from "@/lib/auth/server"

export default async function EventStaffCheckInPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireAuthenticatedUser("/login")
  const { id } = await params
  return <EventCheckInScanner eventId={id} staffMode />
}
