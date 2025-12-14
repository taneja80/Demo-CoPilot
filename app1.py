Markdown Start
# Manulife iFunds Advisor - Technical Specification v4.0

## 1. Executive Summary
The **iFunds Advisor** platform is a "Bionic Advisor" solution designed to augment financial advisors with AI-driven insights. It shifts the user experience from "Data Entry" to "Strategic Action," utilizing a "Consumer Density" design philosophy (high whitespace, glassmorphism, outcome-oriented).

**Key Capabilities:**
1.  **Prioritization:** AI-ranked "Next Best Actions" (NBA) based on urgency and value.
2.  **Diagnostics:** "Fitness Ring" visualizations for instant portfolio health assessment.
3.  **Strategy:** A "Car Configurator" style Portfolio Builder aligned with MAST models.
4.  **Execution:** One-click, compliance-checked pitch generation.

---

## 2. System Architecture

### Frontend (Presentation Layer)
* **Framework:** React (Single Page Application).
* **Styling:** Tailwind CSS (Utility-first) with custom "Glass" components.
* **Responsiveness:**
    * **Desktop (>1024px):** 3-Column Layouts, Persistent Sidebar, Grid Views.
    * **Tablet/Mobile (<1024px):** Bottom Tab Navigation, Wizard Flows (Step-by-Step), Swipe Gestures.

### Backend (Logic Layer)
* **API Framework:** FastAPI (Python).
* **AI Orchestration:** LangChain connecting to Azure OpenAI (GPT-4.1).
* **Vector Database:** MongoDB Atlas (for retrieving Fund Factsheets and Research).

### Data Layer (GWAM EDL & Ambition)
* **Structured Data:** Sourced from GWAM Enterprise Data Lake (EDL).
* **Unstructured Data:** SharePoint (PDFs) ingested via Monthly Trigger Pipeline.

---

## 3. Data Schema & Mapping

### A. Client Profile & Holdings
*Source: EDL (SQL Managed Instance)*

| UI Element | Source Table | Field | Notes |
| :--- | :--- | :--- | :--- |
| Client Name/ID | `bd_investor_account` | `client_name`, `client_id` | |
| AUM Total | `ta_asia_ph_holding` | `market_value` | Sum by `client_id`. |
| Current Holdings | `ta_asia_ph_holding` | `fund_id`, `market_value` | Used for Health Check rings. |
| Transaction History | `ta_asia_ph_transaction` | `txn_type`, `txn_amount` | Used for Churn Triggers. |

### B. "Ambition" Signals (Behavioral)
*Source: Future Web/App Logs (Simulated in POC)*

| UI Element | Data Attribute | Logic |
| :--- | :--- | :--- |
| **Churn Alert** | `login_frequency` | Trigger if 30-day avg drops by >50%. |
| **Upsell Trigger** | `page_views` | Trigger if Client views specific Fund page >3x in 7 days. |
| **Life Event** | `demographics` | Trigger on "Retirement Age" or "Address Change". |

### C. MAST Model Portfolios
*Source: Unstructured (PPTX/PDF)*

* **Logic:** 3x3 Grid Mapping (Risk x Horizon).
* **Example:** Moderate Risk + Medium Horizon = **Model Portfolio 5** (Stable Income Focus).

---

## 4. API Endpoints (FastAPI)

### `GET /api/v1/nba/queue`
**Logic:** Returns list of clients sorted by `Urgency Score`.
* `Urgency Score` = `(Churn_Prob * AUM_Value) + (Upsell_Prob * Est_Revenue)`.
* **Output:** JSON list for "Tinder" card stack.

### `POST /api/v1/portfolio/health`
**Input:** `client_id`
**Logic:**
1.  Fetch current holdings from `ta_asia_ph_holding`.
2.  Fetch target weights from MAST Model (cached).
3.  Calculate **Drift %** per asset class.
4.  Calculate **Cash Drag** (Cash Return vs Benchmark Return).
**Output:** `{health_score: 68, drift_details: [...], root_causes: ["Cash Drag", "Tech Overweight"]}`.

### `POST /api/v1/pitch/generate`
**Input:** `client_id`, `proposed_allocation`, `tone` (Formal/Friendly).
**Logic:**
1.  Retrieve Client Context (Name, Holdings).
2.  Retrieve Fund Rationale (via RAG from Factsheets).
3.  Inject Compliance Disclaimers (Hard Rule).
**Output:** `{script_text: "...", compliance_flags: true}`.

---

## 5. UX Specifications (Responsive Behavior)

### A. Global "Dora" Assistant
* **Design:** Floating "Pill" (Bottom Center).
* **Behavior:**
    * *Idle:* Shows context hint ("Ask about Stable Income fees...").
    * *Active:* Expands to chat sheet (Half-height on iPad, Sidebar on Laptop).

### B. Portfolio Builder
* **Laptop View:** **"Car Configurator" (3-Column)**.
    * Left: Inputs (Real-time).
    * Center: 3x3 Grid (Selection).
    * Right: Cart (Result).
* **iPad View:** **"Wizard" (Step-by-Step)**.
    * Screen 1: Inputs -> Next.
    * Screen 2: Grid Selection -> Next.
    * Screen 3: Final Review.

### C. Next Best Actions
* **Laptop View:** **"Masonry Grid"**.
    * View multiple opportunities at once. Filter by type.
* **iPad View:** **"Tinder Card"**.
    * Focus on one client at a time. Swipe Left (Snooze), Swipe Right (Act).

---

## 6. Security & Compliance
1.  **PII Masking:** Client AUM and ID must be masked in "Demo Mode" (Presentation View).
2.  **Audit Trail:** All "Accepted" NBA actions are logged to CRM.
3.  **Disclaimer Injection:** The `pitch/generate` endpoint must append the standard PH disclaimer block.

Markdown End

import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go
import time

# --- 1. APP CONFIGURATION & STYLE INJECTION ---
st.set_page_config(
    page_title="Manulife iFunds Advisor (Pilot)",
    page_icon="🟢",
    layout="wide",
    initial_sidebar_state="collapsed" # iPad-like feel
)

# Consumer-Grade CSS (Glassmorphism + Animations)
st.markdown("""
<style>
    /* Global Reset */
    .block-container { padding-top: 1rem; padding-bottom: 6rem; }
    
    /* Glass Cards */
    .glass-card {
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid #E2E8F0;
        border-radius: 24px;
        padding: 24px;
        box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.08);
        transition: transform 0.2s;
    }
    .glass-card:hover { transform: translateY(-2px); }
    
    /* Typography */
    h1, h2, h3 { font-family: 'Helvetica Neue', sans-serif; letter-spacing: -0.5px; }
    .stat-value { font-size: 28px; font-weight: 800; color: #0F172A; }
    .stat-label { font-size: 12px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: 1px; }
    
    /* Custom Wizard Steps */
    .step-indicator { padding: 10px; border-bottom: 3px solid #E2E8F0; color: #94A3B8; font-weight: 600; text-align: center; }
    .step-active { border-bottom: 3px solid #10B981; color: #10B981; }
    
    /* Floating Dora Pill */
    .dora-float {
        position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
        background: white; padding: 12px 24px; border-radius: 50px;
        box-shadow: 0 20px 50px rgba(0,0,0,0.15); border: 1px solid rgba(255,255,255,0.5);
        display: flex; align-items: center; gap: 12px; z-index: 9999;
    }
    
    /* Hide Streamlit Elements */
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}
</style>
""", unsafe_allow_html=True)

# --- 2. DATA SIMULATION LAYER ---

def init_session_state():
    # A. The "Tinder" Deck (Queue of Opportunities)
    if 'nba_queue' not in st.session_state:
        st.session_state['nba_queue'] = [
            {
                "id": 101, "name": "Maria Santos", "tier": "Platinum", "aum": "₱5.2M", 
                "risk": 95, "type": "🔥 High Churn Risk", 
                "trigger": "Logged in 4x yesterday. Viewed 'Withdrawal Forms'.",
                "insight": "Portfolio is drifting (-12%) due to cash drag. Propose Stable Income Fund."
            },
            {
                "id": 102, "name": "Joseph Tan", "tier": "Gold", "aum": "₱8.4M", 
                "risk": 82, "type": "🟢 Upsell Opportunity", 
                "trigger": "Viewed 'Global Clean Energy' fund 3x on mobile.",
                "insight": "Client interest in ESG. Portfolio has 15% excess cash."
            },
            {
                "id": 103, "name": "David Chen", "tier": "Silver", "aum": "₱2.1M", 
                "risk": 60, "type": "🟡 Rebalance Due", 
                "trigger": "Equity exposure exceeded target by 10%.",
                "insight": "Lock in recent Tech gains and rotate into Bonds."
            }
        ]
    
    # B. Wizard State (Builder)
    if 'builder_step' not in st.session_state: st.session_state['builder_step'] = 1
    if 'builder_inputs' not in st.session_state: 
        st.session_state['builder_inputs'] = {"risk": 3, "horizon": "Medium", "esg": False}
    
    # C. Active Client Context
    if 'active_client' not in st.session_state: st.session_state['active_client'] = None

init_session_state()

# --- 3. HELPER FUNCTIONS ---

def render_fitness_rings(drift_pct=12):
    """Generates the Nested Donut Chart (Apple Fitness Style)"""
    # Outer Ring = Actual, Inner Ring = Target
    labels = ["Target", "Actual", "Equity", "Bonds", "Cash", "Equity ", "Bonds ", "Cash "]
    parents = ["", "", "Target", "Target", "Target", "Actual", "Actual", "Actual"]
    
    # Logic: If drift is high, show "Cash" as the culprit in Actual
    values = [100, 100, 50, 40, 10, 40, 30, 30] # Actual has 30% Cash (High)
    colors = ["#FFFFFF", "#FFFFFF", "#E2E8F0", "#CBD5E1", "#F1F5F9", "#10B981", "#34D399", "#EF4444"] # Red for Cash Drag
    
    fig = go.Figure(go.Sunburst(
        labels=labels, parents=parents, values=values,
        branchvalues="total", hoverinfo="label+value+percent parent",
        marker=dict(colors=colors, line=dict(width=2, color='white'))
    ))
    fig.update_layout(margin=dict(t=0, l=0, r=0, b=0), height=300)
    return fig

def render_projection_chart(risk_level):
    """Dynamic Chart updated by Slider"""
    years = [2024, 2025, 2026, 2027, 2028]
    # Simple logic: Higher risk = steeper curve but more variance
    base_growth = 1.05 + (risk_level * 0.01) # 1.06 to 1.10
    
    current = [100 * (1.04 ** i) for i in range(5)]
    proposed = [100 * (base_growth ** i) for i in range(5)]
    
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=years, y=current, name='Current Portfolio', line=dict(color='#94A3B8', dash='dot')))
    fig.add_trace(go.Scatter(x=years, y=proposed, name='Proposed Strategy', line=dict(color='#10B981', width=4), fill='tonexty', fillcolor='rgba(16, 185, 129, 0.1)'))
    fig.update_layout(
        title="Wealth Projection (5 Years)", 
        height=300, 
        paper_bgcolor='rgba(0,0,0,0)', 
        plot_bgcolor='rgba(0,0,0,0)',
        margin=dict(l=20, r=20, t=40, b=20),
        legend=dict(orientation="h", y=1.1)
    )
    return fig

# --- 4. PAGE CONTROLLERS ---

def page_nba():
    st.markdown("## 🔥 Next Best Actions (Queue)")
    
    queue = st.session_state['nba_queue']
    
    if len(queue) == 0:
        st.success("🎉 All caught up! No urgent actions.")
        if st.button("Reset Demo Queue"):
            st.session_state.pop('nba_queue')
            st.rerun()
        return

    # Get top card
    card = queue[0]
    
    # THE CARD UI (Centered)
    c1, c2, c3 = st.columns([1, 2, 1])
    with c2:
        # Visual Container
        st.markdown(f"""
        <div class="glass-card" style="text-align: center; border-top: 5px solid {'#EF4444' if 'Risk' in card['type'] else '#10B981'};">
            <div style="margin-bottom: 15px;">
                <span style="background: #F1F5F9; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; color: #475569;">
                    {card['tier']} • {card['aum']}
                </span>
            </div>
            <h2 style="margin: 0; font-size: 32px;">{card['name']}</h2>
            <h4 style="color: {'#DC2626' if 'Risk' in card['type'] else '#059669'}; margin-top: 5px;">{card['type']}</h4>
            <hr style="margin: 20px 0; border-color: #F1F5F9;">
            <div style="text-align: left; background: #F8FAFC; padding: 15px; border-radius: 12px;">
                <p style="margin:0; font-weight: 600; font-size: 14px; color: #64748B;">THE TRIGGER</p>
                <p style="margin:5px 0 0 0; font-size: 16px;">"{card['trigger']}"</p>
            </div>
            <div style="text-align: left; margin-top: 15px;">
                <p style="margin:0; font-weight: 600; font-size: 14px; color: #64748B;">AI SUGGESTION</p>
                <p style="margin:5px 0 0 0; font-size: 16px;">{card['insight']}</p>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        # Swipe Actions (Buttons simulating gestures)
        b_col1, b_col2 = st.columns(2)
        if b_col1.button("💤 Snooze (Swipe Left)", use_container_width=True):
            st.session_state['nba_queue'].pop(0) # Remove from queue
            st.toast("Snoozed for 7 days", icon="💤")
            time.sleep(0.5)
            st.rerun()
            
        if b_col2.button("✅ Accept (Swipe Right)", type="primary", use_container_width=True):
            st.session_state['active_client'] = card
            st.session_state['nba_queue'].pop(0)
            st.toast("Client Context Loaded", icon="🚀")
            time.sleep(0.5)
            # Auto-navigate to Health
            st.session_state['view_mode'] = 'Health'
            st.rerun()

def page_health():
    client = st.session_state['active_client']
    name = client['name'] if client else "Select a Client from NBA"
    
    st.markdown(f"## ❤️ Portfolio Health: {name}")
    
    if not client:
        st.warning("Please select a client from the 'Actions' tab first.")
        return

    col_rings, col_drift = st.columns([1, 1])
    
    with col_rings:
        st.markdown('<div class="glass-card">', unsafe_allow_html=True)
        st.markdown("### Allocation vs Target")
        st.plotly_chart(render_fitness_rings(), use_container_width=True)
        st.markdown("</div>", unsafe_allow_html=True)
        
    with col_drift:
        st.markdown('<div class="glass-card">', unsafe_allow_html=True)
        st.markdown("### 📉 Drift Analysis")
        
        # Custom HTML Bars for "Consumer Density" look
        st.markdown("""
        <div style="margin-bottom: 20px;">
            <div style="display:flex; justify-content:space-between; margin-bottom: 5px;">
                <span style="font-weight:600;">US Tech (Growth)</span>
                <span style="color:#EF4444; font-weight:bold;">Overweight +15%</span>
            </div>
            <div style="width:100%; height:8px; background:#F1F5F9; border-radius:4px;">
                <div style="width:85%; height:100%; background:#EF4444; border-radius:4px;"></div>
            </div>
        </div>
        
        <div style="margin-bottom: 20px;">
            <div style="display:flex; justify-content:space-between; margin-bottom: 5px;">
                <span style="font-weight:600;">Global Bonds</span>
                <span style="color:#F59E0B; font-weight:bold;">Underweight -10%</span>
            </div>
            <div style="width:100%; height:8px; background:#F1F5F9; border-radius:4px;">
                <div style="width:20%; height:100%; background:#F59E0B; border-radius:4px;"></div>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        st.info("💡 **AI Insight:** Reducing 'US Tech' exposure and moving to 'Global Bonds' yields +4% efficiency.")
        
        if st.button("Fix in Builder ➡️", type="primary"):
            st.session_state['view_mode'] = 'Builder'
            st.rerun()
        st.markdown("</div>", unsafe_allow_html=True)

def page_builder():
    st.markdown("## 🏗️ Portfolio Configurator (MAST)")
    
    # WIZARD PROGRESS
    step = st.session_state['builder_step']
    c1, c2, c3 = st.columns(3)
    c1.markdown(f"<div class='step-indicator {'step-active' if step==1 else ''}'>1. Profile</div>", unsafe_allow_html=True)
    c2.markdown(f"<div class='step-indicator {'step-active' if step==2 else ''}'>2. Strategy</div>", unsafe_allow_html=True)
    c3.markdown(f"<div class='step-indicator {'step-active' if step==3 else ''}'>3. Review</div>", unsafe_allow_html=True)
    
    st.markdown("<br>", unsafe_allow_html=True)
    
    # STEP 1: INPUTS
    if step == 1:
        with st.container():
            col_in, col_viz = st.columns([1, 2])
            with col_in:
                st.markdown("### Client Parameters")
                risk = st.slider("Risk Tolerance (1-5)", 1, 5, st.session_state['builder_inputs']['risk'])
                horizon = st.select_slider("Horizon", options=["Short", "Medium", "Long"], value=st.session_state['builder_inputs']['horizon'])
                esg = st.toggle("ESG Mandate", value=st.session_state['builder_inputs']['esg'])
                
                # Save state
                st.session_state['builder_inputs']['risk'] = risk
                st.session_state['builder_inputs']['horizon'] = horizon
                st.session_state['builder_inputs']['esg'] = esg
                
                if st.button("Find Strategy ➡️", type="primary"):
                    st.session_state['builder_step'] = 2
                    st.rerun()
            
            with col_viz:
                # Real-time update chart
                st.plotly_chart(render_projection_chart(risk), use_container_width=True)

    # STEP 2: GRID SELECTION
    elif step == 2:
        st.markdown("### Select Model Portfolio")
        
        # Simulating the 3x3 Grid with Columns
        row1 = st.columns(3)
        # Tile 1
        with row1[0]:
            st.info("Model 1 (Conservative)")
        # Tile 2
        with row1[1]:
            st.info("Model 2 (Yield)")
        # Tile 3
        with row1[2]:
            st.info("Model 3 (Balanced)")
            
        st.markdown("#### Recommended for You:")
        # The Hero Card
        st.markdown("""
        <div class="glass-card" style="border: 2px solid #10B981; background: #ECFDF5;">
            <div style="display:flex; justify-content:space-between;">
                <h3>🏆 Model 5: Balanced Income</h3>
                <span style="background:#10B981; color:white; padding:2px 10px; border-radius:10px; font-size:12px;">98% Match</span>
            </div>
            <p>Perfect for 'Moderate' risk and 'Medium' horizon. Heavy on Stable Income fund.</p>
        </div>
        """, unsafe_allow_html=True)
        
        c_back, c_next = st.columns([1, 4])
        if c_back.button("⬅️ Back"):
            st.session_state['builder_step'] = 1
            st.rerun()
        if c_next.button("Select Model 5 ➡️", type="primary"):
            st.session_state['builder_step'] = 3
            st.rerun()

    # STEP 3: CART REVIEW
    elif step == 3:
        st.markdown("### 🛒 Proposed Allocation")
        
        # Split layout
        c_list, c_action = st.columns([2, 1])
        
        with c_list:
            st.markdown('<div class="glass-card">', unsafe_allow_html=True)
            # Item 1
            st.markdown("**1. Manulife Stable Income** (50%)")
            st.caption("Yield Generator • 0.85% Fee")
            st.progress(50)
            # Item 2
            st.markdown("**2. Global REIT Fund** (30%)")
            st.caption("Inflation Hedge • 1.10% Fee")
            st.progress(30)
            # Item 3
            st.markdown("**3. Money Market** (20%)")
            st.caption("Liquidity • 0.25% Fee")
            st.progress(20)
            st.markdown('</div>', unsafe_allow_html=True)
            
        with c_action:
            st.success("✅ Risk aligned")
            st.success("✅ Cash drag resolved")
            if st.button("Generate Pitch 🚀", type="primary", use_container_width=True):
                st.session_state['view_mode'] = 'Pitch'
                st.rerun()
            if st.button("Start Over"):
                st.session_state['builder_step'] = 1
                st.rerun()

def page_pitch():
    st.markdown("## 🎤 Pitch & Pre-Meeting")
    
    # Toggle View Logic
    mode = st.radio("View Mode", ["📝 Edit Script", "📄 Preview PDF"], horizontal=True, label_visibility="collapsed")
    
    st.markdown("<br>", unsafe_allow_html=True)
    
    if mode == "📝 Edit Script":
        c1, c2 = st.columns([2, 1])
        with c1:
            st.markdown("### Opening Script (AI Generated)")
            text_val = st.text_area("Edit text...", height=150, value="Hi Maria,\n\nI noticed you have significant cash sitting in your account earning low interest. Given the current inflation, I recommend we move this into our Stable Income Strategy.")
            
            st.markdown("### Data Snapshot")
            st.info("drag_and_drop_chart_widget.png (Placeholder)")
            
        with c2:
            st.markdown("### 🔒 Compliance")
            st.warning("Disclaimer: Past performance is not indicative of future results.")
            st.warning("Disclaimer: Funds are not PDIC insured.")
            
    else:
        # Preview Mode
        st.markdown('<div class="glass-card" style="min-height: 500px; background: white;">', unsafe_allow_html=True)
        st.markdown("<h1 style='text-align:center; color:#064E3B;'>Manulife Investment Proposal</h1>", unsafe_allow_html=True)
        st.markdown("<hr>", unsafe_allow_html=True)
        st.markdown("### Executive Summary")
        st.write("Based on our analysis, your current portfolio is drifting 12% from target. We propose the following rebalancing...")
        st.markdown("### Proposed Allocation")
        st.plotly_chart(render_fitness_rings(), use_container_width=True)
        st.markdown('</div>', unsafe_allow_html=True)
        
        st.button("📤 Send to Client via Email", type="primary", use_container_width=True)

# --- 5. MAIN APP ROUTER ---

# Use Tabs for Navigation (Simulating iPad Bottom Bar)
if 'view_mode' not in st.session_state: st.session_state['view_mode'] = 'Actions'

# Custom Tab Logic to support programmatic navigation
tabs = ["Actions", "Health", "Builder", "Pitch"]
# We use a selectbox logic hidden or just standard tabs. 
# For true "App" feel, standard tabs are best in Streamlit.
active_tab = st.tabs(["🔥 Actions", "❤️ Health", "🏗️ Builder", "🎤 Pitch"])

with active_tab[0]:
    page_nba()

with active_tab[1]:
    page_health()

with active_tab[2]:
    page_builder()

with active_tab[3]:
    page_pitch()

# --- 6. DORA OVERLAY (Global) ---
st.markdown("""
<div class="dora-float">
    <div style="width: 10px; height: 10px; background: #10B981; border-radius: 50%; box-shadow: 0 0 10px #10B981;"></div>
    <span style="font-weight: 500; color: #334155;">Ask Dora about funds...</span>
    <span style="color: #CBD5E1;">|</span>
    <span style="font-size: 18px;">🎙️</span>
</div>
""", unsafe_allow_html=True)