# VERITY AI — AI & Risk Assessment Documentation

## 1. Design Philosophy
VERITY AI follows a **hybrid explainable screening architecture**:
1. **Transparent Rule-Based Baseline (Always Active):** Deterministic, auditable rules inspect extracted entities, payment/fee demands, urgency tactics, financial/ID requests, email-domain mismatches, and unrealistic compensation claims.
2. **ML & NLP Pipeline (Prepared for Verified Labelled Data):** Feature extraction and training pipelines (`ml_engine/`) support Logistic Regression, Random Forest, and XGBoost baselines plus SHAP feature attribution and probability calibration.

> **Important Truthfulness Rule:** VERITY AI never invents accuracy metrics, training datasets, or model weights. Until a verified, labelled recruitment-fraud dataset is supplied and evaluated, ML model metrics in the UI are explicitly marked as **Demonstration / Uncalibrated Baseline** or **Pending Dataset**.

## 2. Screening Categories (Non-Legal)
Every investigation outputs one of five screening categories:
1. **No Major Warning Detected** — No significant risk signals observed in available evidence (not a guarantee of legitimacy).
2. **Low Concern** — Minor ambiguity or missing context; routine verification advised.
3. **Moderate Concern** — Multiple suspicious or inconsistent signals requiring independent verification.
4. **High Concern** — Strong warning indicators (e.g., upfront fee request, impersonation signals, credential/financial harvesting).
5. **Insufficient Evidence** — Input lacks enough verifiable entities or context to score reliably.

## 3. Explainability Contract
Each assessment includes:
- Detected indicators with exact severity weight and source engine (`rule` vs `ml`).
- Verifiable evidence excerpts tied to document line/page or URL inspection step.
- Explicit explanation of *why* each indicator matters.
- Investigation limitations (what could not be verified, e.g., offline WHOIS or missing domain).
- Concrete recommended verification actions for the user.

## 4. Planned Evaluation Metrics (No Leakage)
When trained on a real labelled dataset (using group/time-aware splits so duplicate templates never leak across train/test folds):
- Precision, Recall, F1-score
- PR-AUC (Precision-Recall Area Under Curve, preferred for class imbalance)
- Confusion Matrix
- Calibration curve / Brier score
