import { pool } from './db.js';

const SEED_DRUGS = [
  { display: 'Warfarin', normalized: 'warfarin', aliases: ['coumadin', 'warf'], drugClass: 'Vitamin K Antagonist Anticoagulant', pathway: 'CYP2C9, CYP1A2, CYP3A4', nti: true },
  { display: 'Apixaban', normalized: 'apixaban', aliases: ['eliquis'], drugClass: 'Direct Factor Xa Inhibitor (DOAC)', pathway: 'CYP3A4, P-gp', nti: false },
  { display: 'Clopidogrel', normalized: 'clopidogrel', aliases: ['plavix', 'clopilet'], drugClass: 'P2Y12 Platelet Inhibitor', pathway: 'CYP2C19 (prodrug activation)', nti: false },
  { display: 'Aspirin', normalized: 'aspirin', aliases: ['ecosprin', 'disprin'], drugClass: 'Salicylate NSAID / Antiplatelet', pathway: 'Hepatic esterases / Renal', nti: false },
  { display: 'Ibuprofen', normalized: 'ibuprofen', aliases: ['brufen', 'advil'], drugClass: 'Non-Selective NSAID', pathway: 'CYP2C9', nti: false },
  { display: 'Diclofenac', normalized: 'diclofenac', aliases: ['voveran', 'voltaren'], drugClass: 'Non-Selective NSAID', pathway: 'CYP2C9, UGT2B7', nti: false },
  { display: 'Simvastatin', normalized: 'simvastatin', aliases: ['zocor', 'simvotin'], drugClass: 'HMG-CoA Reductase Inhibitor (Statin)', pathway: 'CYP3A4, OATP1B1', nti: false },
  { display: 'Atorvastatin', normalized: 'atorvastatin', aliases: ['lipitor', 'atorva'], drugClass: 'HMG-CoA Reductase Inhibitor (Statin)', pathway: 'CYP3A4, OATP1B1', nti: false },
  { display: 'Rosuvastatin', normalized: 'rosuvastatin', aliases: ['crestor', 'rosuvas'], drugClass: 'HMG-CoA Reductase Inhibitor (Statin)', pathway: 'Minimal CYP; OATP1B1 / BCRP', nti: false },
  { display: 'Clarithromycin', normalized: 'clarithromycin', aliases: ['biaxin', 'claribid'], drugClass: 'Macrolide Antibiotic', pathway: 'Strong CYP3A4 & P-gp Inhibitor', nti: false },
  { display: 'Azithromycin', normalized: 'azithromycin', aliases: ['zithromax', 'azithral'], drugClass: 'Macrolide Antibiotic', pathway: 'Biliary excretion (Non-CYP3A4)', nti: false },
  { display: 'Ciprofloxacin', normalized: 'ciprofloxacin', aliases: ['cipro', 'ciplox'], drugClass: 'Fluoroquinolone Antibiotic', pathway: 'CYP1A2 Inhibitor; Renal', nti: false },
  { display: 'Levofloxacin', normalized: 'levofloxacin', aliases: ['levaquin', 'levoflox'], drugClass: 'Fluoroquinolone Antibiotic', pathway: 'Primarily Renal', nti: false },
  { display: 'Rifampin', normalized: 'rifampin', aliases: ['rifampicin', 'r-cin'], drugClass: 'Rifamycin Antimycobacterial', pathway: 'Potent CYP3A4, 2C9, 2C19, P-gp Inducer', nti: false },
  { display: 'Fluconazole', normalized: 'fluconazole', aliases: ['diflucan', 'forcan'], drugClass: 'Triazole Antifungal', pathway: 'Strong CYP2C9, 2C19, 3A4 Inhibitor', nti: false },
  { display: 'Sildenafil', normalized: 'sildenafil', aliases: ['viagra', 'manforce'], drugClass: 'PDE5 Inhibitor', pathway: 'CYP3A4, CYP2C9', nti: false },
  { display: 'Nitroglycerin', normalized: 'nitroglycerin', aliases: ['nitrostat', 'angispan'], drugClass: 'Organic Nitrate Vasodilator', pathway: 'Nitric Oxide / cGMP Donor', nti: false },
  { display: 'Isosorbide Mononitrate', normalized: 'isosorbide mononitrate', aliases: ['imdur', 'monotrate'], drugClass: 'Long-Acting Nitrate Vasodilator', pathway: 'Hepatic denitration / Renal', nti: false },
  { display: 'Amlodipine', normalized: 'amlodipine', aliases: ['norvasc', 'stamlo'], drugClass: 'Dihydropyridine Calcium Channel Blocker', pathway: 'CYP3A4 substrate', nti: false },
  { display: 'Lisinopril', normalized: 'lisinopril', aliases: ['zestril', 'listril'], drugClass: 'ACE Inhibitor', pathway: 'Unchanged Renal Excretion', nti: false },
  { display: 'Losartan', normalized: 'losartan', aliases: ['cozaar', 'losar'], drugClass: 'Angiotensin II Receptor Blocker (ARB)', pathway: 'CYP2C9, CYP3A4', nti: false },
  { display: 'Spironolactone', normalized: 'spironolactone', aliases: ['aldactone'], drugClass: 'Potassium-Sparing Diuretic / MRA', pathway: 'Hepatic / Renal', nti: false },
  { display: 'Furosemide', normalized: 'furosemide', aliases: ['lasix'], drugClass: 'Loop Diuretic', pathway: 'Renal tubular secretion', nti: false },
  { display: 'Digoxin', normalized: 'digoxin', aliases: ['lanoxin'], drugClass: 'Cardiac Glycoside', pathway: 'P-gp substrate; Renal', nti: true },
  { display: 'Amiodarone', normalized: 'amiodarone', aliases: ['cordarone'], drugClass: 'Class III Antiarrhythmic', pathway: 'Inhibits CYP2C9, 3A4, 2D6, P-gp', nti: true },
  { display: 'Metoprolol', normalized: 'metoprolol', aliases: ['lopressor', 'betaloc'], drugClass: 'Beta-1 Selective Blocker', pathway: 'CYP2D6 substrate', nti: false },
  { display: 'Verapamil', normalized: 'verapamil', aliases: ['calaptin', 'isoptin'], drugClass: 'Non-Dihydropyridine CCB', pathway: 'Moderate CYP3A4 & P-gp Inhibitor', nti: false },
  { display: 'Fluoxetine', normalized: 'fluoxetine', aliases: ['prozac', 'fludac'], drugClass: 'SSRI Antidepressant', pathway: 'Strong CYP2D6 & 2C19 Inhibitor', nti: false },
  { display: 'Sertraline', normalized: 'sertraline', aliases: ['zoloft', 'daxid'], drugClass: 'SSRI Antidepressant', pathway: 'CYP2B6, 2C19', nti: false },
  { display: 'Tramadol', normalized: 'tramadol', aliases: ['ultram', 'tramazac'], drugClass: 'Centrally Acting Opioid Analgesic', pathway: 'CYP2D6 (to O-desmethyltramadol)', nti: false },
  { display: 'Linezolid', normalized: 'linezolid', aliases: ['zyvox', 'lizolid'], drugClass: 'Oxazolidinone Antibiotic (Weak MAOI)', pathway: 'Non-enzymatic oxidation', nti: false },
  { display: 'Lithium', normalized: 'lithium', aliases: ['lithosun'], drugClass: 'Mood Stabilizer', pathway: '100% Renal (Na+ competition)', nti: true },
  { display: 'Carbamazepine', normalized: 'carbamazepine', aliases: ['tegretol', 'zen'], drugClass: 'Anticonvulsant', pathway: 'Potent CYP3A4 Inducer & Substrate', nti: true },
  { display: 'Phenytoin', normalized: 'phenytoin', aliases: ['dilantin', 'eptoin'], drugClass: 'Hydantoin Anticonvulsant', pathway: 'CYP2C9, 2C19; Induces CYP3A4', nti: true },
  { display: 'Metformin', normalized: 'metformin', aliases: ['glucophage', 'glycomet'], drugClass: 'Biguanide Antihyperglycemic', pathway: 'Unchanged Renal OCT2/MATE', nti: false },
  { display: 'Omeprazole', normalized: 'omeprazole', aliases: ['prilosec', 'omez'], drugClass: 'Proton Pump Inhibitor (PPI)', pathway: 'Strong CYP2C19 Inhibitor', nti: false },
];

const SEED_INTERACTIONS = [
  // CONTRAINDICATED (7)
  {
    a: 'simvastatin', b: 'clarithromycin', severity: 'CONTRAINDICATED', type: 'Pharmacokinetic',
    mechanism: 'Potent CYP3A4 and OATP1B1 inhibition increases simvastatin AUC ~10-fold.',
    effect: 'Severe myopathy and rhabdomyolysis',
    advice: 'Suspend simvastatin during clarithromycin therapy or switch antibiotic to Azithromycin.',
    evidence: 'Established',
  },
  {
    a: 'sildenafil', b: 'nitroglycerin', severity: 'CONTRAINDICATED', type: 'Pharmacodynamic',
    mechanism: 'Synergistic nitric oxide / cGMP accumulation causes precipitous vasodilation.',
    effect: 'Refractory systemic hypotension and myocardial ischemia',
    advice: 'Strictly contraindicated within 24 hours of sildenafil administration.',
    evidence: 'Established',
  },
  {
    a: 'sildenafil', b: 'isosorbide mononitrate', severity: 'CONTRAINDICATED', type: 'Pharmacodynamic',
    mechanism: 'Additive nitric oxide-mediated cGMP vasodilation.',
    effect: 'Life-threatening hypotensive shock',
    advice: 'Contraindicated; consider non-nitrate antianginal therapy (e.g., beta-blocker or CCB).',
    evidence: 'Established',
  },
  {
    a: 'fluoxetine', b: 'linezolid', severity: 'CONTRAINDICATED', type: 'Pharmacodynamic',
    mechanism: 'Reversible non-selective MAO inhibition by linezolid combined with SSRI serotonin reuptake blockade.',
    effect: 'Serotonin syndrome (hyperthermia, rigidity, autonomic instability)',
    advice: 'Contraindicated. Allow a 5-week washout after stopping fluoxetine before starting linezolid.',
    evidence: 'Established',
  },
  {
    a: 'sertraline', b: 'linezolid', severity: 'CONTRAINDICATED', type: 'Pharmacodynamic',
    mechanism: 'Combined serotonin reuptake inhibition and MAO-A blockade.',
    effect: 'Acute serotonin toxicity',
    advice: 'Contraindicated unless life-threatening VRE/MRSA infection leaves no alternative under ICU monitoring.',
    evidence: 'Established',
  },
  {
    a: 'simvastatin', b: 'rifampin', severity: 'CONTRAINDICATED', type: 'Pharmacokinetic',
    mechanism: 'Rifampin strongly induces CYP3A4 and P-gp, reducing active simvastatin acid levels by >85%.',
    effect: 'Complete loss of lipid-lowering efficacy',
    advice: 'Avoid combination or switch to a non-CYP3A4 statin (Rosuvastatin) with lipid monitoring.',
    evidence: 'Established',
  },
  {
    a: 'clopidogrel', b: 'omeprazole', severity: 'CONTRAINDICATED', type: 'Pharmacokinetic',
    mechanism: 'Omeprazole strongly inhibits CYP2C19, blocking conversion of clopidogrel into its active metabolite.',
    effect: 'Reduced platelet inhibition and elevated stent thrombosis / MI risk',
    advice: 'Replace omeprazole with Pantoprazole, which has minimal CYP2C19 inhibition.',
    evidence: 'Established',
  },

  // MAJOR (15)
  {
    a: 'warfarin', b: 'aspirin', severity: 'MAJOR', type: 'Pharmacodynamic',
    mechanism: 'Combined Vitamin K antagonism, COX-1 platelet inhibition, and gastric mucosal erosion.',
    effect: 'Multiplied major GI and intracranial hemorrhage risk',
    advice: 'Avoid routine co-administration unless indicated (e.g., mechanical valve); add PPI and monitor INR closely.',
    evidence: 'Established',
  },
  {
    a: 'warfarin', b: 'ibuprofen', severity: 'MAJOR', type: 'Both (PK + PD)',
    mechanism: 'Platelet inhibition, GI ulceration, and CYP2C9 competition elevate INR.',
    effect: 'Severe gastrointestinal hemorrhage',
    advice: 'Avoid NSAIDs with warfarin; use Acetaminophen/Paracetamol (<=2 g/day) for analgesia.',
    evidence: 'Established',
  },
  {
    a: 'warfarin', b: 'fluconazole', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'Potent CYP2C9 inhibition dramatically reduces S-warfarin clearance.',
    effect: 'Supratherapeutic INR spikes and hemorrhage',
    advice: 'Reduce empiric warfarin dose by 25-50% and check INR within 48-72 hours.',
    evidence: 'Established',
  },
  {
    a: 'warfarin', b: 'amiodarone', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'Amiodarone inhibits CYP2C9 and CYP3A4 with a prolonged elimination half-life.',
    effect: 'Sustained elevation in warfarin concentration and bleeding risk',
    advice: 'Reduce warfarin dose by 30-50% upon starting amiodarone and monitor INR weekly.',
    evidence: 'Established',
  },
  {
    a: 'warfarin', b: 'rifampin', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'Potent CYP2C9/3A4 induction accelerates warfarin hepatic clearance.',
    effect: 'Subtherapeutic INR and thromboembolism',
    advice: 'Avoid if possible; if unavoidable, anticipate 2x warfarin dose escalation and monitor INR every 2-3 days.',
    evidence: 'Established',
  },
  {
    a: 'apixaban', b: 'rifampin', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'Dual CYP3A4 and P-gp induction cuts apixaban plasma exposure by ~54%.',
    effect: 'Ischemic stroke or DVT/PE recurrence',
    advice: 'Avoid concomitant use; switch to warfarin with close INR titration if rifampin is required.',
    evidence: 'Established',
  },
  {
    a: 'lisinopril', b: 'spironolactone', severity: 'MAJOR', type: 'Pharmacodynamic',
    mechanism: 'Dual RAAS and aldosterone blockade impairs renal potassium excretion.',
    effect: 'Life-threatening hyperkalemia and arrhythmias',
    advice: 'Monitor serum potassium and creatinine within 5-7 days; discontinue potassium supplements.',
    evidence: 'Established',
  },
  {
    a: 'losartan', b: 'spironolactone', severity: 'MAJOR', type: 'Pharmacodynamic',
    mechanism: 'Additive suppression of aldosterone-mediated potassium wasting.',
    effect: 'Severe hyperkalemia',
    advice: 'Check baseline and follow-up serum K+ and eGFR; keep spironolactone <=25 mg/day if combined.',
    evidence: 'Established',
  },
  {
    a: 'lisinopril', b: 'ibuprofen', severity: 'MAJOR', type: 'Pharmacodynamic',
    mechanism: 'NSAIDs block prostaglandin-mediated afferent arteriolar dilation while ACE inhibitors dilate efferent arterioles.',
    effect: 'Acute Kidney Injury (AKI) and blunted antihypertensive efficacy',
    advice: 'Avoid chronic NSAID use; ensure adequate hydration and monitor serum creatinine.',
    evidence: 'Established',
  },
  {
    a: 'fluoxetine', b: 'tramadol', severity: 'MAJOR', type: 'Both (PK + PD)',
    mechanism: 'Additive serotonergic excess plus CYP2D6 inhibition blocking active tramadol metabolite formation.',
    effect: 'Serotonin syndrome, reduced analgesia, and lowered seizure threshold',
    advice: 'Avoid combination; select a non-serotonergic analgesic.',
    evidence: 'Established',
  },
  {
    a: 'digoxin', b: 'amiodarone', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'P-gp inhibition and reduced renal/non-renal clearance double serum digoxin concentrations.',
    effect: 'Digoxin toxicity (arrhythmias, nausea, visual halos)',
    advice: 'Halve the digoxin dose immediately when initiating amiodarone and monitor serum digoxin levels.',
    evidence: 'Established',
  },
  {
    a: 'digoxin', b: 'verapamil', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'P-gp inhibition raises digoxin levels by 50-75% alongside additive AV nodal blockade.',
    effect: 'Digoxin toxicity and complete heart block / severe bradycardia',
    advice: 'Reduce digoxin dose by 25-50% and monitor ECG and heart rate.',
    evidence: 'Established',
  },
  {
    a: 'metoprolol', b: 'verapamil', severity: 'MAJOR', type: 'Pharmacodynamic',
    mechanism: 'Additive negative chronotropic and inotropic effects on SA and AV nodes.',
    effect: 'Profound bradycardia, AV block, and decompensated heart failure',
    advice: 'Avoid combination unless under specialist cardiology supervision with ECG monitoring.',
    evidence: 'Established',
  },
  {
    a: 'lithium', b: 'ibuprofen', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'Prostaglandin inhibition reduces renal blood flow and increases proximal tubular lithium reabsorption.',
    effect: 'Neurotoxic lithium toxicity (tremor, ataxia, confusion)',
    advice: 'Avoid NSAIDs; monitor serum lithium levels within 4-5 days if any NSAID is introduced.',
    evidence: 'Established',
  },
  {
    a: 'lithium', b: 'lisinopril', severity: 'MAJOR', type: 'Pharmacokinetic',
    mechanism: 'Reduced aldosterone and GFR decrease renal lithium clearance.',
    effect: 'Acute-on-chronic lithium toxicity',
    advice: 'Monitor serum lithium concentration closely during ACE inhibitor initiation or dose titration.',
    evidence: 'Established',
  },

  // MODERATE (4)
  {
    a: 'atorvastatin', b: 'amlodipine', severity: 'MODERATE', type: 'Pharmacokinetic',
    mechanism: 'Weak CYP3A4 competition causes a modest (~18%) rise in atorvastatin systemic exposure.',
    effect: 'Slightly increased myalgia risk',
    advice: 'Safe to co-administer; counsel patient to report unexplained muscle pain or weakness.',
    evidence: 'Probable',
  },
  {
    a: 'metformin', b: 'furosemide', severity: 'MODERATE', type: 'Pharmacokinetic',
    mechanism: 'Furosemide increases metformin Cmax by ~22% and alters renal tubular cation transport.',
    effect: 'Increased GI intolerance or lactic acidosis risk in renal impairment',
    advice: 'Monitor renal function (eGFR) and blood glucose when adjusting diuretic dosing.',
    evidence: 'Probable',
  },
  {
    a: 'fluoxetine', b: 'metoprolol', severity: 'MODERATE', type: 'Pharmacokinetic',
    mechanism: 'Potent CYP2D6 inhibition by fluoxetine slows metoprolol hepatic clearance.',
    effect: 'Excessive bradycardia and hypotension',
    advice: 'Monitor resting heart rate and blood pressure; consider switching beta-blocker to Bisoprolol or Atenolol.',
    evidence: 'Established',
  },
  {
    a: 'carbamazepine', b: 'diclofenac', severity: 'MODERATE', type: 'Pharmacokinetic',
    mechanism: 'CYP2C9/3A4 induction modestly accelerates diclofenac clearance.',
    effect: 'Reduced analgesic efficacy',
    advice: 'Monitor symptom control; adjust analgesic regimen if pain remains uncontrolled.',
    evidence: 'Probable',
  },
];

async function initDb() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS drugs (
        id SERIAL PRIMARY KEY,
        display_name VARCHAR(150) NOT NULL,
        normalized_name VARCHAR(150) UNIQUE NOT NULL,
        generic_aliases TEXT[] NOT NULL DEFAULT '{}',
        drug_class VARCHAR(150) NOT NULL,
        metabolic_pathway VARCHAR(180) NOT NULL,
        is_narrow_therapeutic_index BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_drugs_aliases ON drugs USING GIN (generic_aliases);

      CREATE TABLE IF NOT EXISTS known_interactions (
        id SERIAL PRIMARY KEY,
        drug_a_id INT NOT NULL REFERENCES drugs(id) ON DELETE CASCADE,
        drug_b_id INT NOT NULL REFERENCES drugs(id) ON DELETE CASCADE,
        severity VARCHAR(30) NOT NULL CHECK (severity IN ('CONTRAINDICATED', 'MAJOR', 'MODERATE', 'MINOR')),
        interaction_type VARCHAR(40) NOT NULL,
        mechanism TEXT NOT NULL,
        clinical_effect TEXT NOT NULL,
        clinical_advice TEXT NOT NULL,
        evidence_level VARCHAR(30) NOT NULL DEFAULT 'Established',
        CONSTRAINT unique_drug_pair UNIQUE (drug_a_id, drug_b_id),
        CONSTRAINT ordered_drug_pair CHECK (drug_a_id < drug_b_id)
      );

      CREATE TABLE IF NOT EXISTS prescriptions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        patient_label VARCHAR(120),
        input_drugs JSONB NOT NULL,
        resolved_drugs JSONB NOT NULL DEFAULT '[]'::jsonb,
        unrecognized_drugs JSONB NOT NULL DEFAULT '[]'::jsonb,
        fast_check_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
        ai_analysis JSONB,
        status VARCHAR(30) NOT NULL DEFAULT 'FAST_CHECKED',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    for (const d of SEED_DRUGS) {
      await client.query(
        `INSERT INTO drugs (
           display_name, normalized_name, generic_aliases, drug_class, metabolic_pathway, is_narrow_therapeutic_index
         )
         VALUES ($1, $2, $3::text[], $4, $5, $6)
         ON CONFLICT (normalized_name) DO NOTHING`,
        [d.display, d.normalized, d.aliases, d.drugClass, d.pathway, d.nti]
      );
    }

    const { rows: drugRows } = await client.query('SELECT id, normalized_name FROM drugs');
    const idByName = Object.fromEntries(drugRows.map((r) => [r.normalized_name, r.id]));

    for (const item of SEED_INTERACTIONS) {
      const id1 = idByName[item.a];
      const id2 = idByName[item.b];
      if (!id1 || !id2) {
        throw new Error(`Missing seed drug reference for pair: ${item.a} + ${item.b}`);
      }
      const [drugAId, drugBId] = id1 < id2 ? [id1, id2] : [id2, id1];

      await client.query(
        `INSERT INTO known_interactions (
           drug_a_id, drug_b_id, severity, interaction_type, mechanism, clinical_effect, clinical_advice, evidence_level
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (drug_a_id, drug_b_id) DO NOTHING`,
        [drugAId, drugBId, item.severity, item.type, item.mechanism, item.effect, item.advice, item.evidence]
      );
    }

    await client.query('COMMIT');
    console.log(`Seeded ${SEED_DRUGS.length} drugs and ${SEED_INTERACTIONS.length} interactions successfully.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Database initialization failed:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

initDb();