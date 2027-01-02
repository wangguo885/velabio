"""Exact Levine et al. (2018, Aging) PhenoAge reference implementation in Python.

Interactive zero-upload web calculator: https://velabio.vercel.app
Source repository: https://github.com/wangguo885/velabio
"""

import math


def calculate_levine_phenoage(
    age_years: float,
    albumin_gL: float,
    creatinine_umolL: float,
    glucose_mmolL: float,
    hs_crp_mgL: float,
    lymphocyte_pct: float,
    mcv_fL: float,
    rdw_pct: float,
    alp_UL: float,
    wbc_10e9L: float,
) -> dict:
    # Avoid ln(0) and enforce mg/L -> mg/dL conversion
    crp_mgdL = max(hs_crp_mgL / 10.0, 0.005)

    xb = (
        -19.90667
        - 0.03359 * albumin_gL
        + 0.00951 * creatinine_umolL
        + 0.19532 * glucose_mmolL
        + 0.09537 * math.log(crp_mgdL)
        - 0.01200 * lymphocyte_pct
        + 0.02676 * mcv_fL
        + 0.33062 * rdw_pct
        + 0.00187 * alp_UL
        + 0.05542 * wbc_10e9L
        + 0.08035 * age_years
    )

    gamma = 0.007692696
    scale = (math.exp(120 * gamma) - 1.0) / gamma  # ~197.21814
    neg_ln_one_minus_m = max(scale * math.exp(xb), 1e-12)
    mortality_10yr = 1.0 - math.exp(-neg_ln_one_minus_m)
    pheno_age = 141.50225 + math.log(0.0055305 * neg_ln_one_minus_m) / 0.090165

    return {
        "xb": round(xb, 4),
        "mortality_10yr": round(mortality_10yr, 4),
        "pheno_age": round(pheno_age, 2),
        "pheno_age_accel": round(pheno_age - age_years, 2),
    }


if __name__ == "__main__":
    # Golden BioAge R package verification vector -> pheno_age ≈ 42.2 yrs
    res = calculate_levine_phenoage(
        age_years=50,
        albumin_gL=44.0,
        creatinine_umolL=79.56,
        glucose_mmolL=5.0,
        hs_crp_mgL=1.0,
        lymphocyte_pct=30.0,
        mcv_fL=90.0,
        rdw_pct=13.0,
        alp_UL=70.0,
        wbc_10e9L=6.0,
    )
    print(res)
