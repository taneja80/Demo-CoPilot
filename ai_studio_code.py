import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go
import plotly.express as px
import datetime

# --- 1. CONFIGURATION & STYLING ---
st.set_page_config(
    page_title="Manulife iFunds Advisor",
    page_icon="🟢",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Manulife Brand Colors & Custom CSS
st.markdown("""
<style>
    /* Main Background */
    .stApp { background-color: #F8FAFC; }
    
    /* Card Styling */
    div.stMetric, div.css-1r6slb0 {
        background-color: white;
        padding: 15px;
        border-radius: 12px;
        border: 1px solid #E2E8F0;
        box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    
    /* Sidebar */
    [data-testid="stSidebar"] {
        background-color: #064E3B; /* Deep Manulife Green */
    }
    [data-testid="stSidebar"] * {
        color: #ECFDF5 !important;
    }
    
    /* Buttons */
    .stButton>button {
        border-radius: 8px;
        font-weight: 600;
        border: none;
        transition: all 0.2s;
    }
    .stButton>button:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }
    
    /* Custom Classes for Logic Highlighting */
    .highlight-green { color: #059669; font-weight: bold; }
    .highlight-red { color: #DC2626; font-weight: bold; }
</style>
""", unsafe_allow_html=True)

# --- 2. SESSION STATE ---
if 'view' not in st.session_state:
    st.session_state['view'] = 'Dashboard'
if 'client' not in st.session_state:
    st.session_state['client'] = {
        "name": "Maria Santos",
        "tier": "Platinum",
        "aum": 5200000,
        "risk": "Moderate",
        "horizon": "Medium"
    }

# --- 3. MOCK DATA ENGINES ---
def get_historical_perf():
    dates = pd.date_range(start='2022-01-01', periods=36, freq='ME')
    # Simulate a drag on current portfolio due to cash
    current = np.cumprod(1 + np.random.normal(0.002, 0.01, 36)) * 100
    benchmark = np.cumprod(1 + np.random.normal(0.005, 0.015, 36)) * 100
    mast_model = np.cumprod(1 + np.random.normal(0.006, 0.012, 36)) * 100
    return pd.DataFrame({'Date': dates, 'Current Portfolio': current, 'Benchmark': benchmark, 'MAST Model': mast_model})

# --- 4. NAVIGATION SIDEBAR ---
with st.sidebar:
    st.title("🟢 iFunds Advisor")
    st.caption("v1.2 Pilot | User: Abhishek")
    st.markdown("---")
    
    # Navigation
    if st.button("🏠 Dashboard (NBA)", use_container_width=True): st.session_state['view'] = 'Dashboard'
    if st.button("🏥 Portfolio Health", use_container_width=True): st.session_state['view'] = 'Health'
    if st.button("🏗️ Portfolio Builder", use_container_width=True): st.session_state['view'] = 'Builder'
    if st.button("📝 Pitch Prep", use_container_width=True): st.session_state['view'] = 'Pitch'
    
    st.markdown("---")
    # Persistent Client Context
    st.caption("ACTIVE CLIENT CONTEXT")
    c = st.session_state['client']
    st.info(f"""
    **{c['name']}** ({c['tier']})
    *   **AUM:** ₱{c['aum']:,.0f}
    *   **Risk:** {c['risk']}
    *   **Horizon:** {c['horizon']}
    *   **Last Contact:** 14 days ago
    """)
    
    # DORA
    with st.expander("🤖 Ask DORA (AI)"):
        q = st.text_input("Research Query", placeholder="Ex: Stable Income vs Bond Fund...")
        if q:
            st.markdown(f"**DORA:** found 2 factsheets matching '{q}'. \n\n*Source: SharePoint Content Hub*")

# --- 5. VIEW CONTROLLERS ---

def render_dashboard():
    st.subheader("🚀 Command Center")
    
    # KPI Strip
    c1, c2, c3 = st.columns(3)
    c1.metric("Total AUM", "₱450.5M", "+2.1% YTD")
    c2.metric("At-Risk Clients", "3", "High Urgency", delta_color="inverse")
    c3.metric("Pipeline Opps", "₱12.5M", "5 Active")
    
    st.markdown("### 📋 Next Best Actions (Prioritized)")
    
    # NBA Card 1: Maria (Churn Risk)
    with st.container():
        col_av, col_txt, col_act = st.columns([1, 4, 2])
        with col_av:
            st.image("https://ui-avatars.com/api/?name=Maria+Santos&background=ef4444&color=fff&size=128", width=80)
        with col_txt:
            st.markdown(f"#### 1. {st.session_state['client']['name']} <span style='color:#DC2626; background:#FEF2F2; padding:2px 8px; border-radius:10px; font-size:0.8em'>Churn Risk (95/100)</span>", unsafe_allow_html=True)
            st.markdown("*Trigger: Withdrawal of ₱500k detected yesterday.*")
            st.info("💡 **AI Insight:** Withdrawal leaves portfolio 15% underweight in Fixed Income. Recommending 'Stable Income' to lock in 5% yield.")
        with col_act:
            if st.button("📞 Call (View Script)", key="btn_call"):
                st.session_state['view'] = 'Pitch'
                st.rerun()
            st.button("📧 Draft Email", key="btn_mail")
            
    st.markdown("---")
    
    # NBA Card 2: Joseph (Upsell)
    with st.container():
        col_av, col_txt, col_act = st.columns([1, 4, 2])
        with col_av:
            st.image("https://ui-avatars.com/api/?name=Joseph+Tan&background=10b981&color=fff&size=128", width=80)
        with col_txt:
            st.markdown("#### 2. Joseph Tan <span style='color:#059669; background:#ECFDF5; padding:2px 8px; border-radius:10px; font-size:0.8em'>Upsell Opp (82/100)</span>", unsafe_allow_html=True)
            st.markdown("*Trigger: Viewed 'Global Clean Energy' fund 4x.*")
            st.info("💡 **AI Insight:** Client has excess cash (20%). Propose 'Manulife Global Thematic Fund' to capture growth interest.")
        with col_act:
            st.button("🏗️ Build Proposal", key="btn_build")


def render_health():
    st.subheader(f"🏥 Diagnostic: {st.session_state['client']['name']}")
    
    # 1. Charting
    st.markdown("##### 📉 Performance Gap Analysis")
    df = get_historical_perf()
    fig = px.line(df, x='Date', y=['Current Portfolio', 'Benchmark'], 
                  color_discrete_map={'Current Portfolio': '#EF4444', 'Benchmark': '#64748B'})
    fig.update_layout(height=300, margin=dict(l=0, r=0, t=0, b=0), legend=dict(orientation="h", y=1.1))
    st.plotly_chart(fig, use_container_width=True)
    
    # 2. The "Why" (Root Cause)
    st.markdown("---")
    st.subheader("🧐 Why is the portfolio underperforming?")
    
    c1, c2 = st.columns(2)
    with c1:
        st.error("""
        **❌ Root Cause: Cash Drag**
        *   **Fact:** Client holds 60% in Money Market.
        *   **Analysis:** Cash yields (3.2%) are failing to beat the Benchmark (5.4%) in this rally.
        *   **Impact:** -2.2% annual drag.
        """)
    with c2:
        st.warning("""
        **⚠️ Root Cause: Sector Concentration**
        *   **Fact:** Equity portion is 90% US Tech.
        *   **Analysis:** Lack of diversification into Real Estate or Healthcare increased volatility.
        *   **Risk:** Sharpe Ratio is 0.85 (Inefficient).
        """)
        
    st.markdown("##### 📊 Risk Metrics")
    m1, m2, m3, m4 = st.columns(4)
    m1.metric("Sharpe Ratio", "0.85", "-0.6 vs Bmk")
    m2.metric("Yield", "3.2%", "-2.2% vs Bmk")
    m3.metric("Volatility", "12.5%", "High")
    m4.metric("Max Drawdown", "-4.1%", "Good")

    if st.button("➡️ Resolve Issues in Builder", type="primary", use_container_width=True):
        st.session_state['view'] = 'Builder'
        st.rerun()


def render_builder():
    st.subheader("🏗️ Dynamic Portfolio Architect (MAST)")
    
    # --- STEP 1: MAST STRATEGY ---
    with st.expander("Step 1: Select Strategy (House View)", expanded=True):
        c1, c2 = st.columns([1, 2])
        with c1:
            risk = st.select_slider("Risk Profile", ["Conservative", "Moderate", "Aggressive"], value="Moderate")
            horizon = st.select_slider("Horizon", ["Short", "Medium", "Long"], value="Medium")
        with c2:
            st.caption("Recommended Strategy (Based on MAST 3x3 Grid)")
            st.success("✅ **Option 5: Balanced Income Generator**")
            st.markdown("""
            **🏛️ MAST Thesis:** "We believe inflation is peaking. This strategy locks in high yields (Bonds/REITs) while maintaining moderate growth exposure."
            """)
            
    # --- STEP 2: FLEX EDITOR ---
    st.markdown("---")
    st.subheader("Step 2: Customize & Fund")
    
    funding_mode = st.radio("Implementation Mode:", ["🔄 Rebalance Existing (₱5.2M)", "💰 Invest New Money Only"], horizontal=True)
    
    c_edit, c_rationale = st.columns([1.5, 1])
    
    with c_edit:
        st.markdown("**Allocation Weights**")
        w_mm = st.number_input("Manulife Money Market (Liquidity)", 0, 100, 40, 5)
        w_si = st.number_input("Manulife Stable Income (Yield)", 0, 100, 40, 5)
        w_sat = st.number_input("Satellite: Global REITs (Inflation Hedge)", 0, 100, 20, 5)
        
        total = w_mm + w_si + w_sat
        if total == 100:
            st.progress(100, text="Total: 100% (Perfect)")
        else:
            st.progress(min(total, 100), text=f"Total: {total}% (Target 100%)")
            st.error("Allocation must sum to 100%")

    with c_rationale:
        st.info(f"""
        **💡 Why these funds?**
        1.  **Stable Income ({w_si}%):** The 'Engine'. Provides monthly payout.
        2.  **Global REITs ({w_sat}%):** Added to protect purchasing power against inflation.
        3.  **Money Market ({w_mm}%):** Kept for near-term liquidity needs.
        """)

    # --- STEP 3: IMPACT & STRESS TEST ---
    st.markdown("---")
    st.subheader("Step 3: Impact Analysis")
    
    tab1, tab2 = st.tabs(["🔮 Projected Impact", "📉 Stress Test"])
    
    with tab1:
        col_metrics, col_chart = st.columns(2)
        with col_metrics:
            st.markdown("#### Before vs. After")
            st.markdown(f"""
            | Metric | Current | **Proposed** |
            |---|---|---|
            | **Yield** | 3.2% | **5.1%** 🟢 |
            | **Sharpe** | 0.85 | **1.35** 🟢 |
            | **Fees** | 1.10% | **0.98%** 🟢 |
            """)
            if funding_mode == "💰 Invest New Money Only":
                amount = st.number_input("New Investment", value=500000, step=10000)
                st.caption(f"Buy Order: ₱{amount * (w_mm/100):,.0f} MM | ₱{amount * (w_si/100):,.0f} SI | ₱{amount * (w_sat/100):,.0f} REIT")
        
        with col_chart:
            # Mock projection
            st.bar_chart({"Current": 3.2, "Proposed": 5.1})
            st.caption("Projected Annual Yield (%)")

    with tab2:
        event = st.selectbox("Simulate Historical Event:", ["2022 Inflation Spike", "2020 Covid Crash"])
        st.info(f"During the **{event}**, the Proposed Portfolio would have experienced **30% less drawdown** than the Current Portfolio due to the Defensive Yield buffer.")
        
    if total == 100:
        if st.button("➡️ Finalize & Prep Pitch", type="primary"):
            st.session_state['view'] = 'Pitch'
            st.rerun()


def render_pitch():
    st.subheader("📝 Pitch Creator")
    
    c1, c2 = st.columns(2)
    
    with c1:
        st.markdown("#### ✍️ AI Script (Compliance Checked)")
        script = st.text_area("Opening Rationale", height=200, value="Hi Maria, I reviewed your portfolio against Manulife's latest House View.\n\nCurrently, your heavy cash position (60%) is earning 3.2%, but inflation is running higher. \n\nI recommend we deploy that cash into our 'Stable Income' strategy. This targets a 5.1% yield while keeping risk low. This switch could add approx ₱100k/year in income.")
        
        st.markdown("**Compliance Guardrails**")
        st.caption("🔒 Disclaimer: 'Historical performance is not indicative of future results.' (Locked)")
        st.caption("🔒 Disclaimer: 'Funds are not insured by PDIC.' (Locked)")
        
        with st.expander("🎤 Roleplay Rehearsal (Interactive)"):
            st.markdown("**Advisor:** *Reads script above...*")
            st.markdown("**AI (Maria):** 'But I'm worried about locking up my money. What if I need it?'")
            st.info("💡 **Tip:** Remind her that the Stable Income Fund has daily liquidity, just like her Money Market fund.")

    with c2:
        st.markdown("#### 📄 Live Preview (PDF)")
        st.image("https://via.placeholder.com/400x500.png?text=Manulife+Proposal+PDF\n\nPage+1:+Portfolio+Drift\nPage+2:+Recommendation\nPage+3:+Fund+Factsheets", use_container_width=True)
        
        st.button("📤 Send Email to Maria", type="primary", use_container_width=True)
        st.button("💾 Save to Salesforce", use_container_width=True)

# --- 6. ROUTER ---
if st.session_state['view'] == 'Dashboard': render_dashboard()
elif st.session_state['view'] == 'Health': render_health()
elif st.session_state['view'] == 'Builder': render_builder()
elif st.session_state['view'] == 'Pitch': render_pitch()