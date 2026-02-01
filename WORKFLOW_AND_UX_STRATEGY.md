# 🚀 Advisor Command Center: Workflow & UX Strategy

To bridge the gap between novice and expert advisors, the **AI Wealth Co-Pilot** should evolve from a passive dashboard into an **Active Command Center**. The core philosophy is **"Zero-Friction Action"**—reducing the cognitive load required to decide *what to do next*.

## 1. The Strategy: "Next Best Action" (NBA) as the Homepage
**Recommendation:** YES. Switch the default landing page from "Health Check" (passive analysis) to **"Advisor Cockpit"** (active tasks).

### Why this works for all levels:
*   **For Novices:** It removes ambiguity. They don't need to hunt for work; the system tells them, *"Call Maria about her missing deposit"* or *"Email Juan about the new tech fund."*
*   **For Experts:** It behaves like a high-speed triage center. They can quickly swipe/dismiss low-value alerts and focus on high-priority deep work (like complex rebalancing).

---

## 2. The "Active Cockpit" Workflow (Morning Routine)
Transform the daily workflow into a streamlined 3-step loop.

### Step 1: The "Morning Briefing" (08:00 AM - 09:00 AM)
*   **Concept:** A "Stories-like" or "Feed" interface that digests overnight changes.
*   **UI Elements:**
    *   **Market Recap:** "S&P 500 up 2%. Tech sector rally." (Context for the day).
    *   **Critical Alerts:** "3 Clients hit stop-loss levels." (Immediate fire-fighting).
    *   **Today's Schedule:** "You have 4 meetings. First one is Maria Santos at 10 AM."
*   **Novice Aid:** "Here is a 1-sentence market opening summary you can use in calls today."

### Step 2: The NBA Execution Loop (09:00 AM - 12:00 PM)
*   **Concept:** The "Tinder for Tasks" - highly focused, one-at-a-time execution.
*   **UI Change:** The NBA list shouldn't just be a table. It should be an **Action Card**.
    *   **Top Card:** "Maria Santos - Risk Review".
    *   **One-Click Actions:**
        *   [📞 Call Now] (Trigger phone integration + open script)
        *   [✉️ Send Email] (Opens pre-written draft in overlay)
        *   [📅 Snooze] (Push to afternoon)
*   **Novice Aid:** The "Call Now" button doesn't just dial; it splits the screen with the **Script**.
*   **Expert Aid:** "Batch Action" mode. Select 5 clients with "Cash Drag" -> "Send Bulk Proposal".

### Step 3: Meeting Mode (Afternoon)
*   **Concept:** Context-switching is the enemy. When a meeting starts, the app locks into "Focus Mode".
*   **UI Change:** One click on a calendar slot opens the **Meeting Briefing Packet** (already exists in your code).
*   **Feature:** Real-time note taking that auto-converts to Tasks (e.g., typing "Will send proposal tomorrow" automatically adds a Task to the NBA queue for tomorrow).

---

## 3. Novice vs. Expert Features (Progressive Disclosure)

| Feature | For the Novice (Guide Me) | For the Expert (Get out of my way) |
| :--- | :--- | :--- |
| **Scripts** | **Read-Aloud Mode:** Full conversational scripts with "If client says X, say Y." | **Bullet Mode:** Just key talking points and data stats. |
| **Portfolio Builder** | **Guardrails:** Warning popups if they deviate from the Model Portfolio. "You cannot hold >10% cash." | **Freedom:** Allow custom allocations with a "Compliance Override" note requirement. |
| **Research (DORA)** | **Prompts:** Suggested questions like "What is our view on tech?" | **Raw Search:** Direct access to PDF source documents and tables. |
| **Task Priority** | **Rigid:** "Do these 5 calls first." | **Flexible:** Drag-and-drop reordering. |

---

## 4. Gamification & "Clearing the Deck"
Advisors are often competitive and goal-oriented.
1.  **"Inbox Zero" for Tasks:** Visual celebration when all "Critical" NBAs are cleared for the day.
2.  **Focus Rings:** Review your `AppShell`. You used colored rings for goals. Use them for the Advisor too.
    *   *Ring 1:* Client Reach-outs (5/10)
    *   *Ring 2:* Compliance tasks (Completed)
    *   *Ring 3:* Proposals Signed ($50k/$100k)

---

## 5. Implementation Plan: The "Advisor OS" Layout

We rename the navigation to follow the workflow, not the data objects.

**Current Links:**
*   Health Check | Financial Plan | Portfolio Builder | NBA | Meeting

**Proposed "Workflow" Links:**
1.  **🏠 Cockpit** (The new Home)
    *   *Contains:* Morning Brief, NBA Queue, Today's Calendar.
2.  **👥 Clients** (The Rolodex)
    *   *Contains:* Search, Deep-dive profiles (Plan/Holdings/Health live here as sub-tabs).
3.  **📈 Opportunities** (The Hunter)
    *   *Contains:* Filterable list of all "Cash Drag" or "Rebalancing" leads (Power tool for Experts).
4.  **🧠 Research** (DORA)
    *   *Contains:* Market views, product library.

## Next Steps
1.  **Refactor Home:** Change `/` route to render a new `<AdvisorCockpit />` component instead of `<HealthCheck />`.
2.  **Build Action Cards:** Create a component that combines *Insight + Script + Action Button*.
3.  **Unified Inbox:** Merge "Tasks", "Alerts", and "NBA" into a single prioritized stream.
