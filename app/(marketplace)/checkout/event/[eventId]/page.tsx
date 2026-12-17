import EventCheckout from "./EventCheckout"

export default async function EventCheckoutPage({
  params,
}: {
  params: Promise<{ eventId: string }>
}) {
  const { eventId } = await params
  return <EventCheckout eventId={eventId} />
}
