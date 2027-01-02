import type { BiomarkerGuide } from './types';

export const BIOMARKER_GUIDES: BiomarkerGuide[] = [
  {
    slug: 'phenoage',
    titleEn: 'Levine PhenoAge Calculator & Clinical Formula Guide',
    titleZh: 'Levine PhenoAge 生物年龄计算公式与临床解读指南',
    shortLabel: 'PhenoAge',
    metaDescriptionEn:
      'Exact Levine et al. (2018) Phenotypic Age formula using 9 routine blood biomarkers, unit conversions (mg/L vs mg/dL), and Gompertz mortality calibration.',
    formulaDisplay:
      'PhenoAge = 141.50225 + ln(0.0055305 × scale × exp(xb)) / 0.090165,  scale = (exp(120 × 0.007692696) − 1) / 0.007692696',
    hospitalNormalEn: 'Standard panels evaluate each marker separately (no aging composite)',
    hospitalNormalZh: '常规体检逐项判定「未见异常」，不提供综合衰老速率评估',
    longevityOptimalEn: 'PhenoAgeAccel ≤ −3.0 yrs (Pace ratio < 0.92×)',
    longevityOptimalZh: '生物年龄差值 ≤ −3.0 岁（衰老速率 < 0.92×）',
    whyItMattersEn:
      'Trained on NHANES III mortality data across 9 routine clinical biomarkers, Levine PhenoAge outperforms chronological age in predicting all-cause mortality, cardiovascular events, and healthspan decline — using blood tests you already pay for annually.',
    whyItMattersZh:
      '基于 NHANES III 队列训练的 Levine PhenoAge 仅需 9 项常规血检指标，在预测全因死亡率、心血管事件与健康寿命衰退方面显著优于日历年龄。',
    interventionsEn: [
      'Lower fasting glucose toward 4.2–4.95 mmol/L (75–89 mg/dL) with 15-minute post-meal walks and higher dietary fiber.',
      'Target hs-CRP < 0.6 mg/L by resolving sleep debt, periodontitis, visceral adiposity, and ultra-processed fat intake.',
      'Support RDW < 12.8% via iron/ferritin balance, B12/folate sufficiency, and Zone 2 aerobic conditioning.',
      'Maintain high-normal Albumin (45–51 g/L) with adequate protein (1.2–1.6 g/kg/day) and resistance training.',
    ],
    interventionsZh: [
      '通过餐后 15 分钟快走与增加膳食纤维，将空腹血糖优化至 4.2–4.95 mmol/L。',
      '改善睡眠债、口腔炎症与内脏脂肪，将超敏 CRP 降至 0.6 mg/L 以下。',
      '关注铁蛋白、B12/叶酸营养与二区有氧耐力，使 RDW 稳定在 12.8% 以下。',
      '保持充足蛋白摄入（1.2–1.6 g/kg/天）与抗阻训练，维持高正常白蛋白 45–51 g/L。',
    ],
    faqs: [
      {
        q: 'Why does CRP need to be divided by 10 in PhenoAge?',
        a: 'Levine et al. (2018) fit the regression using ln(CRP in mg/dL), whereas most Chinese and modern US hospitals report hs-CRP in mg/L. Dividing mg/L by 10 prevents a massive 2.30-unit ln error.',
      },
      {
        q: 'How accurate is PhenoAge compared to epigenetic DNA methylation clocks?',
        a: 'PhenoAge was designed to capture the clinical mortality signal of DNAm PhenoAge using low-cost, actionable blood chemistry that responds within 90 days of lifestyle intervention.',
      },
      {
        q: 'What if I have an acute cold or recent heavy workout?',
        a: 'Acute infection or marathon-level exertion transiently spikes hs-CRP and WBC, artificially inflating PhenoAge. Re-test at least 10–14 days after recovery.',
      },
      {
        q: 'Does VelaBio upload my blood test to any server?',
        a: 'No. Every Levine PhenoAge calculation executes strictly inside your browser with zero server transmission.',
      },
    ],
    citations: [
      'Levine ME et al. An epigenetic biomarker of aging for lifespan and healthspan. Aging (Albany NY). 2018;10(4):573–591.',
      'Kwon D, Belsky DW. A toolkit for quantification of biological age from blood chemistry and organ function test data: BioAge. GeroScience. 2021.',
    ],
  },
  {
    slug: 'hs-crp',
    key: 'crp',
    titleEn: 'hs-CRP Longevity Range vs Hospital Normal',
    titleZh: '超敏 C 反应蛋白（hs-CRP）：长寿最优区间 vs 医院参考值',
    shortLabel: 'hs-CRP',
    metaDescriptionEn:
      'Why hs-CRP below 3.0 mg/L is not enough for longevity — optimal targets, acute vs chronic inflammation, and evidence-backed ways to lower inflammaging.',
    formulaDisplay: 'PhenoAge term: +0.09537 × ln(hs-CRP_mg_L / 10)',
    hospitalNormalEn: '< 3.0 mg/L (some labs flag only > 5.0 or > 10.0 mg/L)',
    hospitalNormalZh: '< 3.0 mg/L（部分常规 CRP 试剂仅在 > 5.0 或 > 10.0 时报警）',
    longevityOptimalEn: '< 0.6 mg/L (0.06 mg/dL)',
    longevityOptimalZh: '< 0.6 mg/L（0.06 mg/dL）',
    whyItMattersEn:
      'High-sensitivity CRP measures low-grade systemic inflammation linked to atherosclerotic plaque destabilization, insulin resistance, and accelerated biological aging.',
    whyItMattersZh:
      '超敏 CRP 捕捉血管与全身的慢性低度炎症信号，与动脉粥样硬化斑块不稳定性、胰岛素抵抗及加速衰老密切相关。',
    interventionsEn: [
      'Screen and treat hidden dental/gum inflammation (periodontitis strongly elevates hs-CRP).',
      'Prioritize 7–8.5 hours of regular sleep; acute sleep restriction raises CRP within days.',
      'Add EPA/DHA omega-3 fatty acids and viscous soluble fiber (psyllium, oats, legumes).',
      'Reduce visceral fat through progressive resistance training + Zone 2 cardio.',
    ],
    interventionsZh: [
      '排查牙周炎等隐匿性慢性感染灶（牙周炎症会显著推高 hs-CRP）。',
      '保障每晚 7–8.5 小时规律睡眠，减少皮质醇节律紊乱。',
      '增加 EPA/DHA 深海鱼油与水溶性膳食纤维摄入。',
      '结合抗阻训练与二区有氧稳步降低内脏脂肪。',
    ],
    faqs: [
      { q: 'Is hs-CRP the same as standard CRP?', a: 'No. Standard CRP loses precision below ~3–5 mg/L. Always request high-sensitivity (hs-CRP) for cardiovascular and aging risk.' },
      { q: 'Can exercise temporarily raise hs-CRP?', a: 'Yes. Avoid strenuous eccentric workouts for 48–72 hours before a fasting blood draw.' },
      { q: 'What value indicates acute infection instead of chronic risk?', a: 'Values above 10 mg/L usually reflect acute illness or injury rather than baseline vascular inflammation; re-test after recovery.' },
      { q: 'How fast does hs-CRP respond to lifestyle changes?', a: 'Measurable shifts often appear within 6–12 weeks of sustained sleep, fiber, and body-composition improvements.' },
    ],
    citations: [
      'Ridker PM et al. Antiinflammatory Therapy with Canakinumab for Atherosclerotic Disease (CANTOS). NEJM. 2017.',
      'Pearson TA et al. Markers of Inflammation and Cardiovascular Disease. Circulation. 2003.',
    ],
  },
  {
    slug: 'rdw',
    key: 'rdw',
    titleEn: 'RDW (Red Cell Distribution Width) & Biological Aging',
    titleZh: '红细胞分布宽度（RDW）：被忽略的全因死亡率强预测因子',
    shortLabel: 'RDW',
    metaDescriptionEn:
      'RDW sits on nearly every routine CBC, yet carries the steepest coefficient in Levine PhenoAge. Learn optimal ranges and root causes.',
    formulaDisplay: 'PhenoAge term: +0.33062 × RDW (%)',
    hospitalNormalEn: '11.5% – 14.5%',
    hospitalNormalZh: '11.5% – 14.5%',
    longevityOptimalEn: '11.5% – 12.8%',
    longevityOptimalZh: '11.5% – 12.8%',
    whyItMattersEn:
      'A 1% increase in RDW inside the hospital normal range (e.g., 12.5% → 13.5%) adds roughly 1.5–2+ years to PhenoAge due to its association with oxidative stress, impaired erythropoiesis, and chronic subclinical inflammation.',
    whyItMattersZh:
      '在常规正常范围内，RDW 每上升 1 个百分点（如 12.5% → 13.5%），就可能在 PhenoAge 中额外增加约 1.5–2 年以上的生物年龄负担。',
    interventionsEn: [
      'Check ferritin, serum iron, B12, and folate before supplementing blindly.',
      'Keep alcohol intake low or zero, as ethanol disrupts erythrocyte maturation.',
      'Build aerobic base (150–240 min/wk Zone 2) to improve red-cell turnover efficiency.',
      'Rule out chronic low-grade inflammatory drivers alongside hs-CRP and MCV.',
    ],
    interventionsZh: [
      '切勿盲目补铁，先联合检测铁蛋白、维生素 B12 与叶酸。',
      '控制或避免饮酒，减少酒精对红细胞成熟的干扰。',
      '每周保持 150–240 分钟二区有氧运动，提升造血更新效率。',
      '结合 hs-CRP 与 MCV 协同排查慢性低度炎症。',
    ],
    faqs: [
      { q: 'Why do doctors rarely mention RDW?', a: 'Historically RDW was used only to classify anemias once hemoglobin dropped. Aging epidemiology revealed its prognostic power inside the normal range.' },
      { q: 'Should I use RDW-CV or RDW-SD?', a: 'Levine PhenoAge uses RDW-CV expressed as a percentage (typically 11.5–15%).' },
      { q: 'Can dehydration alter RDW?', a: 'Mild dehydration shifts hematocrit slightly more than RDW, but fasting hydration keeps CBC reads consistent.' },
      { q: 'How quickly can RDW change?', a: 'Red blood cells live ~120 days, so evaluate RDW trends every 3–6 months.' },
    ],
    citations: [
      'Patel KV et al. Red blood cell distribution width and the risk of death in middle-aged and older adults. Arch Intern Med. 2009.',
      'Levine ME et al. Aging (Albany NY). 2018.',
    ],
  },
  {
    slug: 'tyg-index',
    indexId: 'tyg',
    titleEn: 'TyG Index Calculator: Insulin Resistance from Routine Labs',
    titleZh: 'TyG 甘油三酯-血糖指数：零额外成本评估胰岛素抵抗',
    shortLabel: 'TyG Index',
    metaDescriptionEn:
      'Calculate the Triglyceride-Glucose (TyG) index using fasting TG and glucose. Learn exact clinical cutoffs vs HOMA-IR.',
    formulaDisplay: 'TyG = ln( Triglycerides [mg/dL] × Fasting Glucose [mg/dL] / 2 )',
    hospitalNormalEn: 'Not reported on standard lab printouts',
    hospitalNormalZh: '医院常规化验单不直接打印该复合指数',
    longevityOptimalEn: '< 8.0 (Insulin sensitive)',
    longevityOptimalZh: '< 8.0（胰岛素敏感度优异）',
    whyItMattersEn:
      'Validated against the gold-standard hyperinsulinemic-euglycemic clamp, the TyG index detects hepatic and peripheral insulin resistance years before fasting glucose crosses diabetic thresholds.',
    whyItMattersZh:
      '经高胰岛素-正葡萄糖钳夹金标准验证，TyG 指数可在空腹血糖达到糖尿病阈值之前数年提前捕捉肝脏与外周胰岛素抵抗。',
    interventionsEn: [
      'Eliminate liquid sugars and late-night refined carbohydrates that spike overnight triglycerides.',
      'Perform 10–15 minutes of light walking after your two largest meals.',
      'Aim for 1.5–3 g/day combined EPA/DHA omega-3 if fasting triglycerides exceed 1.1 mmol/L (100 mg/dL).',
      'Build skeletal muscle mass through 2–3 weekly progressive strength sessions.',
    ],
    interventionsZh: [
      '剔除含糖饮料与睡前精制碳水，迅速压低空腹甘油三酯。',
      '在每日两顿主餐后进行 10–15 分钟温和快走。',
      '若甘油三酯 > 1.1 mmol/L，可在医师指导下评估 EPA/DHA 补充。',
      '每周进行 2–3 次渐进式力量训练，扩增肌糖原储备池。',
    ],
    faqs: [
      { q: 'Why do some calculators show TyG around 4.5 while others show 8.4?', a: 'Different papers divide by 2 inside vs outside ln(). VelaBio uses the primary Simental-Mendía / Guerrero-Romero form ln(TG×Glu/2), where cutoffs sit around 8.0–8.5.' },
      { q: 'Do I need to fast before measuring TyG?', a: 'Yes. A 10–12 hour water-only fast is essential because triglycerides jump sharply after meals.' },
      { q: 'Can TyG replace Fasting Insulin?', a: 'It is an exceptional free surrogate, but adding Fasting Insulin unlocks HOMA-IR for even richer metabolic profiling.' },
      { q: 'What TyG score suggests metabolic risk?', a: 'Scores ≥ 8.5 strongly correlate with insulin resistance and metabolic dysfunction-associated steatotic liver disease.' },
    ],
    citations: [
      'Simental-Mendía LE, Rodríguez-Morán M, Guerrero-Romero F. Metab Syndr Relat Disord. 2008;6(4):299–304.',
      'Guerrero-Romero F et al. J Clin Endocrinol Metab. 2010.',
    ],
  },
  {
    slug: 'apob',
    key: 'apob',
    titleEn: 'ApoB & Non-HDL Discordance: Why Normal LDL-C Can Mislead',
    titleZh: '载脂蛋白 B（ApoB）与血脂背离：为什么 LDL-C 正常仍需警惕',
    shortLabel: 'ApoB',
    metaDescriptionEn:
      'Every atherogenic particle carries one ApoB molecule. Understand optimal ESC/EAS targets and lipid discordance vs LDL-C.',
    formulaDisplay: 'Non-HDL = Total Cholesterol − HDL-C;  ApoB counts LDL + VLDL + IDL + Lp(a) particles',
    hospitalNormalEn: '< 100 mg/dL (< 1.0 g/L)',
    hospitalNormalZh: '< 1.0 g/L（100 mg/dL）',
    longevityOptimalEn: '< 75 mg/dL (< 0.75 g/L); high-prevention < 60–65 mg/dL',
    longevityOptimalZh: '< 0.75 g/L（75 mg/dL）；强化预防目标 < 0.60–0.65 g/L',
    whyItMattersEn:
      'Roughly 20–25% of adults have discordant LDL-C and ApoB: their LDL cholesterol mass looks normal, yet small dense particle count (ApoB) drives decades of silent plaque accumulation.',
    whyItMattersZh:
      '约有 20–25% 成年人存在血脂背离：LDL-C 质量看似达标，但实际致病颗粒数量（ApoB）持续偏高，悄然累积血管斑块风险。',
    interventionsEn: [
      'Swap saturated fats (butter, fatty cuts, coconut oil) for monounsaturated fats (olive oil, avocado, nuts).',
      'Target 10–15 g/day viscous soluble fiber (psyllium husk, oats, chia) to bind bile acids.',
      'Reduce insulin resistance drivers (refined starch, alcohol) to clear VLDL remnants.',
      'Discuss one-time Lp(a) testing and medical lipid-lowering options with a preventive cardiologist if persistently elevated.',
    ],
    interventionsZh: [
      '用单不饱和脂肪（特级初榨橄榄油、牛油果、坚果）替代部分饱和脂肪。',
      '每日补充 10–15 克水溶性纤维（车前子壳、燕麦），辅助胆汁酸排泄。',
      '改善胰岛素抵抗（控制精制淀粉与饮酒），加速 VLDL 残余颗粒清除。',
      '如持续偏高，建议咨询心内科医师加测一次 Lp(a) 并评估规范干预方案。',
    ],
    faqs: [
      { q: 'What is the SI-to-US conversion for ApoB?', a: 'Multiply g/L by 100 to obtain mg/dL (e.g., 0.72 g/L = 72 mg/dL).' },
      { q: 'If I lack ApoB on my lab sheet, what is the next best metric?', a: 'Non-HDL Cholesterol (TC − HDL) captures all ApoB-containing lipoproteins free from any standard lipid panel.' },
      { q: 'Does fasting change ApoB?', a: 'Very minimally compared to triglycerides; ApoB is remarkably stable fasting or non-fasting.' },
      { q: 'Should everyone aim for the same ApoB target?', a: 'No. Targets depend on overall lifetime risk, Lp(a), coronary calcium score, and physician judgment.' },
    ],
    citations: [
      'Sniderman AD et al. Apolipoprotein B Particles and Cardiovascular Disease. JAMA Cardiology. 2019.',
      'Mach F et al. 2019 ESC/EAS Guidelines for the management of dyslipidaemias. Eur Heart J. 2020.',
    ],
  },
  {
    slug: 'egfr-ckd-epi-2021',
    indexId: 'egfr',
    titleEn: 'CKD-EPI 2021 Race-Free eGFR Formula & Kidney Longevity',
    titleZh: 'CKD-EPI 2021 无种族偏差 eGFR 公式与肾脏长寿评估',
    shortLabel: 'eGFR 2021',
    metaDescriptionEn:
      'Exact NEJM Inker et al. (2021) CKD-EPI creatinine equation constants, sex factors, and interpretation for healthy adults.',
    formulaDisplay: 'eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^Age × SexFactor',
    hospitalNormalEn: '≥ 60 mL/min/1.73m² (Stage 1 ≥ 90)',
    hospitalNormalZh: '≥ 60 mL/min/1.73m²（理想肾功能 ≥ 90）',
    longevityOptimalEn: '≥ 90 mL/min/1.73m² (age-adjusted curve)',
    longevityOptimalZh: '≥ 90 mL/min/1.73m²（需结合肌量与 Cystatin C 综合判断）',
    whyItMattersEn:
      'Updated by NKF/ASN in 2021, this equation removes race coefficients and remains the global clinical standard for estimating kidney filtration capacity.',
    whyItMattersZh:
      '由 NKF/ASN 于 2021 年更新的无种族偏差公式是目前国际通用的肾小球滤过率估算金标准。',
    interventionsEn: [
      'Maintain optimal resting blood pressure (< 120/80 mmHg).',
      'Stay well hydrated prior to lab draws; dehydration transiently raises creatinine.',
      'If heavily muscled or supplementing creatine, confirm kidney function with Cystatin C.',
      'Avoid habitual excessive NSAID use unless prescribed.',
    ],
    interventionsZh: [
      '维持理想静息血压（< 120/80 mmHg），减轻肾小球高压。',
      '抽血前保证适度饮水，避免脱水导致肌酐假性升高。',
      '肌肉量较大或服用肌酸的人群，建议加测胱抑素 C（Cystatin C）交叉验证。',
      '避免长期无指征过量使用非甾体抗炎止痛药（NSAIDs）。',
    ],
    faqs: [
      { q: 'Does creatine supplementation lower eGFR falsely?', a: 'Creatine breaks down into creatinine, which can lower creatinine-based eGFR without actual kidney injury. Cystatin C resolves the ambiguity.' },
      { q: 'Why are the kappa and alpha constants different by sex?', a: 'Average muscle mass differs between males (κ=0.9, α=−0.302) and females (κ=0.7, α=−0.241, ×1.012).' },
      { q: 'Can eGFR improve over time?', a: 'Yes, resolving dehydration, blood pressure elevation, or metabolic strain often rebounds eGFR into higher brackets.' },
      { q: 'What unit does CKD-EPI expect for creatinine?', a: 'Serum creatinine must be converted to mg/dL (µmol/L ÷ 88.401).' },
    ],
    citations: [
      'Inker LA et al. New Creatinine- and Cystatin C–Based Equations to Estimate GFR without Race. NEJM. 2021;385:1737–1749.',
    ],
  },
  {
    slug: 'remnant-cholesterol',
    indexId: 'remnant_c',
    titleEn: 'Remnant Cholesterol: Hidden Inflammatory Plaque Risk',
    titleZh: '残余胆固醇（Remnant-C）：被忽视的致炎致斑块脂质',
    shortLabel: 'Remnant-C',
    metaDescriptionEn:
      'Learn Varbo et al. (2013) JACC Remnant Cholesterol formula (TC − HDL − LDL), optimal mg/dL cutoffs, and links to low-grade inflammation.',
    formulaDisplay: 'Remnant-C = Total Cholesterol − HDL-C − LDL-C',
    hospitalNormalEn: 'Not typically printed on standard panels',
    hospitalNormalZh: '常规化验单通常不单独列示',
    longevityOptimalEn: '< 20 mg/dL (< 0.52 mmol/L)',
    longevityOptimalZh: '< 0.52 mmol/L（< 20 mg/dL）',
    whyItMattersEn:
      'Mendelian randomization studies show remnant cholesterol causes both ischemic heart disease AND low-grade systemic inflammation independently of LDL-C.',
    whyItMattersZh:
      '孟德尔随机化研究证实，残余胆固醇不仅独立导致冠心病，还会直接诱发血管低度炎症。',
    interventionsEn: [
      'Lower fasting triglycerides via carbohydrate timing and reduced alcohol.',
      'Increase aerobic endurance volume to upregulate lipoprotein lipase (LPL).',
      'Replace refined oils and trans fats with whole-food fats and omega-3s.',
      'Monitor alongside ApoB and hs-CRP on annual lipid re-checks.',
    ],
    interventionsZh: [
      '通过控制精制碳水摄入时段与减少饮酒压低甘油三酯。',
      '提升有氧耐力训练量，增强脂蛋白脂肪酶（LPL）清除能力。',
      '以原型食物脂肪与 Omega-3 替代精炼油脂。',
      '年度复查时与 ApoB、hs-CRP 联动监测。',
    ],
    faqs: [
      { q: 'Wait — if LDL is calculated by Friedewald, is Remnant-C just TG/5?', a: 'When LDL is directly measured (common in Chinese hospitals and advanced panels), TC − HDL − LDL reveals true remnant burden.' },
      { q: 'What level signals high risk?', a: 'Remnant cholesterol ≥ 30 mg/dL (0.78 mmol/L) signals substantially elevated residual cardiovascular risk.' },
      { q: 'Is Remnant-C affected by fasting?', a: 'Non-fasting remnant cholesterol captures post-meal chylomicron surges and is also prognostically informative.' },
      { q: 'Can normal LDL-C hide high Remnant-C?', a: 'Yes — common in metabolic syndrome and insulin resistance.' },
    ],
    citations: [
      'Varbo A et al. Remnant Cholesterol as a Causal Risk Factor for Ischemic Heart Disease. JACC. 2013;61(4):427–436.',
    ],
  },
  {
    slug: 'fib-4',
    indexId: 'fib4',
    titleEn: 'FIB-4 Liver Fibrosis Index: Formula & AASLD Cutoffs',
    titleZh: 'FIB-4 肝纤维化无创评分公式与 AASLD 最新界值',
    shortLabel: 'FIB-4',
    metaDescriptionEn:
      'Screen metabolic liver health from age, AST, ALT, and platelets using Sterling et al. (2006) FIB-4 index and modern MASLD thresholds.',
    formulaDisplay: 'FIB-4 = (Age × AST [U/L]) / (Platelets [10⁹/L] × √ALT [U/L])',
    hospitalNormalEn: 'Not automatically calculated in routine checkups',
    hospitalNormalZh: '常规体检通常不自动汇总计算',
    longevityOptimalEn: '< 1.30 (low risk of advanced fibrosis)',
    longevityOptimalZh: '< 1.30（低风险区间）',
    whyItMattersEn:
      'Endorsed by AASLD and ADA guidelines, FIB-4 flags silent metabolic liver scarring years before symptoms arise — using four inexpensive lab numbers.',
    whyItMattersZh:
      '获 AASLD 与 ADA 权威指南推荐，仅凭年龄、AST、ALT 与血小板即可早期筛查代谢性肝纤维化风险。',
    interventionsEn: [
      'Target 5–10% sustained body-weight reduction if waist circumference or TyG is elevated.',
      'Eliminate sugar-sweetened beverages and high-fructose syrups.',
      'Minimize or abstain from alcohol consumption.',
      'Follow up with transient elastography (FibroScan) if FIB-4 persists ≥ 1.30.',
    ],
    interventionsZh: [
      '若腰围或 TyG 偏高，稳步实现 5–10% 减重可显著逆转肝脏脂肪浸润。',
      '剔除含糖饮料与高果糖浆食品。',
      '严格限制或戒断酒精摄入。',
      '若 FIB-4 持续 ≥ 1.30，建议遵医嘱安排肝脏弹性成像（FibroScan）复查。',
    ],
    faqs: [
      { q: 'Does age inflate FIB-4 naturally?', a: 'Yes. For adults over age 65, AASLD raises the lower threshold from 1.30 to 2.0 to reduce false positives.' },
      { q: 'Can intense weight training raise AST/ALT transiently?', a: 'Yes. Skeletal muscle breakdown releases AST/ALT for 3–5 days after heavy workouts; rest 72 hours before testing.' },
      { q: 'Does FIB-4 diagnose cirrhosis?', a: 'No — it is a non-invasive triage/screening score meant to guide physician follow-up.' },
      { q: 'What units are required?', a: 'Age in years, AST & ALT in U/L, and platelets in 10⁹/L (same number as 10³/µL).' },
    ],
    citations: [
      'Sterling RK et al. Development of a simple noninvasive index to predict significant fibrosis. Hepatology. 2006;43(6):1317–1325.',
    ],
  },
  {
    slug: 'nlr-ratio',
    indexId: 'nlr',
    titleEn: 'Neutrophil-to-Lymphocyte Ratio (NLR) & Immune Balance',
    titleZh: '中性粒细胞/淋巴细胞比值（NLR）：免疫平衡与死亡风险',
    shortLabel: 'NLR Ratio',
    metaDescriptionEn:
      'Discover how NLR balances innate vs adaptive immunity on any standard CBC differential, including optimal longevity ranges.',
    formulaDisplay: 'NLR = Neutrophil % / Lymphocyte %',
    hospitalNormalEn: 'Implicit inside CBC differential',
    hospitalNormalZh: '隐含在血常规分类结果中，医院极少单独标注',
    longevityOptimalEn: '1.0 – 2.1',
    longevityOptimalZh: '1.0 – 2.1',
    whyItMattersEn:
      'NLR integrates two opposing immune forces: elevated neutrophils (innate inflammation/stress) against suppressed lymphocytes (adaptive reserve).',
    whyItMattersZh:
      'NLR 同时整合固有免疫应激（中性粒细胞升高）与适应性免疫储备（淋巴细胞下降）两股力量。',
    interventionsEn: [
      'Use breathwork, HRV-guided recovery, and consistent circadian lighting to lower chronic sympathetic drive.',
      'Avoid overtraining without adequate deload weeks and carbohydrate/sleep recovery.',
      'Track NLR alongside hs-CRP across quarterly or biannual panels.',
      'Re-test outside acute illnesses or minor viral infections.',
    ],
    interventionsZh: [
      '通过呼吸训练、节律光照与恢复管理降低慢性交感神经亢进。',
      '避免长期过度训练，合理安排减载周与睡眠恢复。',
      '与 hs-CRP 联动观察半年至年度变化趋势。',
      '避开感冒等急性感染期后再行采样评估。',
    ],
    faqs: [
      { q: 'Can I use percentages instead of absolute counts?', a: 'Yes — because both share the same WBC denominator, NEUT% ÷ LYMPH% equals absolute Neutrophils ÷ absolute Lymphocytes.' },
      { q: 'What NLR score warrants attention?', a: 'Persistent resting NLR ≥ 3.0 warrants discussion with a physician to evaluate underlying inflammation or stress.' },
      { q: 'Is a very low NLR (< 0.8) always better?', a: 'Not necessarily; unusually low values can occur after viral recovery or benign ethnic neutropenia.' },
      { q: 'How does sleep affect NLR?', a: 'Sleep deprivation shifts cortisol and raises neutrophils while lowering lymphocytes, nudging NLR upward.' },
    ],
    citations: [
      'Fest J et al. The neutrophil-to-lymphocyte ratio is associated with mortality in the general population. Eur J Epidemiol. 2019.',
    ],
  },
  {
    slug: 'fasting-glucose-hba1c',
    key: 'glucose',
    titleEn: 'Fasting Glucose & HbA1c: Hospital Cutoffs vs Longevity Targets',
    titleZh: '空腹血糖与 HbA1c：防病参考值 vs 延缓糖化最优区间',
    shortLabel: 'Glucose / A1c',
    metaDescriptionEn:
      'Compare standard diabetes screening cutoffs with longevity metabolic targets, including eAG conversion and PhenoAge impact.',
    formulaDisplay: 'eAG (mg/dL) = 28.7 × HbA1c (%) − 46.7',
    hospitalNormalEn: 'Glucose 3.9–6.1 mmol/L (70–99 mg/dL); HbA1c < 5.7%',
    hospitalNormalZh: '空腹血糖 3.9–6.1 mmol/L；HbA1c < 5.7%',
    longevityOptimalEn: 'Glucose 4.2–4.95 mmol/L (75–89 mg/dL); HbA1c 4.6–5.3%',
    longevityOptimalZh: '空腹血糖 4.2–4.95 mmol/L；HbA1c 4.6–5.3%',
    whyItMattersEn:
      'Even inside the "normal" fasting band, moving from 5.6 mmol/L (101 mg/dL) down to 4.7 mmol/L (85 mg/dL) removes ~1.5–2 years of PhenoAge glycation load.',
    whyItMattersZh:
      '即便在「正常」范围内，将空腹血糖从 5.6 mmol/L 降至 4.7 mmol/L 也可直接削减约 1.5–2 年的 PhenoAge 糖化衰老负担。',
    interventionsEn: [
      'Front-load protein and vegetables before starches during meals to flatten postprandial spikes.',
      'Walk briskly for 15 minutes right after dinner.',
      'Finish calories 3 hours prior to bedtime for clean overnight insulin clearance.',
      'Lift weights 2–3× weekly to expand GLUT4 insulin-independent glucose uptake.',
    ],
    interventionsZh: [
      '调整进食顺序：先吃蔬菜与蛋白质，最后吃主食，平缓餐后血糖峰。',
      '晚餐后立即快走 15 分钟，快速消耗血液游离葡萄糖。',
      '睡前 3 小时停止进食，留出干净的夜间胰岛素清除窗口。',
      '每周 2–3 次抗阻训练，增强骨骼肌 GLUT4 葡萄糖摄取能力。',
    ],
    faqs: [
      { q: 'Why did my fasting glucose jump after a poor night of sleep?', a: 'Cortisol and dawn phenomenon trigger hepatic glucose output even without eating.' },
      { q: 'What is the mmol/L to mg/dL factor for glucose?', a: 'Multiply mmol/L by 18.018 (or multiply mg/dL by 0.0555).' },
      { q: 'Why can HbA1c occasionally disagree with fasting glucose?', a: 'Variations in red blood cell lifespan (visible via MCV/RDW) shift glycation duration independent of average glucose.' },
      { q: 'Does black coffee affect fasting glucose?', a: 'Small caffeine spikes can occur in sensitive individuals; stick to plain water before annual labs.' },
    ],
    citations: [
      'Nathan DM et al. Translating the A1C assay into estimated average glucose values. Diabetes Care. 2008.',
      'Levine ME et al. Aging (Albany NY). 2018.',
    ],
  },
  {
    slug: 'physical-exam-guide',
    titleEn: 'Annual Physical Blood Test Guide: 9 Hidden Longevity Markers',
    titleZh: '体检报告怎么看全攻略：最值得盯紧的 9 大隐藏长寿指标',
    shortLabel: 'Exam Guide',
    metaDescriptionEn:
      'Step-by-step guide to reading your annual blood test like a longevity physician using standard CBC, CMP, and lipid panels.',
    formulaDisplay: 'PhenoAge (9 core) + eGFR + TyG + Remnant-C + FIB-4 + NLR',
    hospitalNormalEn: 'Hospital reports flag only disease thresholds (↑ / ↓ arrows)',
    hospitalNormalZh: '常规报告仅标注疾病警示箭头（↑ / ↓）',
    longevityOptimalEn: 'Composite biological age ≤ chronological age − 3.0 yrs',
    longevityOptimalZh: '综合生物年龄 ≤ 日历年龄 − 3.0 岁',
    whyItMattersEn:
      'Most people only scan for red arrows once a year. By combining 9 inexpensive markers already on your physical exam printout, you can quantify aging velocity and spot silent metabolic drift 5–10 years early.',
    whyItMattersZh:
      '绝大多数人拿体检单只扫红箭头，其实把血常规、肝肾功能与空腹血糖组合运算，就能提前 5–10 年预警隐性衰老与代谢偏移。',
    interventionsEn: [
      'Check fasting glucose, hs-CRP, RDW, and albumin first — they dominate biological age acceleration.',
      'Add ApoB, fasting insulin, and Lp(a) once to close blind spots in routine checkups.',
      'Rest 48–72 hours after heavy training and fast 10–12 hours with plain water before testing.',
      'Import your PDF locally into VelaBio every 6–12 months to track real slopes.',
    ],
    interventionsZh: [
      '优先看空腹血糖、超敏 CRP、RDW 与白蛋白，四项贡献了生物年龄的大头。',
      '年度体检建议增补一次 ApoB、空腹胰岛素与终身基线 Lp(a)。',
      '抽血前 48 小时避开剧烈运动，纯水空腹 10–12 小时保证结果可比。',
      '每 6–12 个月导入一次本地 PDF，观察趋势曲线而不是单点波动。',
    ],
    faqs: [
      { q: 'Can I calculate biological age with a basic company physical?', a: 'Yes! Routine CBC + CMP panels already include 7–8 of the 9 Levine PhenoAge markers; only hs-CRP is occasionally omitted.' },
      { q: 'How often should healthy adults re-test?', a: 'Annually for baseline tracking, or every 3–6 months while actively adjusting diet, sleep, or training.' },
      { q: 'What is the cheapest upgrade to a standard checkup?', a: 'Adding hs-CRP, ApoB, and Fasting Insulin unlocks virtually every peer-reviewed longevity index.' },
      { q: 'Is VelaBio safe for private medical reports?', a: 'Yes — PDF extraction and calculations happen 100% locally in your browser with zero server uploads.' },
    ],
    citations: ['Levine ME et al. Aging. 2018.', 'Inker LA et al. NEJM. 2021.'],
  },
  {
    slug: 'albumin',
    key: 'albumin',
    titleEn: 'Serum Albumin (ALB) Optimal Longevity Range',
    titleZh: '白蛋白（ALB）：抗炎储备与蛋白质营养的长寿指标',
    shortLabel: 'Albumin',
    metaDescriptionEn:
      'Why higher-normal serum albumin (45–51 g/L) correlates with lower mortality and younger Levine PhenoAge.',
    formulaDisplay: 'PhenoAge term: −0.03359 × Albumin (g/L)',
    hospitalNormalEn: '35 – 52 g/L (3.5 – 5.2 g/dL)',
    hospitalNormalZh: '35 – 52 g/L（3.5 – 5.2 g/dL）',
    longevityOptimalEn: '45 – 51 g/L (4.5 – 5.1 g/dL)',
    longevityOptimalZh: '45 – 51 g/L（4.5 – 5.1 g/dL）',
    whyItMattersEn:
      'Low-normal albumin signals chronic subclinical inflammation, liver synthetic strain, or inadequate protein intake — every 5 g/L drop pushes PhenoAge older.',
    whyItMattersZh:
      '正常偏低的白蛋白常提示慢性低度炎症消耗、肝脏合成压力或优质蛋白摄入不足，每下降 5 g/L 就会明显推高生物年龄。',
    interventionsEn: [
      'Target 1.2–1.6 g/kg/day complete whole-food protein if kidney function is normal.',
      'Pair protein intake with progressive resistance training 2–3× weekly.',
      'Address chronic inflammatory triggers alongside hs-CRP and WBC.',
      'Avoid severe dehydration before blood draws (which can artificially inflate ALB).',
    ],
    interventionsZh: [
      '肾功能正常前提下维持每日 1.2–1.6 g/kg 优质完整蛋白摄入。',
      '配合每周 2–3 次抗阻力量训练，提升肌肉与血浆蛋白合成率。',
      '联合 hs-CRP 与 WBC 排查慢性炎症消耗源。',
      '抽血前适量饮水，避免严重脱水造成白蛋白假性偏高。',
    ],
    faqs: [
      { q: 'How do I convert g/dL to g/L?', a: 'Multiply US values (g/dL) by 10 to obtain international SI units (g/L).' },
      { q: 'Does eating more protein alone raise albumin quickly?', a: 'Protein supports synthesis, though low albumin is equally driven by systemic inflammation.' },
      { q: 'Is very high albumin (>52 g/L) dangerous?', a: 'Mild elevations usually reflect pre-draw dehydration; re-check hydrated if persistent.' },
      { q: 'Why does albumin carry a negative coefficient in PhenoAge?', a: 'Higher albumin within the healthy band predicts lower 10-year mortality.' },
    ],
    citations: ['Levine ME et al. Aging. 2018.', 'Goldwasser P, Feldman J. J Clin Epidemiol. 1997.'],
  },
  {
    slug: 'wbc',
    key: 'wbc',
    titleEn: 'White Blood Cell Count (WBC) Longevity Optimal Range',
    titleZh: '白细胞计数（WBC）：正常偏高背后的慢性炎症信号',
    shortLabel: 'WBC',
    metaDescriptionEn:
      'Hospital labs clear WBC up to 9.5–11.0, yet aging cohorts show lower mortality around 4.0–5.8 × 10⁹/L.',
    formulaDisplay: 'PhenoAge term: +0.05542 × WBC (10⁹/L)',
    hospitalNormalEn: '3.5 – 9.5 × 10⁹/L (4.0 – 10.8 × 10³/µL)',
    hospitalNormalZh: '3.5 – 9.5 × 10⁹/L',
    longevityOptimalEn: '4.0 – 5.8 × 10⁹/L',
    longevityOptimalZh: '4.0 – 5.8 × 10⁹/L',
    whyItMattersEn:
      'Even below the lab alarm threshold, chronically elevated WBC reflects lingering immune activation, smoking exposure, visceral fat, or poor sleep recovery.',
    whyItMattersZh:
      '即使没超标，长期处于 7.0–9.0 的白细胞通常提示隐匿炎症、熬夜应激、吸烟或内脏脂肪负担偏高。',
    interventionsEn: [
      'Eliminate smoking/vaping and secondhand smoke — tobacco strongly elevates baseline WBC.',
      'Screen gum and sinus health to rule out silent chronic infections.',
      'Optimize sleep duration (7–8.5 hrs) and aerobic conditioning.',
      'Pause testing during active colds or within 48 hrs of hard workouts.',
    ],
    interventionsZh: [
      '彻底戒烟并远离二手烟，烟草会长期推高基础白细胞计数。',
      '排查牙周炎与慢性鼻窦炎等容易忽略的局部感染源。',
      '规律睡眠 7–8.5 小时并坚持有氧运动。',
      '避开感冒发烧或剧烈训练后的 48 小时再行检测。',
    ],
    faqs: [
      { q: 'Are 10⁹/L and 10³/µL the exact same number?', a: 'Yes — 5.2 × 10⁹/L equals 5.2 × 10³/µL (or 5,200 /µL).' },
      { q: 'What causes transient WBC spikes?', a: 'Acute stress, minor viral/bacterial illness, steroid medications, or strenuous exercise.' },
      { q: 'Is low-normal WBC (3.8–4.5) unhealthy?', a: 'Often seen in lean endurance athletes; always interpret with lymphocytes and physician guidance.' },
      { q: 'How does WBC interact with NLR?', a: 'Pair differential percentages (NEUT% / LYMPH%) with total WBC for fuller immune context.' },
    ],
    citations: ['Levine ME et al. Aging. 2018.', 'Margolis KL et al. Arch Intern Med. 2005.'],
  },
  {
    slug: 'mcv',
    key: 'mcv',
    titleEn: 'Mean Corpuscular Volume (MCV) & Cellular Aging',
    titleZh: '平均红细胞体积（MCV）：细胞大小里的叶酸 B12 与衰老信号',
    shortLabel: 'MCV',
    metaDescriptionEn:
      'Discover why MCV inside the optimal 84–91 fL band matters inside Levine PhenoAge and how macrocytosis hints at B12, folate, or alcohol effects.',
    formulaDisplay: 'PhenoAge term: +0.02676 × MCV (fL)',
    hospitalNormalEn: '80 – 100 fL',
    hospitalNormalZh: '80 – 100 fL',
    longevityOptimalEn: '84 – 91 fL',
    longevityOptimalZh: '84 – 91 fL',
    whyItMattersEn:
      'Larger red blood cells (high-normal 95–100 fL) can point toward subtle B12/folate insufficiency, thyroid sluggishness, or regular alcohol intake long before anemia develops.',
    whyItMattersZh:
      'MCV 偏大（95–100 fL）即使未达贫血线，也常提示早期 B12/叶酸不足、甲状腺功能偏慢或经常饮酒导致的造血偏移。',
    interventionsEn: [
      'Check vitamin B12, folate, ferritin, and TSH if MCV sits above 94 fL.',
      'Reduce or eliminate alcohol consumption for 90 days and re-check.',
      'Prioritize whole-food B-vitamin sources (eggs, fish, leafy greens, legumes).',
      'Track alongside RDW-CV every 4–6 months.',
    ],
    interventionsZh: [
      '若 MCV > 94 fL，建议加测维生素 B12、叶酸、铁蛋白与甲功 TSH。',
      '减少或戒酒 90 天后复查变化。',
      '增加深绿叶蔬菜、蛋类、鱼类与豆类等天然 B 族来源。',
      '结合 RDW-CV 每 4–6 个月追踪一次。',
    ],
    faqs: [
      { q: 'Why does MCV add years in PhenoAge?', a: 'Higher MCV correlates with age-related shifts in bone marrow kinetics and B-vitamin/oxidative stress.' },
      { q: 'What causes low MCV (< 80 fL)?', a: 'Commonly iron deficiency or thalassemia trait — evaluate with ferritin and iron panel.' },
      { q: 'Is MCV unit different between US and China?', a: 'No — both report femtoliters (fL).' },
      { q: 'How fast does MCV respond?', a: 'Since red blood cells survive ~120 days, allow 3–4 months after nutritional adjustments.' },
    ],
    citations: ['Levine ME et al. Aging. 2018.'],
  },
  {
    slug: 'alp',
    key: 'alp',
    titleEn: 'Alkaline Phosphatase (ALP) Optimal Longevity Range',
    titleZh: '碱性磷酸酶（ALP）：肝胆代谢、骨转换与血管钙化线索',
    shortLabel: 'ALP',
    metaDescriptionEn:
      'Optimal ALP targets (45–72 U/L) vs standard lab cutoffs up to 130 U/L and links to vascular mortality.',
    formulaDisplay: 'PhenoAge term: +0.00187 × ALP (U/L)',
    hospitalNormalEn: '40 – 130 U/L',
    hospitalNormalZh: '40 – 130 U/L',
    longevityOptimalEn: '45 – 72 U/L',
    longevityOptimalZh: '45 – 72 U/L',
    whyItMattersEn:
      'Epidemiologic studies link upper-normal ALP to hepatic stress, bile flow slowdown, elevated bone turnover, and vascular calcification risk.',
    whyItMattersZh:
      '流行病学研究发现，正常偏高的碱性磷酸酶与肝脏代谢负荷、骨转换加快及血管钙化风险升高相关。',
    interventionsEn: [
      'Maintain optimal vitamin D and magnesium sufficiency for balanced bone turnover.',
      'Limit alcohol and ultra-processed fats to ease hepatobiliary load.',
      'Check GGT alongside ALP to differentiate liver vs bone origins if elevated.',
      'Pair with resistance training for healthy bone mineral remodeling.',
    ],
    interventionsZh: [
      '维持充足维生素 D 与镁水平，支持健康骨代谢平衡。',
      '控酒并减少深加工高脂食品，减轻肝胆负担。',
      '若 ALP 偏高，联合加测 GGT 以区分肝源还是骨源。',
      '保持规律抗阻训练维持骨密度。',
    ],
    faqs: [
      { q: 'Can teenagers or pregnant women use adult ALP cutoffs?', a: 'No — bone growth and pregnancy physiologically raise ALP.' },
      { q: 'Is AKP the same as ALP?', a: 'Yes — many Chinese hospitals abbreviate Alkaline Phosphatase as AKP.' },
      { q: 'What unit is ALP measured in?', a: 'U/L (or IU/L), identical worldwide.' },
      { q: 'Why does low ALP (< 40 U/L) occur?', a: 'Occasionally linked to zinc or magnesium deficiency — worth discussing with a clinician if persistent.' },
    ],
    citations: ['Tonelli M et al. Circulation. 2009.', 'Levine ME et al. Aging. 2018.'],
  },
  {
    slug: 'triglycerides',
    key: 'triglycerides',
    titleEn: 'Fasting Triglycerides (TG) Optimal Longevity Targets',
    titleZh: '甘油三酯（TG）：长寿最优线为什么远低于 1.7 mmol/L',
    shortLabel: 'Triglycerides',
    metaDescriptionEn:
      'Why fasting triglycerides under 0.9 mmol/L (80 mg/dL) signal robust insulin sensitivity and power the TyG index.',
    formulaDisplay: 'TyG = ln(TG_mgdL × GLU_mgdL / 2)   |   1 mmol/L = 88.57 mg/dL',
    hospitalNormalEn: '< 1.70 mmol/L (< 150 mg/dL)',
    hospitalNormalZh: '< 1.70 mmol/L（< 150 mg/dL）',
    longevityOptimalEn: '0.45 – 0.90 mmol/L (40 – 80 mg/dL)',
    longevityOptimalZh: '0.45 – 0.90 mmol/L（40 – 80 mg/dL）',
    whyItMattersEn:
      'Elevated fasting triglycerides drive small dense LDL formation, remnant cholesterol inflammation, fatty liver, and higher TyG insulin resistance scores.',
    whyItMattersZh:
      '空腹甘油三酯升高会直接催生小而密致斑块颗粒、推高残余胆固醇炎症、诱发脂肪肝并拉高 TyG 指数。',
    interventionsEn: [
      'Cut liquid sugars, fruit juice, and late-night refined starches first — fastest TG drop lever.',
      'Minimize alcohol, which accelerates hepatic VLDL triglyceride export.',
      'Walk 15 minutes after dinner and build Zone 2 aerobic base.',
      'Consider EPA/DHA omega-3 fatty acids with physician guidance if TG stays > 1.1 mmol/L.',
    ],
    interventionsZh: [
      '先砍掉含糖饮料、果汁与睡前精制碳水，这是降 TG 最快的抓手。',
      '尽量控酒，避免刺激肝脏大量合成 VLDL 甘油三酯。',
      '晚饭后快走 15 分钟并保持二区有氧耐力训练。',
      '若 TG 长期 > 1.1 mmol/L，可咨询医师评估 EPA/DHA 补充。',
    ],
    faqs: [
      { q: 'Does a non-fasting meal spike triglycerides?', a: 'Dramatically — always measure TG after a 10–12 hour water-only fast.' },
      { q: 'What is the TG mmol/L to mg/dL multiplier?', a: 'Multiply mmol/L by 88.57.' },
      { q: 'Why do doctors pair TG with HDL?', a: 'The TG/HDL ratio predicts insulin resistance far better than LDL mass alone.' },
      { q: 'How fast can triglycerides improve?', a: 'Often within 4–8 weeks of cutting refined sugar and alcohol.' },
    ],
    citations: ['Miller M et al. Circulation. 2011.', 'Simental-Mendía LE et al. 2008.'],
  },
  {
    slug: 'hdl-cholesterol',
    key: 'hdl',
    titleEn: 'HDL Cholesterol Longevity Range & Why Higher Isn’t Always Better',
    titleZh: '高密度脂蛋白（HDL-C）：真是越高越好吗？',
    shortLabel: 'HDL-C',
    metaDescriptionEn:
      'Understand sex-specific HDL optimal ranges, the U-shaped mortality curve at extreme levels, and the TG/HDL ratio.',
    formulaDisplay: 'TG/HDL Ratio = TG (mg/dL) ÷ HDL (mg/dL)   |   1 mmol/L = 38.67 mg/dL',
    hospitalNormalEn: 'Male ≥ 1.0 mmol/L; Female ≥ 1.15 mmol/L',
    hospitalNormalZh: '男 ≥ 1.0 mmol/L；女 ≥ 1.15 mmol/L',
    longevityOptimalEn: 'Male 1.35–2.1 mmol/L; Female 1.55–2.3 mmol/L',
    longevityOptimalZh: '男 1.35–2.1 mmol/L；女 1.55–2.3 mmol/L',
    whyItMattersEn:
      'Healthy HDL reflects metabolic fitness and insulin sensitivity, while extremely high HDL (> 2.5 mmol/L) shows a U-shaped association with risk in cohort data — so particle context matters.',
    whyItMattersZh:
      '理想的 HDL 体现良好胰岛素敏感度，但队列研究显示极端超高 HDL（> 2.5 mmol/L）可能呈 U 型风险曲线，需结合 ApoB 与 TG 综合看待。',
    interventionsEn: [
      'Prioritize regular aerobic exercise and strength training over chasing HDL pills.',
      'Replace refined carbohydrates and trans fats with olive oil, nuts, and fatty fish.',
      'Aim for TG/HDL ratio < 1.5 (mg/dL basis) as the practical metabolic target.',
      'If HDL is unusually high (> 2.5 mmol/L), double-check ApoB and Lp(a).',
    ],
    interventionsZh: [
      '坚持有氧与力量训练是最安全可靠的提升方式。',
      '用特级初榨橄榄油、坚果与深海鱼替代精制碳水与反式脂肪。',
      '更推荐以 TG/HDL < 1.5 作为胰岛素敏感度实操目标。',
      '若 HDL 异常偏高（> 2.5 mmol/L），建议同步复核 ApoB 与 Lp(a)。',
    ],
    faqs: [
      { q: 'Does high HDL cancel out high ApoB or LDL?', a: 'No — genetic trials prove high HDL does not neutralize elevated atherogenic particle burden.' },
      { q: 'How to convert HDL mmol/L to mg/dL?', a: 'Multiply mmol/L by 38.67.' },
      { q: 'Why are female HDL cutoffs higher?', a: 'Hormonal physiology produces higher baseline HDL in premenopausal women.' },
      { q: 'Can smoking lower HDL?', a: 'Yes — quitting smoking typically raises HDL measurably within months.' },
    ],
    citations: ['Madsen CM et al. Eur Heart J. 2017.', 'McLaughlin T et al. Ann Intern Med. 2003.'],
  },
  {
    slug: 'ldl-cholesterol',
    key: 'ldl',
    titleEn: 'LDL-C Standard Range vs Preventive Cardiology & ApoB Targets',
    titleZh: '低密度脂蛋白（LDL-C）：体检标准值 vs 预防心脏病目标',
    shortLabel: 'LDL-C',
    metaDescriptionEn:
      'Compare routine LDL-C hospital cutoffs against ESC/EAS prevention thresholds and learn why pairing with ApoB reveals hidden plaque risk.',
    formulaDisplay: 'Non-HDL = TC − HDL-C   |   1 mmol/L = 38.67 mg/dL',
    hospitalNormalEn: '< 3.4 mmol/L (< 130 mg/dL)',
    hospitalNormalZh: '< 3.4 mmol/L（< 130 mg/dL）',
    longevityOptimalEn: '< 2.2 mmol/L (< 85 mg/dL) with ApoB < 75 mg/dL',
    longevityOptimalZh: '< 2.2 mmol/L（配合 ApoB < 0.75 g/L）',
    whyItMattersEn:
      'Lifetime cumulative exposure to ApoB-containing LDL particles drives atherosclerosis over decades — keeping particles low early compounds huge cardiovascular dividends.',
    whyItMattersZh:
      '动脉粥样硬化取决于几十年累计的致病颗粒暴露量，越早将 LDL-C 与 ApoB 控制在低风险区间，终身血管获益越大。',
    interventionsEn: [
      'Add 10–15 g/day viscous soluble fiber (psyllium husk, oats, chia seeds).',
      'Shift dietary fat profile toward extra-virgin olive oil, avocado, and nuts.',
      'Request ApoB and one-time Lp(a) to confirm true particle count.',
      'Review individualized targets with a preventive cardiologist if persistently high.',
    ],
    interventionsZh: [
      '每日补充 10–15 g 水溶性纤维（车前子壳、燕麦、奇亚籽）。',
      '用特级初榨橄榄油、牛油果与坚果替代过多饱和脂肪。',
      '加测 ApoB 与终身基线 Lp(a)，确认真实致病颗粒数量。',
      '如长期偏高，请结合心内科医师评估个性化干预方案。',
    ],
    faqs: [
      { q: 'Why does my report allow LDL up to 3.4 mmol/L?', a: 'General population reference ranges reflect averages, not optimal lifetime atherosclerosis prevention.' },
      { q: 'When does LDL-C mislead?', a: 'In insulin resistance or high TG, small dense particles inflate ApoB even when LDL-C looks modest.' },
      { q: 'How to convert LDL mmol/L to mg/dL?', a: 'Multiply mmol/L by 38.67.' },
      { q: 'Is dietary cholesterol the main driver of LDL?', a: 'Saturated fat intake and hepatic clearance genetics typically dominate over dietary cholesterol alone.' },
    ],
    citations: ['Mach F et al. ESC/EAS Guidelines. Eur Heart J. 2020.', 'Sniderman AD et al. JAMA Cardiol. 2019.'],
  },
  {
    slug: 'fasting-insulin-homa-ir',
    indexId: 'homa_ir',
    titleEn: 'Fasting Insulin & HOMA-IR: 10-Year Early Metabolic Warning',
    titleZh: '空腹胰岛素与 HOMA-IR：比血糖异常早 10 年的代谢预警',
    shortLabel: 'HOMA-IR',
    metaDescriptionEn:
      'Exact Matthews (1985) HOMA-IR formula, unit conversion (µIU/mL vs pmol/L), and optimal insulin sensitivity targets.',
    formulaDisplay: 'HOMA-IR = (Glucose [mg/dL] × Insulin [µIU/mL]) ÷ 405',
    hospitalNormalEn: 'Insulin 2.6 – 24.9 µIU/mL (18 – 173 pmol/L)',
    hospitalNormalZh: '空腹胰岛素 18 – 173 pmol/L（2.6 – 24.9 µIU/mL）',
    longevityOptimalEn: 'Insulin < 6 µIU/mL (< 42 pmol/L); HOMA-IR < 1.0',
    longevityOptimalZh: '空腹胰岛素 < 42 pmol/L；HOMA-IR < 1.0',
    whyItMattersEn:
      'Your pancreas can overproduce insulin for a decade to mask rising resistance while fasting glucose still looks "perfect." HOMA-IR exposes that hidden effort immediately.',
    whyItMattersZh:
      '在空腹血糖变差前 10 年，胰腺可能已经在加班分泌过量胰岛素来硬撑血糖「正常」——HOMA-IR 能第一时间戳破这个假象。',
    interventionsEn: [
      'Build skeletal muscle via 2–3×/wk strength training (largest glucose sink in the body).',
      'Finish dinner 3 hours before bedtime and walk 15 minutes after meals.',
      'Replace refined carbs and sugary drinks with protein, fiber, and healthy fats.',
      'Protect 7.5+ hours of regular sleep to prevent cortisol-driven morning resistance.',
    ],
    interventionsZh: [
      '每周 2–3 次抗阻力量训练，扩大全身最大的血糖吸收池（骨骼肌）。',
      '睡前 3 小时停食，主餐后立即快走 15 分钟。',
      '用高纤维蔬菜、蛋白质与健康脂肪替代甜饮和精制主食。',
      '保证 7.5 小时规律睡眠，避免皮质醇推高晨间胰岛素抵抗。',
    ],
    faqs: [
      { q: 'How to convert pmol/L to µIU/mL?', a: 'Divide pmol/L by 6.945 (note: mIU/L equals µIU/mL).' },
      { q: 'Can you have high HOMA-IR with normal HbA1c?', a: 'Yes — that is the exact early pre-metabolic pattern longevity testing looks for.' },
      { q: 'What HOMA-IR score signals insulin resistance?', a: 'Scores ≥ 2.0 suggest emerging resistance; ≥ 2.5 strongly aligns with metabolic strain.' },
      { q: 'If I lack fasting insulin, what should I use?', a: 'Use the TyG Index inside VelaBio — it needs only fasting TG and glucose.' },
    ],
    citations: ['Matthews DR et al. Diabetologia. 1985;28(7):412–419.'],
  },
  {
    slug: 'alt-ast',
    key: 'alt',
    titleEn: 'ALT & AST Liver Enzymes: Early Fatty Liver (MASLD) Signals',
    titleZh: '谷丙（ALT）与谷草（AST）转氨酶：早期脂肪肝信号解读',
    shortLabel: 'ALT / AST',
    metaDescriptionEn:
      'Compare sex-specific hospital ALT/AST limits against tighter preventive liver longevity ranges and FIB-4 screening.',
    formulaDisplay: 'FIB-4 = (Age × AST) ÷ (Platelets × √ALT)',
    hospitalNormalEn: 'ALT: Male 9–50, Female 7–40 U/L; AST ≤ 40 U/L',
    hospitalNormalZh: 'ALT：男 9–50 / 女 7–40 U/L；AST ≤ 40 U/L',
    longevityOptimalEn: 'ALT: Male < 25, Female < 19 U/L; AST < 25 U/L',
    longevityOptimalZh: 'ALT：男 < 25 / 女 < 19 U/L；AST < 25 U/L',
    whyItMattersEn:
      'Many adults with early metabolic fatty liver carry ALT values in the 30s–40s that pass routine screening without warning. Pairing optimal ALT with FIB-4 catches silent hepatic strain early.',
    whyItMattersZh:
      '许多早期脂肪肝人群的 ALT 处于 30–40 U/L，医院不亮红灯，却已提示肝细胞代谢应激。结合 FIB-4 可更早介入逆转。',
    interventionsEn: [
      'Eliminate fructose-heavy beverages and refined sugars.',
      'Aim for 5–10% gradual weight loss if visceral fat or waist circumference is elevated.',
      'Avoid alcohol and review unnecessary supplements/NSAIDs with your doctor.',
      'Rest 72 hours after heavy weightlifting before testing (muscle soreness spikes AST/ALT).',
    ],
    interventionsZh: [
      '剔除含果糖饮料与过量添加糖。',
      '若腰围或内脏脂肪偏高，稳步减重 5–10% 可大幅改善肝内脂肪。',
      '严控酒精摄入，排查不必要的保健品与止痛药肝负荷。',
      '抽血前 72 小时暂停大重量力量训练，避免肌肉微损伤导致假性升高。',
    ],
    faqs: [
      { q: 'Why did my AST jump after leg day?', a: 'Skeletal muscle contains AST and ALT; heavy resistance workouts release both transiently for 3–5 days.' },
      { q: 'Does normal ALT guarantee zero fatty liver?', a: 'No — ultrasound or FibroScan plus TyG/waist give a fuller metabolic picture.' },
      { q: 'Are ALT/AST units universal?', a: 'Yes — U/L everywhere.' },
      { q: 'When should I check FIB-4?', a: 'Whenever age, AST, ALT, and platelets are available — VelaBio calculates it automatically.' },
    ],
    citations: ['AASLD Practice Guidance on MASLD. Hepatology. 2023.', 'Sterling RK et al. Hepatology. 2006.'],
  },
];

export const GUIDE_BY_SLUG: Record<string, BiomarkerGuide> = BIOMARKER_GUIDES.reduce(
  (acc, g) => {
    acc[g.slug] = g;
    return acc;
  },
  {} as Record<string, BiomarkerGuide>
);
