# SpinLive — Web Bugs

Created by Daniel Oyebode · Reviewed by Abiola Rasaq · Start: 9 Nov 2026 · Chrome

Envs: spinlive-web.vercel.app (User), spinlive-dj.vercel.app (DJ)

**Total: 55** — Critical: 3, High: 16, Medium: 18, Low: 16, Trivial: 2

| ID | Severity | Module | Env | Title |
|---|---|---|---|---|
| BUG-001 | Medium | Onboarding - Sign Up | Web - User | Sign Up accepts weak passwords - only an 8-character minimum is enforced |
| BUG-002 | Low | Onboarding - Sign Up | Web - User | Sign Up form is cleared after opening Terms & Conditions |
| BUG-003 | Low | Onboarding - Log In | Web - User | Password minimum length differs between Sign Up (8) and Log In (6) |
| BUG-004 | High | Onboarding - Forgot Password | Web - User | "Forgot Password?" does nothing - no password recovery available |
| BUG-005 | Medium | Onboarding - Sign Up | Web - User | No 18+ age confirmation at Sign Up although Terms section 1 requires account holders to be 18+ |
| BUG-006 | Medium | Onboarding - Sign Up / Log In | Web - User | Google and Apple sign up / log in not available; disabled buttons give no visible "Coming soon" cue |
| BUG-007 | Trivial | Onboarding - Log In | Web - User | Show/hide password control uses emoji (eye / monkey) instead of design-system icons |
| BUG-008 | Medium | Onboarding - Log In | Web - DJ | "Continue with Google" and "Continue with Apple" are unresponsive on DJ Log In |
| BUG-009 | High | Onboarding - Forgot Password | Web - DJ | "Forgot Password" does not work on DJ console |
| BUG-010 | High | Notifications | Web - DJ | New DJ account shows dummy notifications (booking, payout, tips, requests, followers) immediately after sign up |
| BUG-011 | Critical | Booking & Payments | Web - User | User cannot complete a booking - payment step fails |
| BUG-012 | High | KYC | Web - DJ | DJ is told KYC is incomplete after sign up, but there is no action to submit or complete KYC |
| BUG-013 | Medium | Settings | Web - DJ | "Update Password" button in DJ Settings is unresponsive |
| BUG-014 | Critical | Payments - Payouts | Web - DJ | DJ cannot set up a payout account to receive payments |
| BUG-015 | High | Booking & Scheduling | Web - User & DJ | DJ availability calendar does not save, and users can book DJs on their off days |
| BUG-016 | High | DJ Directory | Web - User | Genre filter on the DJs page returns 0 results for every genre |
| BUG-017 | Low | Discover (Home) | Web - User | Home genre chips: no empty state when no DJs match |
| BUG-018 | Medium | Discover (Home) | Web - User | Global header search does nothing |
| BUG-019 | High | DJ Profile / Rates | Web - User & DJ | DJ hourly rate accepts negative and unlimited values; user app shows "$1e+170 / hour" |
| BUG-020 | High | DJ Directory / Booking | Web - User & DJ | DJs with incomplete profiles ($0/hour, no genres) are listed and can be booked |
| BUG-021 | High | Booking | Web - User | Booking allows past dates and past time slots |
| BUG-022 | Medium | Booking | Web - User | Booking slots ignore the DJ's second availability window on the same day |
| BUG-023 | Medium | DJ Profile / Booking | Web - User & DJ | No time zone shown on DJ availability or booking slots |
| BUG-024 | Medium | My Bookings | Web - User & DJ | Pending booking requests never expire after the event date |
| BUG-025 | High | Payments | Web - User | "Manage cards" fails with "Payments are not available right now" |
| BUG-026 | High | Notifications | Web - User | User notifications are hard-coded dummy data |
| BUG-027 | Medium | Live Streams | Web - User | Invalid/ended stream URL shows a fake live page with tipping enabled |
| BUG-028 | Medium | Tipping | Web - User | Tip amount not validated - negative, zero and $99,999,999 accepted |
| BUG-029 | Medium | Profile | Web - User | "Verification & trust" opens a 404 page |
| BUG-030 | Low | Profile - Privacy & support | Web - User | Help, Contact support, Report a problem, Terms and Privacy links are not functional |
| BUG-031 | Low | General UI | Web - User | Internal/developer text shown to users |
| BUG-032 | Medium | DJ Profile - Reviews | Web - User | Reviews exist for DJs with zero bookings - review not gated by a completed booking |
| BUG-033 | Low | Profile | Web - User | Profile "Bookings" stat shows 0 while the user has 2 bookings |
| BUG-034 | Low | Profile - Edit | Web - User | Edit Profile: Save gives no feedback - no inline errors, no success message |
| BUG-035 | Low | Discover (Home) | Web - User | Hero "Book a DJ" button opens one specific DJ's booking page |
| BUG-036 | Low | DJ Directory | Web - User & DJ | Duplicate DJ display names allowed |
| BUG-037 | Trivial | General UI | Web - User | Plural and currency formatting errors |
| BUG-038 | Low | Onboarding - Sign Up | Web - User | Email validation accepts addresses without a domain extension and over 254 characters |
| BUG-039 | Medium | DJ Profile | Web - User & DJ | Following a DJ does not increase the DJ's Followers count |
| BUG-040 | High | Booking | Web - User & DJ | Duplicate booking requests allowed for the same DJ, date and time |
| BUG-041 | Medium | Profile - Privacy & support | Web - User | Privacy settings are saved only in the browser, not on the account |
| BUG-042 | Low | Profile - Edit | Web - User | Profile photo upload has no size limit and hangs on large files |
| BUG-043 | Medium | DJ Profile / Live Streams | Web - User | DJ profile shows LIVE when no stream exists; Watch live and Tip DJ open an empty page |
| BUG-044 | Low | Dashboard | Web - DJ | Dashboard greeting ignores local time ("Good evening" at 10:18 AM) |
| BUG-045 | Medium | Dashboard | Web - DJ | Performance Overview shows dummy analytics for a DJ who has never streamed |
| BUG-046 | Low | Profile | Web - DJ | Clearing Display name shows "Saved" but nothing is saved |
| BUG-047 | Medium | Settings | Web - DJ | Notifications, Streaming, Audio and Privacy settings are not saved |
| BUG-048 | Low | Go Live | Web - DJ | DJ can go live with no title and no devices; stream shows "Health: Live" with no input |
| BUG-049 | Critical | Go Live - Security | API | Public GET /api/v1/streams exposes live DJs' stream keys and RTMP ingest URLs |
| BUG-050 | High | Live Streams | Web - User | Live Now page shows "No streams available" while a DJ is live |
| BUG-051 | High | Bookings | Web - DJ | DJ cannot decline a booking request - Decline button does nothing |
| BUG-052 | High | Bookings / KYC | Web - DJ | DJ with incomplete KYC can accept bookings |
| BUG-053 | High | Notifications | Web - User & DJ | In app notifications are not sent for booking events |
| BUG-054 | Low | Live Streams | Web - User | Viewer count shows "0 watching" while the DJ studio shows 1 viewer |
| BUG-055 | Low | Live Streams | Web - User | Song request gives no "sent" confirmation and Enter does not submit |

---

## BUG-001 — Sign Up accepts weak passwords - only an 8-character minimum is enforced

**Module:** Onboarding - Sign Up · **Severity:** Medium · **Category:** Security · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-009

**Steps to reproduce:**

Pre-condition: User is logged out and on /signup.
1. Enter valid First Name, Last Name and Email.
2. Enter password "aaaaaaaa".
3. Tick Terms and observe the password field.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** "aaaaaaaa" passes client validation. No complexity rule or guidance is shown.

**Expected:** Password must meet a complexity rule (upper, lower, number, special character) with a clear message listing the rule.

**Evidence:** https://jam.dev/c/5f424f2a-6a4d-4a81-8241-74366d8dc1d1

---

## BUG-002 — Sign Up form is cleared after opening Terms & Conditions

**Module:** Onboarding - Sign Up · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-012

**Steps to reproduce:**

Pre-condition: User is logged out and on /signup.
1. Fill all Sign Up fields.
2. Click "Terms & Conditions".
3. Click "Back to sign up".

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Terms open in the same tab and all fields are empty on return.

**Expected:** Entered values are kept, or Terms open in a new tab/modal.

**Evidence:** https://jam.dev/c/629b87b1-ffb0-4534-a7e8-78408ab7b6ae

---

## BUG-003 — Password minimum length differs between Sign Up (8) and Log In (6)

**Module:** Onboarding - Log In · **Severity:** Low · **Category:** Validation · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-025

**Steps to reproduce:**

Pre-condition: User is logged out.
1. Submit the empty Sign Up form - note "Password must be at least 8 characters".
2. Submit the empty Log In form - note "Password must be at least 6 characters".

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Sign Up: 8 characters. Log In: 6 characters.

**Expected:** Same password rule on both screens.

**Evidence:** https://jam.dev/c/e9da41c6-3b66-473c-9e0c-6841820fe6ef

---

## BUG-004 — "Forgot Password?" does nothing - no password recovery available

**Module:** Onboarding - Forgot Password · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-030

**Steps to reproduce:**

Pre-condition: User is logged out and on /login.
1. Enter BarneyStinson@yopmail.com in Email.
2. Click "Forgot Password?".

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** No navigation, no message, no network request. /forgot-password and /reset-password return 404.

**Expected:** Reset screen opens or a reset email is sent with a confirmation message.

**Evidence:** https://jam.dev/c/24451365-05d2-45d6-9b0d-3ed0a9f047ef

---

## BUG-005 — No 18+ age confirmation at Sign Up although Terms section 1 requires account holders to be 18+

**Module:** Onboarding - Sign Up · **Severity:** Medium · **Category:** Requirement Gap · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-020

**Steps to reproduce:**

Pre-condition: User is logged out and on /signup.
1. Review the Sign Up form fields.
2. Compare with Terms & Conditions section 1.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** No age or DOB capture on Sign Up.

**Expected:** Form captures date of birth or an explicit "I am 18 or older" confirmation.

**Evidence:** https://jam.dev/c/d4a61f58-1bae-4b7c-8f2d-3385092e3ea2

---

## BUG-006 — Google and Apple sign up / log in not available; disabled buttons give no visible "Coming soon" cue

**Module:** Onboarding - Sign Up / Log In · **Severity:** Medium · **Category:** Requirement Gap · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-021, SL-USR-031

**Steps to reproduce:**

Pre-condition: User is logged out.
1. Open /signup - no social options.
2. Open /login - click "Continue with Google" and "Continue with Apple".

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Not on Sign Up. On Log In both buttons are disabled with no visible explanation; "Coming soon" exists only as the accessible name.

**Expected:** Users can sign up and log in with Google or Apple (Ticket 1.1). If descoped, buttons are hidden or visibly labelled "Coming soon".

**Evidence:** https://jam.dev/c/8877ec2a-df1d-4beb-8c8f-dc8bdfb9a6c9

---

## BUG-007 — Show/hide password control uses emoji (eye / monkey) instead of design-system icons

**Module:** Onboarding - Log In · **Severity:** Trivial · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-010

**Steps to reproduce:**

Pre-condition: User is logged out and on /login or /signup.
1. Type a password.
2. Observe the show/hide control.
3. Click it.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Control is an emoji (eye, then monkey covering eyes), which renders differently across OS/browsers.

**Expected:** Show/hide control uses the product icon set (e.g. eye / eye-off) consistent with the rest of the UI.

**Evidence:** https://jam.dev/c/bf56aa16-c7f1-4fe4-ab48-b2e73979887d

---

## BUG-008 — "Continue with Google" and "Continue with Apple" are unresponsive on DJ Log In

**Module:** Onboarding - Log In · **Severity:** Medium · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-USR-010

**Steps to reproduce:**

Pre-condition: DJ is logged out and on the DJ console (https://spinlive-dj.vercel.app/login).
1. Click "Continue with Google".
2. Click "Continue with Apple".

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Buttons look active but nothing happens on click.

**Expected:** OAuth flow opens for the selected provider (Ticket 1.1), or the buttons are hidden/labelled "Coming soon" if descoped.

**Evidence:** https://jam.dev/c/384aaee9-1e85-4544-a4a7-c4bf6cf58c2b

---

## BUG-009 — "Forgot Password" does not work on DJ console

**Module:** Onboarding - Forgot Password · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ

**Steps to reproduce:**

Pre-condition: DJ is logged out and on the DJ console (https://spinlive-dj.vercel.app/login).
1. Enter a registered DJ email.
2. Click "Forgot Password".

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Password reset does not work; DJ cannot recover the account.

**Expected:** Reset screen opens or a reset email is sent with a confirmation message.

**Evidence:** https://jam.dev/c/74839069-d4ec-4d64-b116-e0f9c9e6ac52

---

## BUG-010 — New DJ account shows dummy notifications (booking, payout, tips, requests, followers) immediately after sign up

**Module:** Notifications · **Severity:** High · **Category:** Data/Content · **Status:** To be fixed · **Env:** Web - DJ

**Steps to reproduce:**

Pre-condition: A new DJ account has just been created.
1. Sign up as a new DJ.
2. Open Notifications.

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Notifications list is pre-filled with activity that never happened: "New booking request - Vertex Tech, Summer Launch Party, Jul 9"; "Payout processed - $2,150 sent to **** 4821"; "@rave_dad tipped $50"; "@night_owl requested K-Klass - $25 tip attached"; "Booking reminder - Pulse Club set starts today at 10:00 PM"; "@mia.k and 183 others followed you". Unread dots shown on the first 4.

**Expected:** A new account has no notifications, or only a welcome/onboarding notification.

**Evidence:** https://jam.dev/c/7e160fe4-3068-4e57-8b0f-1642512e3639

---

## BUG-011 — User cannot complete a booking - payment step fails

**Module:** Booking & Payments · **Severity:** Critical · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User

**Steps to reproduce:**

1. Web User: DJs → DJ Stinson → Book DJ.
2. Pick a future date (avoid Sat 14 Nov, it’s blocked), a time slot and 2 hours. Enter a venue name and address, e.g. “QA Payment Test”, “1 Test Street, Lagos”.
3. Click Confirm Booking → “Request sent”.
4. DJ User: Bookings → Pending Requests → open the new request → Accept. Status changes to “Awaiting payment”.
5. Web User: My Bookings → open the booking. It shows “The DJ sent a quote”.
6, Click Accept quote. Status changes to Payment due.
7, Click Pay now.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Booking cannot be completed because payment cannot be made. Retested 9 Nov with DJ Stinson: DJ accepted; user clicked "Accept quote" then "Pay now - $600.00" -> "Payments are not available right now. Please try again later." No payment API call is made and GET /payments/bookings/{id} returns 404.

**Expected:** Payment completes via Stripe Checkout, booking is confirmed, and a confirmation/receipt is shown and emailed (Tickets 3.2, 3.4).

**Evidence:** https://jam.dev/c/f8ede48a-8a64-4d14-8a05-d74f69ef5984

---

## BUG-012 — DJ is told KYC is incomplete after sign up, but there is no action to submit or complete KYC

**Module:** KYC · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ

**Steps to reproduce:**

Pre-condition: A new DJ account has just been created.
1. Sign up as a new DJ.
2. Observe the KYC status message.
3. Look for a way to start or complete KYC (dashboard, profile, settings).

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Status shows KYC incomplete with no button, link or page to update details or complete KYC.

**Expected:** An "Incomplete KYC" status has a clear call to action that opens the verification flow (Persona/Veriff) and shows required documents.

**Evidence:** https://jam.dev/c/462835e3-5d1a-4646-bc66-74e5eb9588eb

---

## BUG-013 — "Update Password" button in DJ Settings is unresponsive

**Module:** Settings · **Severity:** Medium · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console (https://spinlive-dj.vercel.app).
1. Go to Settings.
2. Enter current password and a new valid password.
3. Click "Update Password".

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Nothing happens on click; password is not updated.

**Expected:** Password is updated with a success message; the new password works on next log in.

**Evidence:** https://jam.dev/c/71a198d8-591e-4097-b22f-60e268d17e59

---

## BUG-014 — DJ cannot set up a payout account to receive payments

**Module:** Payments - Payouts · **Severity:** Critical · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console (https://spinlive-dj.vercel.app).
1. Go to the payout / bank account setup.
2. Attempt to connect a payout account (Stripe Connect).

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Payout account cannot be set up. Root cause seen: POST /api/v1/payments/connect/onboarding returns 502; UI shows "Couldn't start payout setup. Please try again."

**Expected:** DJ can connect a bank account via Stripe Connect and see it as the payout destination (Ticket 3.3).

**Evidence:** https://jam.dev/c/0e95841b-6bea-45cb-8d7e-86017e4443cf

---

## BUG-015 — DJ availability calendar does not save, and users can book DJs on their off days

**Module:** Booking & Scheduling · **Severity:** High · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User & DJ

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console. A user is logged in to the user app.
1. DJ: open the availability calendar and mark days as unavailable.
2. DJ: save, then refresh the page.
3. User: open the same DJ profile and start a booking on one of the off days.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Availability changes are not saved/synced. Users can still book the DJ on days marked off. Root cause seen: recurring availability shows "saved" but every day reverts to "Not available", and GET /bookings/djs/{id}/availability/range returns 00:00-23:59 for every day, including days set as off. One-off blocks DO work (blockedSlots returned). End-to-end on 9 Nov: DJ Stinson set Sat/Sun off; Barney still got 20 slots on Sun 15 Nov and the request reached the DJ.

**Expected:** Availability persists after refresh, and off days cannot be selected in the user booking flow (Tickets 4.1, 4.2).

**Evidence:** https://jam.dev/c/6f13d838-46a1-428d-96d2-cfc8c43640b8 https://jam.dev/c/afeace40-fb10-4404-927d-1947307552af

---

## BUG-016 — Genre filter on the DJs page returns 0 results for every genre

**Module:** DJ Directory · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-045

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
User is on /djs.
1. Click "House" (or Hip Hop, R&B, Afrobeat).
2. Observe results.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Every genre shows "0 DJs available for booking". Request is GET /api/v1/users/djs?genre=House (also "Hip+Hop", "R%26B") while DJ genres are stored as slugs: house, hip-hop, rnb.

**Expected:** DJs tagged with the genre are listed (House -> tolaniverse, DJ Bug).

**Evidence:** https://jam.dev/c/00d3071f-0ee7-4979-9171-439c465ef626

---

## BUG-017 — Home genre chips: no empty state when no DJs match

**Module:** Discover (Home) · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-038

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com and on /home.
1. Tap the "Dubstep" genre chip (no DJ has Dubstep).
2. Look at "Available for Booking".
3. Also tap "House" (tolaniverse, DJ Bug and DJ Stinson are tagged house).

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Step 2: "Available for Booking" is completely blank - no message. (Step 3 not yet run.)

**Expected:** When no DJs match, the section shows a message such as "No DJs for this genre yet" with a way to clear the filter, as on the DJs page. With House, matching DJs are listed.

**Evidence:** https://jam.dev/c/70e058b8-2a7b-45d9-b754-356efca8c5f6

---

## BUG-018 — Global header search does nothing

**Module:** Discover (Home) · **Severity:** Medium · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-039

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Type "tolani" in "Search DJs, genres, events...".
2. Press Enter.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** No results, no navigation, no API request. The typed text stays in the box across pages.

**Expected:** Matching DJs/events are shown.

**Evidence:** https://jam.dev/c/3b29c647-a3a1-43e1-b340-6ad3349b1901

---

## BUG-019 — DJ hourly rate accepts negative and unlimited values; user app shows "$1e+170 / hour"

**Module:** DJ Profile / Rates · **Severity:** High · **Category:** Validation · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-USR-049, SL-DJ-011, SL-DJ-012

**Steps to reproduce:**

Pre-condition: A DJ (DJ Steel) has saved a huge hourly rate in the DJ console.
1. DJ console > Profile: enter -50 in Hourly Rate and Save; reopen.
2. Enter 999999999999 and Save; reopen.
3. User app: view DJ Steel on Home.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** -50 and 999999999999 both show "Saved" and persist. On the user app DJ Steel shows "$1e+170 / hour".

**Expected:** DJ console enforces a sensible max rate; user app formats rates as currency (e.g. $1,500).

**Evidence:** https://jam.dev/c/ac2a2d69-7ba2-43fe-a89c-34c5f219d75b

---

## BUG-020 — DJs with incomplete profiles ($0/hour, no genres) are listed and can be booked

**Module:** DJ Directory / Booking · **Severity:** High · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-USR-048

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
User is on /djs.
1. Review DJs such as DJ Stinson, Daniel Manuwa, Mich Daniel.
2. Click "Book Event".

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** 10 of 13 listed DJs show $0/hour and "All Genres" with an active Book Event button. A pending booking with DJ Stinson totals $30.00 (service fee only).

**Expected:** Only DJs with a set rate, genres and completed KYC appear as "available for booking".

**Evidence:** https://jam.dev/c/d7995c66-3384-44fe-af4d-84129e0a367a

---

## BUG-021 — Booking allows past dates and past time slots

**Module:** Booking · **Severity:** High · **Category:** Validation · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-059

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
User is on tolaniverse's Book DJ page (/djs/dbc94fb1-563c-4590-9f39-00fe795b9e66/book).
1. Pick 02/11/2026 in the date field.
2. Pick today and look at slots before the current time.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Date field has no minimum. 02/11/2026 shows every slot available. Today (09/11, ~09:30) offers 12:00 AM-08:00 AM.

**Expected:** Past dates are disabled; today's past slots are disabled; API rejects past start times.

**Evidence:** https://jam.dev/c/b9938365-6de3-4ea7-b4d3-4b7ec01bd742

---

## BUG-022 — Booking slots ignore the DJ's second availability window on the same day

**Module:** Booking · **Severity:** Medium · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-060

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
User is on tolaniverse's Book DJ page (/djs/dbc94fb1-563c-4590-9f39-00fe795b9e66/book).
1. On tolaniverse's profile note Mon, Nov 9: 12:00 AM-01:00 PM and 04:00 PM-11:59 PM.
2. On Book, select 09/11/2026 and 1 hour.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Only 12:00 AM-12:00 PM offered; the evening window is missing.

**Expected:** Start times offered in both windows (12:00 AM-12:00 PM and 04:00 PM-10:00 PM).

**Evidence:** https://jam.dev/c/11630b0d-3c6a-4c4e-8d57-25c51d7265c0

---

## BUG-023 — No time zone shown on DJ availability or booking slots

**Module:** DJ Profile / Booking · **Severity:** Medium · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-USR-051

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open tolaniverse (Sofia, Bulgaria) as a user in Lagos.
2. Read availability and booking slots.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** No time-zone label anywhere.

**Expected:** Times are labelled with a time zone or converted to the user's local time.

**Evidence:** https://jam.dev/c/e7c51087-ccef-4e5b-b8b3-ec63bf931464 https://jam.dev/c/6271d027-a583-4de2-b3da-553c55266cde

---

## BUG-024 — Pending booking requests never expire after the event date

**Module:** My Bookings · **Severity:** Medium · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-USR-066

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open My Bookings > Pending.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Bookings for Nov 5 and Nov 8 still show "Awaiting DJ" on Nov 9, with "Cancel booking" available.

**Expected:** Unaccepted requests expire at event start and leave Pending; any hold is released; user notified.

**Evidence:** https://jam.dev/c/63af0e20-c0ae-41c5-8d1e-ade344177a6a https://jam.dev/c/1312a958-a2c2-49c5-9d05-1f18987ec385

---

## BUG-025 — "Manage cards" fails with "Payments are not available right now"

**Module:** Payments · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-080

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Profile > Payment configuration.
2. Click "Manage cards".

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Banner: "Payments are not available right now. Please try again later." No API request is sent.

**Expected:** Stripe card management opens so the user can add a card.

**Evidence:** https://jam.dev/c/c57aa45a-fba7-4c6f-b4f0-afc62db25268

---

## BUG-026 — User notifications are hard-coded dummy data

**Module:** Notifications · **Severity:** High · **Category:** Data/Content · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-076

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open Notifications.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Shows "DJ Apex is Live", "Sarah Beats accepted your booking request for Friday night", "Your private event with Marcus Vibe starts in 24 hours", "Top Tipper Badge Earned", "New House DJs". None of these DJs or events exist; "Join" opens /live/1.

**Expected:** Only real events for this user are shown.

**Evidence:** https://jam.dev/c/9dd0fb06-27b2-43c4-8a0a-43640780d2fd

---

## BUG-027 — Invalid/ended stream URL shows a fake live page with tipping enabled

**Module:** Live Streams · **Severity:** Medium · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-072

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open Notifications.
2. Click "Join" on "DJ Apex is Live" (or open /live/1).

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Red LIVE badge, "Connecting to stream..." forever, placeholder "Live DJ", chat "Reconnecting...", and "Send a Tip" opens a working tip dialog.

**Expected:** "Stream not found or has ended" with a link back to Live Now; no chat or tipping.

**Evidence:** https://jam.dev/c/9fb467a1-2ac6-44ed-8c9f-3b2100110735

---

## BUG-028 — Tip amount not validated - negative, zero and $99,999,999 accepted

**Module:** Tipping · **Severity:** Medium · **Category:** Validation · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-073, SL-USR-074

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
Tip dialog is open.
1. In the tip dialog enter -5, then 0, then 99999999 in the custom amount.
2. Click Tip each time.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Tip button stays enabled for -5 and 0; clicking it goes straight to the payment step. 99999999 shows "Tip $99,999,999.00".

**Expected:** Amounts above a set limit are rejected with a message.

**Evidence:** https://jam.dev/c/03eb35f4-dcc4-4abf-86e7-594d05ca4591

---

## BUG-029 — "Verification & trust" opens a 404 page

**Module:** Profile · **Severity:** Medium · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-081

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Profile > Verification & trust.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Default 404 "This page could not be found" with no app navigation.

**Expected:** Verification status page loads.

**Evidence:** https://jam.dev/c/6ca293af-4e85-4db9-94bb-858cf0256ee1

---

## BUG-030 — Help, Contact support, Report a problem, Terms and Privacy links are not functional

**Module:** Profile - Privacy & support · **Severity:** Low · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-082

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Profile > Privacy, safety & support.
2. Click each item under Support & Help and About.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Help center: "isn't available on web yet". Contact support and Report a problem: "Reporting isn't wired up on web yet". Terms: "will be linked here once it's published" although /terms exists. Also "Notifications & live alerts" on Profile opens the notification list, not alert settings.

**Expected:** Each item opens its page or contact option; Terms opens /terms.

**Evidence:** https://jam.dev/c/417c7d6c-f6c7-4f9e-8fd9-fd06efcc967c

---

## BUG-031 — Internal/developer text shown to users

**Module:** General UI · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-052, SL-USR-065, SL-USR-079

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open Preferences (discovery note).
2. Open a booking detail (timeline).
3. Open a DJ profile review.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Preferences: "Discovery switches are saved on this device until the backend exposes them". Booking timeline: "by end_user". Review: reviewer subtitle is the raw UUID "ID ff575531-4054-...".

**Expected:** User-facing copy only.

**Evidence:** https://jam.dev/c/3677b680-b4f6-493e-b4b7-9086a4beeb1c

---

## BUG-032 — Reviews exist for DJs with zero bookings - review not gated by a completed booking

**Module:** DJ Profile - Reviews · **Severity:** Medium · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-053

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open tolaniverse's profile.
2. Compare Bookings with reviews.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Confirmed on 9 Nov: Barney (no bookings with DJ Bug) posted a 4-star review; "Your review was posted"; DJ Bug rating went 0.0 -> 4.0. tolaniverse also shows 1 review with 0 bookings.

**Expected:** Only users with a completed booking/session can review (Terms section 4).

**Evidence:** https://jam.dev/c/09215ac3-5dca-4917-9a06-b648a03372f7

---

## BUG-033 — Profile "Bookings" stat shows 0 while the user has 2 bookings

**Module:** Profile · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-078

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open Profile.
2. Compare Bookings with My Bookings > Pending.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Bookings: 0; Pending has 2.

**Expected:** Stat matches the user's bookings (or is labelled "Completed bookings").

**Evidence:** https://jam.dev/c/81e0b63d-fc51-4ba3-a6b9-f05ce7b0a5ff

---

## BUG-034 — Edit Profile: Save gives no feedback - no inline errors, no success message

**Module:** Profile - Edit · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-085, SL-USR-087

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Edit Profile.
2. Clear First name and click Save changes.
3. Restore it and click Save changes.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Step 2: nothing happens. Step 3: redirect to Profile with no message. Full name, First name and Last name are all editable separately and can disagree.

**Expected:** Step 2: inline error under First name. Step 3: success message.

**Evidence:** https://jam.dev/c/0a3de8b4-4952-4017-a156-aa56e03c36d6

---

## BUG-035 — Hero "Book a DJ" button opens one specific DJ's booking page

**Module:** Discover (Home) · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-040

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
User is on /home.
1. Click "Book a DJ" in the hero.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Opens /djs/868dde8f-93b8-45ad-8e88-59f7cfba4376/book (DJ Bug).

**Expected:** Opens the DJ directory (/djs) so the user can choose.

**Evidence:** https://jam.dev/c/f6f04204-18da-4868-9fe2-1d0413f24849

---

## BUG-036 — Duplicate DJ display names allowed

**Module:** DJ Directory · **Severity:** Low · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-USR-042

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
User is on /djs.
1. Review DJ names in the directory.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Two "DJ Bug", two "DJ Stinson", and "DJ Steel" plus "Dj Steel" are listed with no way to tell them apart.

**Expected:** DJ names (or @handles) are unique, or cards show the @handle so users can tell DJs apart.

**Evidence:** https://jam.dev/c/25b3ccf5-bca9-4e86-adce-d6603042a316

---

## BUG-037 — Plural and currency formatting errors

**Module:** General UI · **Severity:** Trivial · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-058, SL-USR-064

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. DJ cards: "(1 reviews)".
2. Book page: "$200/hr x 1 hours".
3. My Bookings card: "$ $30.00".

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** As listed.

**Expected:** "(1 review)", "1 hour", "$30.00".

**Evidence:** https://jam.dev/c/574dd86d-d927-4624-840b-5fcc746c9dda

---

## BUG-038 — Email validation accepts addresses without a domain extension and over 254 characters

**Module:** Onboarding - Sign Up · **Severity:** Low · **Category:** Validation · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-007, SL-USR-018

**Steps to reproduce:**

Pre-condition: User is logged out and on /signup.
1. Enter "abc@domain".
2. Enter a 262-character email.
3. Click Create Account.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** "abc@domain" and the 262-character email show no email error.

**Expected:** Both rejected with "Enter a valid email address".

**Evidence:** https://jam.dev/c/4dead7ef-b64f-439d-b613-ff251c14496d

---

## BUG-039 — Following a DJ does not increase the DJ's Followers count

**Module:** DJ Profile · **Severity:** Medium · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-USR-054

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open DJ Bug.
2. Click Follow.
3. Click Refresh.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Button shows "Following" and the user's Profile shows "Following 1 DJs", but DJ Bug still shows 0 Followers.

**Expected:** Followers count goes from 0 to 1.

**Evidence:** https://jam.dev/c/e1d48f11-1858-4a88-9124-ae92cc44f415

---

## BUG-040 — Duplicate booking requests allowed for the same DJ, date and time

**Module:** Booking · **Severity:** High · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-USR-090

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
User is on tolaniverse's Book DJ page (/djs/dbc94fb1-563c-4590-9f39-00fe795b9e66/book).
1. Book tolaniverse for Thu Nov 12, 10:00 AM, 2 hours.
2. Close the dialog and submit the same slot again.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Both accepted: two identical $430 requests in Pending. Slot still shown as Available.

**Expected:** Second request blocked; the slot shows as requested/booked.

**Evidence:** https://jam.dev/c/acbd879c-51c6-43ab-97d0-5294edde7a17

---

## BUG-041 — Privacy settings are saved only in the browser, not on the account

**Module:** Profile - Privacy & support · **Severity:** Medium · **Category:** Security · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-083

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Privacy & support: turn on "Private profile".
2. Check network calls and browser storage.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** No API call. Value is stored in localStorage (spinlive_web_privacy_prefs_v1), so it does not apply on other devices or to other users.

**Expected:** Setting is saved to the account via the API and enforced for other users.

---

## BUG-042 — Profile photo upload has no size limit and hangs on large files

**Module:** Profile - Edit · **Severity:** Low · **Category:** Validation · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-088

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Edit Profile > Change Photo.
2. Choose a 25.9 MB PNG.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Accepted with no size check; shows "Uploading..." for 30+ seconds with no error or timeout.

**Expected:** Files over the limit are rejected with a message before upload.

---

## BUG-043 — DJ profile shows LIVE when no stream exists; Watch live and Tip DJ open an empty page

**Module:** DJ Profile / Live Streams · **Severity:** Medium · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-092

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
1. Open DJ Bug's profile.
2. Click "Watch live".
3. Go back and click "Tip DJ".

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** LIVE badge and "Currently streaming live" shown while Live Now lists none. Both buttons open /live with "No streams available", so users cannot tip from a profile. Reproduced 9 Nov: DJ Stinson's stream ended on its own after ~2m15s with no encoder input; /streams showed none live, but his profile kept the LIVE badge.

**Expected:** LIVE only when streaming; Watch live opens the stream; Tip DJ opens a tip dialog.

**Evidence:** https://jam.dev/c/e7aeaa06-833f-4733-af35-2585156c9cbb

---

## BUG-044 — Dashboard greeting ignores local time ("Good evening" at 10:18 AM)

**Module:** Dashboard · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-DJ-007

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console as BarneyStinson_dj@yopmail.com (DJ Stinson).
1. Open the dashboard in the morning (Lagos).

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** "Good evening, DJ Stinson" at 10:18 AM, although the API calls send timezone=Africa/Lagos.

**Expected:** "Good morning, DJ Stinson".

**Evidence:** https://jam.dev/c/e2d7716c-0f0d-41c2-a070-fd7a93a78859

---

## BUG-045 — Performance Overview shows dummy analytics for a DJ who has never streamed

**Module:** Dashboard · **Severity:** Medium · **Category:** Data/Content · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-DJ-008

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console as BarneyStinson_dj@yopmail.com (DJ Stinson).
1. Open the dashboard.
2. Scroll to Performance Overview.

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Avg. viewers 861, Avg. watch time 24m, Requests filled 86%, Chat msgs/stream 2.3K, plus internal text "STREAMING ANALYTICS - LIVE DATA LANDS WITH THE TIPS SERVICE".

**Expected:** Real stream metrics, or zeros / empty state.

**Evidence:** https://jam.dev/c/4a99bcf2-d7ef-425e-8ccf-677f41fa807e

---

## BUG-046 — Clearing Display name shows "Saved" but nothing is saved

**Module:** Profile · **Severity:** Low · **Category:** Validation · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-DJ-013

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console as BarneyStinson_dj@yopmail.com (DJ Stinson).
1. Profile: clear Display name.
2. Save changes.
3. Reopen Profile.

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** "Saved" shown; name silently stays "DJ Stinson".

**Expected:** Inline error "Display name is required"; not saved.

**Evidence:** https://jam.dev/c/12f198a5-1da4-4f0d-bc05-fe9c52972694

---

## BUG-047 — Notifications, Streaming, Audio and Privacy settings are not saved

**Module:** Settings · **Severity:** Medium · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-DJ-031

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console as BarneyStinson_dj@yopmail.com (DJ Stinson).
1. Settings > Streaming: set Resolution to 720p 60fps.
2. Leave and reopen Settings > Streaming.

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** No Save button and no API call; reverts to 1080p 60fps. Same for the other toggles in these sections.

**Expected:** Change persists (via Save button or auto-save).

**Evidence:** https://jam.dev/c/f67a97fa-fc74-4a26-9c5e-4aabf37f6d78

---

## BUG-048 — DJ can go live with no title and no devices; stream shows "Health: Live" with no input

**Module:** Go Live · **Severity:** Low · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-DJ-034, SL-DJ-035

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console as BarneyStinson_dj@yopmail.com (DJ Stinson).
1. Go Live: leave title empty, no camera/mic/encoder.
2. Click GO LIVE.

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Live immediately as "Friday Deep House Sessions" (on a Monday); badge LIVE, timer running, Health: Live. Users would see a live stream with no audio/video.

**Expected:** Title required (or a sensible default); health shows "Waiting for encoder" until a signal arrives.

**Evidence:** https://jam.dev/c/dc42bec5-a392-4895-b825-b4fa05e6db7c

---

## BUG-049 — Public GET /api/v1/streams exposes live DJs' stream keys and RTMP ingest URLs

**Module:** Go Live - Security · **Severity:** Critical · **Category:** Security · **Status:** To be fixed · **Env:** API · **Testcase:** SL-DJ-036

**Steps to reproduce:**

Pre-condition: A DJ is live.
1. Without logging in, send GET https://api.spinlivepro.com/api/v1/streams.
2. Inspect the objects in "live".

**Test data:** API: https://api.spinlivepro.com/api/v1

**Actual:** Each live stream includes stream_key, rtmp_url, ingress_id and server_url. Anyone can use them to push their own video/audio into a DJ's stream.

**Expected:** Only public fields (DJ name, title, listener count, playback URL). Ingest credentials never leave the DJ's own authenticated session.

---

## BUG-050 — Live Now page shows "No streams available" while a DJ is live

**Module:** Live Streams · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-USR-069, SL-DJ-037

**Steps to reproduce:**

Pre-condition: User is logged in as BarneyStinson@yopmail.com.
DJ Stinson is live (confirmed by GET /streams).
1. Open Live Now.
2. Compare with GET /api/v1/streams.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Live Now shows "No streams available" although the page's own /streams call returns DJ Stinson live. The stream is only reachable by typing /live/<stream id>.

**Expected:** DJ Stinson's stream is listed and can be joined (Ticket 2.2).

---

## BUG-051 — DJ cannot decline a booking request - Decline button does nothing

**Module:** Bookings · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-DJ-023

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console as BarneyStinson_dj@yopmail.com (DJ Stinson).
DJ has a pending request (Sun 15 Nov from Barney).
1. Bookings > Pending Requests.
2. Open the request.
3. Click Decline.

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Nothing happens: no API call, status stays "New request". Repeated with mouse and programmatic clicks.

**Expected:** Request declined (optionally with a reason); user notified.

---

## BUG-052 — DJ with incomplete KYC can accept bookings

**Module:** Bookings / KYC · **Severity:** High · **Category:** Business Logic · **Status:** To be fixed · **Env:** Web - DJ · **Testcase:** SL-DJ-024

**Steps to reproduce:**

Pre-condition: DJ is logged in to the DJ console as BarneyStinson_dj@yopmail.com (DJ Stinson).
Dashboard shows "KYC verification required - Verify your identity to accept bookings".
1. Open a pending request.
2. Click Accept.

**Test data:** DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** Accepted; booking moved to "Awaiting payment" and the user was asked to pay $600.

**Expected:** Accept blocked until KYC is approved.

---

## BUG-053 — In app notifications are not sent for booking events

**Module:** Notifications · **Severity:** High · **Category:** Functional · **Status:** To be fixed · **Env:** Web - User & DJ · **Testcase:** SL-DJ-042, SL-USR-093

**Steps to reproduce:**

Pre-condition: Barney and DJ Stinson logged in.
1. Barney sends two booking requests.
2. DJ accepts one.
3. Check the DJ bell and Barney's Notifications.

**Test data:**

Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)
DJ: BarneyStinson_dj@yopmail.com (spinlive-dj.vercel.app)

**Actual:** DJ bell stays at 0 unread; Barney's list still shows only the dummy items.

**Expected:** DJ is notified of each new request; user is notified when the DJ quotes/accepts (and by email).

---

## BUG-054 — Viewer count shows "0 watching" while the DJ studio shows 1 viewer

**Module:** Live Streams · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-DJ-040

**Steps to reproduce:**

Pre-condition: Barney is watching DJ Stinson's stream.
1. Compare the viewer count on the user page with the DJ studio.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** User page: "0 watching". DJ studio: 1.

**Expected:** Both show 1.

---

## BUG-055 — Song request gives no "sent" confirmation and Enter does not submit

**Module:** Live Streams · **Severity:** Low · **Category:** UI/UX · **Status:** To be fixed · **Env:** Web - User · **Testcase:** SL-DJ-039, SL-USR-071

**Steps to reproduce:**

Pre-condition: Barney is in a live stream.
1. Request song: type a title and press Enter.
2. Click Send Request.

**Test data:** Customer: BarneyStinson@yopmail.com (spinlive-web.vercel.app)

**Actual:** Enter does nothing. After Send Request the dialog closes with no confirmation; the user only learns the outcome when the DJ acts.

**Expected:** Enter submits; a "Request sent" confirmation appears.

---
