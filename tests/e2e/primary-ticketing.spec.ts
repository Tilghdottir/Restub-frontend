import { expect, test, type Page, type Route } from "@playwright/test"

const eventId = "10000000-0000-4000-8000-000000000001"
const ticketTypeId = "20000000-0000-4000-8000-000000000001"
const userId = "30000000-0000-4000-8000-000000000001"
const ticketId = "40000000-0000-4000-8000-000000000001"
const eventStartsAt = "2027-06-15T18:00:00.000Z"
const eventEndsAt = "2027-06-15T22:00:00.000Z"
const createdAt = "2026-11-06T12:00:00.000Z"

const organizerProfileId = "50000000-0000-4000-8000-000000000001"

const profile = {
  sub: userId,
  email: "organizer@example.com",
  firstName: "Alex",
  lastName: "Organizer",
  userType: "organizer",
  activeOrganizerProfileId: organizerProfileId,
  organizerMemberships: [
    {
      organizerProfileId,
      displayName: "Northstar Events",
      status: "approved",
      role: "owner",
    },
  ],
  permissions: [],
}

function encodeMockJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "none", typ: "JWT" }),
  ).toString("base64url")
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url")
  return `${header}.${body}.sig`
}

async function setAuthCookie(
  page: Page,
  user: Record<string, unknown>,
): Promise<void> {
  await page.context().addCookies([
    {
      name: "restub_access_token",
      value: encodeMockJwt(user),
      url: process.env.PLAYWRIGHT_APP_URL ?? "http://localhost:3011",
    },
  ])
}

const ticketType = {
  id: ticketTypeId,
  eventId,
  name: "General admission",
  description: "Standing entry.",
  price: 25000,
  currency: "NGN",
  totalQuantity: 100,
  soldQuantity: 12,
  reservedQuantity: 2,
  availableQuantity: 86,
  saleStartsAt: null,
  saleEndsAt: null,
  maxPerOrder: 6,
  active: true,
  createdAt,
  updatedAt: createdAt,
}

const organizerEvent = {
  id: eventId,
  organizerProfileId: "50000000-0000-4000-8000-000000000001",
  title: "Lagos Music Week",
  description: "Live performances and local artists.",
  venue: "Freedom Park",
  address: "Lagos Island",
  startsAt: eventStartsAt,
  endsAt: eventEndsAt,
  currency: "NGN",
  status: "draft",
  publishedAt: null,
  cancelledAt: null,
  cancellationReason: null,
  createdAt,
  updatedAt: createdAt,
  ticketTypes: [ticketType],
}

async function fulfillApi(
  route: Route,
  data: unknown,
  status = 200,
  message = "Request failed",
): Promise<void> {
  await route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(
      status >= 400
        ? {
            success: false,
            message,
            data: null,
            error: { code: "REQUEST_FAILED", message },
          }
        : { success: true, data },
    ),
  })
}

async function mockApi(
  page: Page,
  handleRequest: (
    route: Route,
    pathname: string,
    method: string,
  ) => Promise<void>,
): Promise<void> {
  await page.route("**/api/**", async (route) => {
    const url = new URL(route.request().url())
    const pathname = url.pathname.replace(/^.*\/api(?=\/)/, "")
    await handleRequest(route, pathname, route.request().method())
  })
}

test("public event checkout selects a primary ticket type, not a resale listing", async ({
  page,
}) => {
  let checkoutPayload: Record<string, unknown> | undefined
  let idempotencyKey: string | undefined
  let deviceId: string | undefined

  await mockApi(page, async (route, pathname, method) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, profile)
      return
    }
    if (pathname === "/organizer-events" && method === "GET") {
      await fulfillApi(route, [organizerEvent])
      return
    }
    if (pathname === `/organizer-events/${eventId}` && method === "GET") {
      await fulfillApi(route, {
        ...organizerEvent,
        status: "published",
        organizerProfile: {
          displayName: "Northstar Events",
          primaryFeeBps: 500,
          primaryFeeBearer: "buyer",
        },
        ticketTypes: [
          {
            id: ticketTypeId,
            name: "General admission",
            description: "Standing entry.",
            price: 25000,
            currency: "NGN",
            totalQuantity: 100,
            soldQuantity: 12,
            reservedQuantity: 2,
            availableQuantity: 86,
            maxPerOrder: 6,
            saleStartsAt: null,
            saleEndsAt: null,
          },
        ],
      })

      return
    }
    if (pathname === "/orders/checkout" && method === "POST") {
      checkoutPayload = (route
        .request()
        .postDataJSON() as Record<string, unknown>)
      idempotencyKey = route.request().headers()["idempotency-key"]
      deviceId = route.request().headers()["x-device-id"]
      await fulfillApi(route, {
        order: {
          id: "primary-order",
          buyerId: userId,
          buyerEmail: profile.email,
          sellerId: userId,
          listingId: null,
          sourceType: "event_ticket",
          eventTicketTypeId: ticketTypeId,
          quantity: 2,
          manualDelivery: false,
          manualDeliverySubmittedAt: null,
          manualDeliveryAcceptedAt: null,
          totalAmount: 50000,
          status: "pending",
          createdAt,
          updatedAt: createdAt,
        },
        checkoutUrl: null,
      })

      return
    }
    if (pathname === "/orders/primary-order" && method === "GET") {
      await fulfillApi(route, {
        id: "primary-order",
        buyerId: userId,
        sellerId: userId,
        listingId: null,
        eventTicketTypeId: ticketTypeId,
        sourceType: "event_ticket",
        eventTitle: organizerEvent.title,
        quantity: 2,
        totalAmount: 50000,
        status: "paid",
        manualDelivery: false,
        manualDeliverySubmittedAt: null,
        manualDeliveryAcceptedAt: null,
        createdAt,
      })
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto("/events")
  await expect(
    page.getByRole("heading", { name: "Discover events" }),
  ).toBeVisible()
  await page.getByRole("link", { name: /Lagos Music Week/ }).click()
  await expect(
    page.getByRole("heading", { name: "General-admission tickets" }),
  ).toBeVisible()
  await page.getByLabel("Quantity").fill("2")
  await expect(page.getByText("Service fee (5%)")).toBeVisible()
  await expect(page.getByText("₦52,500")).toBeVisible()
  await page.getByRole("link", { name: "Continue to checkout" }).click()

  await expect(
    page.getByRole("heading", { name: "Review your order" }),
  ).toBeVisible()
  await expect(page.getByText("Service fee (5%)")).toBeVisible()
  await expect(page.getByText("₦52,500")).toBeVisible()
  await page
    .getByRole("button", { name: "Continue to contact details" })
    .click()
  await page.getByLabel("First name").fill("Sam")
  await page.getByLabel("Last name").fill("Buyer")
  await page.getByLabel("Email address").fill("buyer@example.com")
  await page.getByLabel("Phone number").fill("08012345678")
  await page
    .getByRole("button", { name: "Continue to secure checkout" })
    .click()

  await expect(
    page.getByRole("heading", { name: "Your payment has been confirmed." }),
  ).toBeVisible()
  expect(checkoutPayload).toMatchObject({
    eventTicketTypeId: ticketTypeId,
    quantity: 2,
    email: "buyer@example.com",
    firstName: "Sam",
    lastName: "Buyer",
    phone: "+2348012345678",
    currency: "NGN",
  })
  expect(checkoutPayload).not.toHaveProperty("listingId")
  expect(idempotencyKey).toBeTruthy()
  expect(deviceId).toBeTruthy()
})

test("payment-return query parameters never override backend order status", async ({
  page,
}) => {
  await mockApi(page, async (route, pathname) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, profile)
      return
    }
    if (pathname === "/orders/return-order") {
      await fulfillApi(route, {
        id: "return-order",
        buyerId: userId,
        sellerId: userId,
        listingId: null,
        sourceType: "event_ticket",
        eventTicketTypeId: ticketTypeId,
        quantity: 1,
        totalAmount: 25000,
        status: "cancelled",
        manualDelivery: false,
        manualDeliverySubmittedAt: null,
        manualDeliveryAcceptedAt: null,
        createdAt,
      })
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto("/checkout/success?orderId=return-order&status=success")
  await expect(
    page.getByRole("heading", { name: "This order was not completed." }),
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "Your payment has been confirmed." }),
  ).toHaveCount(0)
})

test("buyer ticket details show the signed event QR and accessible token", async ({
  page,
}) => {
  const checkInToken =
    "signed-event-ticket-token-for-screen-reader-and-qr-1234567890"

  await setAuthCookie(page, profile)
  await mockApi(page, async (route, pathname) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, profile)
      return
    }
    if (pathname === `/tickets/${ticketId}`) {
      await fulfillApi(route, {
        id: ticketId,
        orderId: "primary-order",
        buyerId: userId,
        sellerId: userId,
        listingId: null,
        eventTicketTypeId: ticketTypeId,
        code: "RT-PRIMARY-001",
        checkInToken,
        eventTitle: "Lagos Music Week",
        eventStartsAt,
        eventEndsAt,
        ticketTypeName: "General admission",
        venue: "Freedom Park",
        status: "issued",
        expiresAt: null,
        createdAt,
        updatedAt: createdAt,
      })
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto(`/account/tickets/${ticketId}`)
  await expect(
    page.getByRole("heading", { name: "Lagos Music Week" }),
  ).toBeVisible()
  await expect(
    page.getByRole("img", { name: "Check-in QR code for Lagos Music Week" }),
  ).toBeVisible()
  await page.getByText("Show accessible text token").click()
  await expect(page.getByLabel("Signed event check-in token")).toHaveValue(
    checkInToken,
  )
})

test("organizer can update event details, add inventory, publish, and invite staff", async ({
  page,
}) => {
  let eventUpdate: Record<string, unknown> | undefined
  let ticketTypePayload: Record<string, unknown> | undefined
  let staffInvitePayload: Record<string, unknown> | undefined
  const publishedEvent = { ...organizerEvent, status: "published" }

  await setAuthCookie(page, profile)
  await mockApi(page, async (route, pathname, method) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, profile)
      return
    }
    if (pathname === "/organizer-events/mine" && method === "GET") {
      await fulfillApi(route, [organizerEvent])
      return
    }
    if (pathname === `/organizer-events/${eventId}/sales`) {
      await fulfillApi(route, {
        eventId,
        currency: "NGN",
        amountsAreWholeNaira: true,
        paidOrderCount: 12,
        ticketsSold: 12,
        grossSales: 300000,
        ticketTypes: [
          {
            id: ticketTypeId,
            name: "General admission",
            price: 25000,
            totalQuantity: 100,
            soldQuantity: 12,
            reservedQuantity: 2,
            availableQuantity: 86,
            active: true,
          },
        ],
      })
      return
    }
    if (pathname === `/organizer-events/${eventId}/staff` && method === "GET") {
      await fulfillApi(route, [])
      return
    }
    if (pathname === `/organizer-events/${eventId}` && method === "PATCH") {
      eventUpdate = (route.request().postDataJSON() as Record<string, unknown>)
      await fulfillApi(route, { ...organizerEvent, ...eventUpdate })
      return
    }
    if (
      pathname === `/organizer-events/${eventId}/ticket-types` &&
      method === "POST"
    ) {
      ticketTypePayload = (route
        .request()
        .postDataJSON() as Record<string, unknown>)
      await fulfillApi(route, {
        ...ticketType,
        id: "20000000-0000-4000-8000-000000000002",
        name: "Early entry",
        price: 15000,
        totalQuantity: 40,
        soldQuantity: 0,
        reservedQuantity: 0,
        availableQuantity: 40,
        maxPerOrder: 4,
        createdAt,
        updatedAt: createdAt,
        ...ticketTypePayload,
      })
      return
    }
    if (
      pathname === `/organizer-events/${eventId}/publish` &&
      method === "POST"
    ) {
      await fulfillApi(route, publishedEvent)
      return
    }
    if (
      pathname === `/organizer-events/${eventId}/staff/invitations` &&
      method === "GET"
    ) {
      await fulfillApi(route, [])
      return
    }
    if (
      pathname === `/organizer-events/${eventId}/staff/invitations` &&
      method === "POST"
    ) {
      staffInvitePayload = (route
        .request()
        .postDataJSON() as Record<string, unknown>)
      await fulfillApi(route, {
        id: "70000000-0000-4000-8000-000000000001",
        eventId,
        email: staffInvitePayload.email,
        invitedBy: userId,
        createdAt,
        expiresAt: eventEndsAt,
      })
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto(`/organizer/events/${eventId}`)
  await expect(
    page.getByRole("heading", { name: "Lagos Music Week" }),
  ).toBeVisible()
  await page.getByLabel("Event name").fill("Lagos Music Week 2027")
  await page.getByRole("button", { name: "Save event details" }).click()
  await expect(page.getByRole("status")).toContainText("Event details saved.")
  expect(eventUpdate?.title).toBe("Lagos Music Week 2027")
  expect(eventUpdate?.startsAt).toMatch(/^\d{4}-\d\d-\d\dT/)

  await page.getByRole("tab", { name: "Tickets" }).click()
  const ticketForm = page.locator("form").filter({
    has: page.getByRole("heading", {
      name: "Add general-admission ticket type",
    }),
  })
  await ticketForm.getByLabel("Name").fill("Early entry")
  await ticketForm.getByLabel("Price (NGN)").fill("15000")
  await ticketForm.getByLabel("Total quantity").fill("40")
  await ticketForm.getByLabel("Max per order").fill("4")
  await ticketForm.getByRole("button", { name: "Add ticket type" }).click()
  await expect(page.getByRole("status")).toContainText(
    "General-admission ticket type created.",
  )
  expect(ticketTypePayload).toMatchObject({
    name: "Early entry",
    price: 15000,
    totalQuantity: 40,
    maxPerOrder: 4,
  })

  await page.getByRole("button", { name: "Publish event" }).click()
  expect(page.url()).toContain(`/organizer/events/${eventId}`)
  await page.getByRole("tab", { name: "Check-in staff" }).click()
  await page.getByLabel("Staff email").fill("staff@example.com")
  await page.getByRole("button", { name: "Send invitation" }).click()
  await expect(page.getByRole("status")).toContainText(
    "Invitation sent. Staff access starts after the invite is accepted.",
  )
  expect(staffInvitePayload).toEqual({
    email: "staff@example.com",
  })
})

test("check-in camera starts when the browser lacks native QR detection", async ({
  page,
}) => {
  await setAuthCookie(page, profile)
  await page.addInitScript(() => {
    Object.defineProperty(window, "BarcodeDetector", {
      configurable: true,
      value: undefined,
    })
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: async () => new MediaStream() },
    })
    Object.defineProperty(HTMLMediaElement.prototype, "play", {
      configurable: true,
      value: () => Promise.resolve(),
    })
  })
  await mockApi(page, async (route, pathname) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, profile)
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto(`/organizer/events/${eventId}/check-in`)
  await page.getByRole("button", { name: "Start camera scan" }).click()

  await expect(page.getByRole("button", { name: "Scanning…" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Stop camera" })).toBeVisible()
  const previewBounds = await page
    .getByLabel("Camera view for scanning an event ticket")
    .boundingBox()
  expect(previewBounds?.width).toBeGreaterThan(0)
  expect(previewBounds?.height).toBeCloseTo(previewBounds?.width ?? 0, 0)
  await page.getByRole("button", { name: "Stop camera" }).click()
  await expect(
    page.getByRole("button", { name: "Start camera scan" }),
  ).toBeVisible()
})

test("check-in reports invalid and already-used ticket results without echoing tokens", async ({
  page,
}) => {
  let attempt = 0
  const token = "non-secret-test-token-123456789012345678901234"
  const submittedTokens: string[] = []

  await setAuthCookie(page, profile)
  await mockApi(page, async (route, pathname, method) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, profile)
      return
    }
    if (
      pathname === `/organizer-events/${eventId}/check-in` &&
      method === "POST"
    ) {
      const payload = route.request().postDataJSON() as { token: string }
      submittedTokens.push(payload.token)
      attempt += 1
      if (attempt === 1) {
        await fulfillApi(route, null, 400, "Invalid ticket check-in token")
        return
      }
      await fulfillApi(
        route,
        null,
        409,
        "Ticket has already been checked in or is no longer valid",
      )
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto(`/organizer/events/${eventId}/check-in`)
  const tokenField = page.getByLabel("Signed ticket token")
  await tokenField.fill(token)
  await page.getByRole("button", { name: "Validate and check in" }).click()
  await expect(page.locator('p[role="alert"]')).toContainText(
    "This is not a valid event ticket token.",
  )
  await expect(tokenField).toHaveValue("")
  await expect(page.locator("body")).not.toContainText(token)

  await tokenField.fill(token)
  await page.getByRole("button", { name: "Validate and check in" }).click()
  await expect(page.locator('p[role="alert"]')).toContainText(
    "This ticket has already been used or is no longer valid.",
  )
  expect(submittedTokens).toEqual([token, token])
})

test("approved organizer can view payouts schedule and refresh Bachs Connect status", async ({
  page,
}) => {
  let connectReady = false

  await setAuthCookie(page, profile)
  await mockApi(page, async (route, pathname, method) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, profile)
      return
    }
    if (pathname === "/organizers/me" && method === "GET") {
      await fulfillApi(route, {
        id: organizerProfileId,
        userId,
        displayName: "Northstar Events",
        status: "approved",
        reviewedBy: "admin-1",
        reviewedAt: createdAt,
        reviewNote: null,
        primaryFeeBps: 500,
        primaryFeeBearer: "buyer",
        createdAt,
        updatedAt: createdAt,
      })
      return
    }
    if (pathname === "/organizers/payouts/summary" && method === "GET") {
      await fulfillApi(route, {
        organizerProfileId,
        displayName: "Northstar Events",
        connectAccount: {
          accountId: "acct_org_1",
          transfersStatus: connectReady ? "active" : "pending",
          payoutsStatus: connectReady ? "active" : "pending",
          readyForPublish: connectReady,
        },
        feeConfig: {
          primaryFeeBps: 500,
          primaryFeeBearer: "buyer",
          settlementDelayHours: 48,
        },
        totals: {
          currency: "NGN",
          amountsAreMinorUnits: true,
          grossTicketSalesMinor: "10000000",
          platformFeesMinor: "500000",
          netOrganizerRevenueMinor: "9500000",
          heldAmountMinor: "9500000",
          pendingReleaseAmountMinor: "0",
          settledAmountMinor: "0",
          refundedAmountMinor: "0",
        },
        events: [
          {
            eventId,
            title: "Lagos Music Week",
            status: "published",
            endsAt: eventEndsAt,
            scheduledPayoutAt: "2027-06-17T22:00:00.000Z",
            grossMinor: "10000000",
            platformFeeMinor: "500000",
            netMinor: "9500000",
            heldCount: 4,
            pendingReleaseCount: 0,
            settledCount: 0,
            refundedCount: 0,
          },
        ],
      })
      return
    }
    if (pathname === "/organizers/payouts/refresh" && method === "POST") {
      connectReady = true
      await fulfillApi(route, {
        accountId: "acct_org_1",
        transfersStatus: "active",
        payoutsStatus: "active",
        readyForPublish: true,
      })
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto("/organizer/payouts")
  await expect(
    page.getByRole("heading", { name: "Payouts & settlement" }),
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "Pending verification (pending)" }),
  ).toBeVisible()
  await expect(page.getByText("5% buyer-paid service fee")).toBeVisible()
  await expect(page.getByText("Lagos Music Week")).toBeVisible()
  await expect(
    page.getByText("4 held · 0 pending · 0 settled · 0 refunded"),
  ).toBeVisible()

  await page.getByRole("button", { name: "Refresh status" }).click()
  await expect(
    page.getByRole("heading", { name: "Active", exact: true }),
  ).toBeVisible()
})

test("buyer can request a partial refund for selected eligible admits", async ({
  page,
}) => {
  const orderId = "60000000-0000-4000-8000-000000000001"
  const firstAdmissionId = "70000000-0000-4000-8000-000000000001"
  let refundRequest:
    | { admissionIds: string[]; idempotencyKey?: string }
    | undefined

  await setAuthCookie(page, {
    ...profile,
    userType: "customer",
  })
  await mockApi(page, async (route, pathname, method) => {
    if (pathname === "/auth/me") {
      await fulfillApi(route, { ...profile, userType: "customer" })
      return
    }
    if (pathname === `/orders/${orderId}` && method === "GET") {
      await fulfillApi(route, {
        id: orderId,
        buyerId: userId,
        buyerEmail: profile.email,
        sellerId: "80000000-0000-4000-8000-000000000001",
        listingId: null,
        sourceType: "event_ticket",
        eventTicketTypeId: ticketTypeId,
        quantity: 2,
        totalAmount: 50000,
        status: "paid",
        manualDelivery: false,
        createdAt,
        updatedAt: createdAt,
        ticketDeliveries: [],
      })
      return
    }
    if (
      pathname === `/payments/escrow/${orderId}/status` &&
      method === "GET"
    ) {
      await fulfillApi(route, {
        orderId,
        escrowStatus: "hold",
        releaseStatus: null,
        refundStatus: null,
      })
      return
    }
    if (pathname === `/refunds/${orderId}/admissions` && method === "GET") {
      await fulfillApi(route, {
        orderId,
        admissions: [
          {
            admissionId: firstAdmissionId,
            sequence: 1,
            paidPriceMinor: "2500000",
          },
          {
            admissionId: "70000000-0000-4000-8000-000000000002",
            sequence: 2,
            paidPriceMinor: "2500000",
          },
        ],
      })
      return
    }
    if (pathname === `/refunds/${orderId}/admissions` && method === "POST") {
      refundRequest = {
        admissionIds: (
          route.request().postDataJSON() as { admissionIds: string[] }
        ).admissionIds,
        idempotencyKey: route.request().headers()["idempotency-key"],
      }
      await fulfillApi(route, {
        orderId,
        operationId: "90000000-0000-4000-8000-000000000001",
        admissionIds: [firstAdmissionId],
        amountMinor: "2500000",
        status: "refund_pending",
      })
      return
    }
    await fulfillApi(route, [])
  })

  await page.goto(`/account/purchases/${orderId}`)
  await expect(
    page.getByRole("heading", { name: "Refund individual admits" }),
  ).toBeVisible()
  await page.getByRole("checkbox").nth(0).check()
  await page.getByRole("button", { name: "Refund 1 admit" }).click()
  await page.getByRole("button", { name: "Confirm refund" }).click()

  await expect(page.getByText(/Refund submitted:/)).toBeVisible()
  expect(refundRequest?.admissionIds).toEqual([firstAdmissionId])
  expect(refundRequest?.idempotencyKey).toBeTruthy()
})
