import React from "react";
import "@/style/AIRiskScore.css";
import {
  TrendingUp,
  FileText,
  AlertTriangle,
  Brain,
  ShieldAlert,
  ListChecks
} from "lucide-react";

export default function AIRiskScoreTab(
  task
) {
  console.log("task AIRiskScoreTab is ", task)
  const variables = Object.fromEntries(
    task.task.processVariables?.map(v => [v.name, v.value]) || []
  );
  console.log("variables is ", variables)
  const creditScoreAssessment = variables.creditScoreAssessment
  console.log("creditScoreAssessment is ", variables.creditScoreAssessment)
  const scorecard = creditScoreAssessment?.scorecard;
  console.log("scorecard is ", scorecard)

  // Add to your state declarations
  const scorecardData = {
    capital: scorecard?.score_card_capital || 0,
    riskband: scorecard?.score_card_risk_band,
    character: scorecard?.score_card_character || 0,
    capacity: scorecard?.score_card_capacity || 0,
    collateral: scorecard?.score_card_collateral || 0,
    conditions: scorecard?.score_card_conditions || 0,
    composite: scorecard?.score_card_composite_score || 0,
  };

  const weights = {
    character: 40, capacity: 25, collateral: 20, capital: 7.5, conditions: 7.5
  };

  const handlePillarChange = (pillar, value) => {
    setPillarScores(prev => ({ ...prev, [pillar]: parseFloat(value) || 0 }));
  };

  const calculateWeighted = (pillar) => (scorecardData[pillar] * weights[pillar]).toFixed(2);

  const million = (num) => (num / 1_000_000).toFixed(1) + "M";

  const compositeScore = Object.keys(weights)
    .reduce((acc, key) => acc + (scorecardData[key] * weights[key]), 0)
    .toFixed(2);
  function ExplainItem({ color, label, text }) {
    return (
      <div className="exp-item">
        <div className={`dot ${color}`} />
        <div className="exp-text">
          <span className="exp-label">{label}</span>{" "}
          <span className="exp-desc">{text}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="ai-container">

      {/* LEFT */}
      <div className="ai-left">

        {/* SCORECARD */}
        <div className="card">
          <div className="ch">
            <span className="ct" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <TrendingUp size={16} />Credit Scorecard Result</span>
            <div className="hdr-tags">
              <span className="b bN">🔒 Read only — engine output</span>
              <span className="b bP">AI-assisted scoring</span>
            </div>
          </div>

          <div className="cb">

            <div className="alt alt-i">
              🔒 Scores are auto-populated by TeraCMS Credit Scoring Engine.
            </div>

            <div className="score-top">

              {/* RING */}
              <div className="ring">
                {/* <svg viewBox="0 0 88 88">
                  <circle cx="44" cy="44" r="37" className="ring-bg" />
                  <circle
                    cx="44"
                    cy="44"
                    r="37"
                    className="ring-fill"
                    strokeDasharray="232"
                    strokeDashoffset="76"
                  />
                </svg> */}

                <div className="rl">
                  <div className="rn">{scorecardData.composite}</div>
                  <div className="rb amber">MODERATE</div>
                </div>
              </div>

              {/* TEXT */}
              <div className="score-text">
                <div className="score-title amber">Moderate Risk Profile</div>
                <div className="score-desc">
                  Conditionally eligible for approval. Strong collateral partially offsets risk.
                </div>

                <div className="tags">
                  <span className="tag amber">Risk Band: {scorecardData.riskband}</span>
                  <span className="tag blue">Eligible: {variables.product_type}</span>
                </div>
              </div>

            </div>

            {/* SCORE GRID */}
            <div className="score-grid">

              <ScoreItem name="Character" value={scorecardData.character} color="blue" weight={weights.character} />
              <ScoreItem name="Capacity" value={scorecardData.capacity} color="green" weight={weights.capacity} />
              <ScoreItem name="Capital" value={scorecardData.capital} color="blue" weight={weights.capital} />
              <ScoreItem name="Collateral" value={scorecardData.collateral} color="green" weight={weights.collateral} />
              <ScoreItem name="Conditions" value={scorecardData.conditions} color="amber" weight={weights.conditions} />

            </div>

          </div>
        </div>

        {/* EXPLAINABILITY */}
        <div className="card">
          <div className="ch">
            <span className="ct" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <FileText size={16} />Score Explainability</span>
            <span className="b bN">Why each C scored as it did</span>
          </div>

          <div className="cb0">

            <ExplainItem
              color="blue"
              label={`Character — ${scorecardData.character}/100:`}
              text={`Metropol ${creditScoreAssessment.riskScore.score}/${creditScoreAssessment.riskScore.maxScore}, no adverse listings, ${variables.years_of_Business} years continuous operation, directors no NPL history at DIB. Deduction: one dishonoured cheque Feb 2025 (self-cured 21 days). Business reputation verified in sector.`}
            />

            <ExplainItem
              color="green"
              label={`capacity — ${scorecardData.capacity}/100:`}
              text={`NOI KES ${million(variables.monthly_net_income)}/month (cash-based, 12m analysis). DSR ${variables.deb_service_ratio} on NOI — within 40% cap. Revenue trend +14% YoY positive. Score tempered by single off-taker concentration (60% revenue from one buyer).`}
            />

            <ExplainItem
              color="blue"
              label={`capital — ${scorecardData.capital}/100:`}
              text="Director equity injection KES 15M (25% of facility). Audited net assets KES 82M FY2025. Gearing ratio 1.1x — acceptable for sector."
            />

            <ExplainItem
              color="green"
              label={`collateral — ${scorecardData.collateral}/100:`}
              text="Freehold land LR/MKS/4572, FSV KES 91.2M vs KES 60M exposure = 1.52x. Clear title, no encumbrances. Charge not yet registered — flagged as condition precedent."
            />

            <ExplainItem
              color="amber"
              label={`conditions — ${scorecardData.conditions}/100:`}
              text="Agro-processing sector facing input cost pressures H1 2026. Single off-taker revenue concentration is systemic risk. Wakala asset specialised — limited secondary market."
            />

          </div>
        </div>

      </div>

      {/* RIGHT */}
      <div className="ai-right">

        {/* FLAGS */}
        <div className="card">
          <div className="ch">
            <span className="ct" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <AlertTriangle size={16} /> AI Risk Flags</span>
            <span className="b bP">Powered by AI</span>
          </div>

          <div className="cb">

            <div className="rf-grid">

              <div className="rf-card rf-amber">
                <div className="rf-pri">Medium flag</div>
                <div className="rf-t">Single off-taker concentration</div>
                <div className="rf-b">60% revenue from one client</div>
              </div>

              <div className="rf-card rf-amber">
                <div className="rf-pri">Medium flag</div>
                <div className="rf-t">Undisclosed obligations</div>
                <div className="rf-b">KES 7.7M not declared</div>
              </div>

              <div className="rf-card rf-green">
                <div className="rf-pri">Positive indicator</div>
                <div className="rf-t">Revenue growth trajectory</div>
                <div className="rf-b">+14% YoY growth</div>
              </div>

            </div>

          </div>
        </div>

        {/* AI ANALYSIS DETAILS */}
        <div className="card">

          <div className="ch">
            <span className="ct" style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Brain size={16} /> AI Analysis Details</span>
            <span className="b bP">Powered by AI</span>
          </div>

          <div className="cb">

            {/* SUMMARY */}
            <div className="ai-summary-box">
              Patel Agro Industries Ltd presents a moderately creditworthy exposure.
              Revenue is stable with a clear upward trend (+14% YoY).
            </div>

            {/* KEY RISKS */}
            <div className="ai-sec">
              <div className="ai-sec-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <ShieldAlert size={14} />Key Risks</div>
              <ul>
                <li>Single off-taker revenue concentration</li>
                <li>External obligations not declared</li>
                <li>Wakala asset specialised</li>
              </ul>
            </div>

            {/* CONDITIONS */}
            <div className="ai-sec">
              <div className="ai-sec-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <ListChecks size={14} />AI-Suggested Conditions</div>

              <div className="cond-item">
                <span>1</span>
                First legal charge registered before disbursement
              </div>

              <div className="cond-item">
                <span>2</span>
                Insurance on Wakala asset required
              </div>

              <div className="cond-item">
                <span>3</span>
                Annual management accounts submission
              </div>

              <div className="cond-item">
                <span>4</span>
                Notify bank if contract changes
              </div>
            </div>
          </div>
        </div>
        {/* ANALYST OVERRIDE */}
      </div>
    </div>
  );
}


/* SUB COMPONENTS */

function ScoreItem({ name, value, color, weight }) {
  return (
    <div className="sc-item">
      <span className="sc-lock">locked</span>
      <div className="sc-name">{name}</div>

      <div className="pw">
        <div className={`pb ${color}`} style={{ width: `${value}%` }} />
      </div>

      <div className={`sc-num ${color}`}>{value}</div>
      <div className="sc-wt">Weight: {weight}</div>
    </div>
  );
}

function ExplainItem({ color, text }) {
  return (
    <div className="chk-item">
      <div className={`dot ${color}`} />
      <div className="chk-label">{text}</div>
    </div>
  );
}