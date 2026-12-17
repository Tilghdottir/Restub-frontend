import EventCheckInScanner from "./EventCheckInScanner"

export default async function EventCheckInPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <EventCheckInScanner eventId={id} />
}
