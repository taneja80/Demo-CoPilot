# Advisor Command Center Implementation Plan

## Goal
Transform the application workflow to start with a "Next Best Action" (NBA) driven command center. The updated default landing page will be an "Advisor Cockpit" that includes a Morning Briefing and Action Cards, reusing existing components to minimize renaming and code disruption.

## Proposed Changes

### 1. New Component: `AdvisorCockpit`
Create a new page component `client/src/pages/AdvisorCockpit.tsx`.
- **Morning Briefing Section:**
    - Use `Card` components to display market summary (mock data) and critical stats.
    - Reuse `iconMap` from `NBA.tsx` for visual consistency.
- **NBA Action Cards Section:**
    - Import and reuse logical parts of `NBA.tsx`.
    - Instead of a full table, show "Top 3 Waiting Actions" as detailed cards (similar to the "Detail Column" in `NBA.tsx`).
    - Add "Quick Actions" buttons (Call/Email) directly on these cards.
- **Client Directory Section (Tier 3):**
    - Integrate the Client Directory directly into the bottom of the Cockpit.
    - Include Search and Grid View from `Clients.tsx`.
    - Remove the standalone `/clients` page.
- **Meeting Mode Enhancements (`PreMeeting.tsx`):**
    - **Dynamic Client ID:** Replace hardcoded `clientId = 1` with URL param reading.
    - **Live Meeting Mode:** Add a "Start Meeting" button that switches UI to a "Focus View" (Note taking + Key Stats, hiding unrelated nav).
    - **Real-time Notes:** Add a text area that mocks "Auto-detecting tasks" (e.g., typing "Send summary" highlights as a task).
- **Today's Schedule:**
    - Simple list of upcoming mock meetings.

### 2. Router Update (`client/src/App.tsx` or `client/src/Router.tsx`)
- Change the default route `/` to render `AdvisorCockpit`.
- Move the current `HealthCheck` to `/health-check` (or keep it accessible via sidebar).

### 3. Navigation Update (`AppShell.tsx`)
- Update the sidebar links to reflect the workflow order:
    1.  **Cockpit** (Home) -> Links to `/`
    2.  **Clients** -> Links to `/clients` (existing)
    3.  **Opportunities** -> Links to `/nba` (renamed label in UI, keeps route `/nba`)
    4.  **Research** -> Links to `/research` (or DORA)
- **Minimizing Change:** We will keep the *filenames* and *routes* mostly the same, but change the *labels* in the Sidebar to match the "Workflow Strategy".

### 4. Component Refactoring
- **`NBA.tsx`**: Export the `ActionCard` logic or components so they can be reused in `AdvisorCockpit` without code duplication. Alternatively, recreate a simplified `ActionCard` within `AdvisorCockpit` if extraction is too complex for this phase.

## Verification Plan

### Manual Verification
1.  **Start the App:** Run `npm run dev`.
2.  **Check Landing Page:** Verify that loading `http://localhost:5000/` now shows the "Advisor Cockpit" (Morning Briefing + NBA Cards) instead of the old "Health Check".
3.  **Check Workflow Links:**
    - Click "Cockpit" in sidebar -> Goes to Home.
    - Click "Opportunities" -> Goes to the full NBA list page (`/nba`).
4.  **Action Testing:**
    - Click "Call" on an Action Card in the Cockpit. Verify toast notification/script appearance.
5.  **Responsiveness:** Resize window to ensure the new distinct sections (Briefing vs Actions) stack correctly.
