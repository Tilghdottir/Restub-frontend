import OrganizerEventManager from "./OrganizerEventManager"

export default async function OrganizerEventPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <OrganizerEventManager eventId={id} />
}
