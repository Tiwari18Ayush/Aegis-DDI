import { pool } from '../config/db.js';

export const ddiRepository = {
  async findDrugsByNamesOrAliases(normalizedInputs) {
    if (!normalizedInputs.length) return [];

    const { rows } = await pool.query(
      `SELECT
         id,
         display_name,
         normalized_name,
         generic_aliases,
         drug_class,
         metabolic_pathway,
         is_narrow_therapeutic_index
       FROM drugs
       WHERE normalized_name = ANY($1::text[])
          OR generic_aliases && $1::text[]`,
      [normalizedInputs]
    );
    return rows;
  },

  async findKnownInteractionsByPairs(sortedPairs) {
    if (!sortedPairs.length) return [];

    const drugAIds = sortedPairs.map(([a]) => a);
    const drugBIds = sortedPairs.map(([, b]) => b);

    const { rows } = await pool.query(
      `SELECT
         ki.id,
         da.display_name AS drug_a,
         db.display_name AS drug_b,
         ki.severity,
         ki.interaction_type,
         ki.mechanism,
         ki.clinical_effect,
         ki.clinical_advice,
         ki.evidence_level
       FROM known_interactions ki
       JOIN drugs da ON da.id = ki.drug_a_id
       JOIN drugs db ON db.id = ki.drug_b_id
       JOIN UNNEST($1::int[], $2::int[]) AS target(a_id, b_id)
         ON ki.drug_a_id = target.a_id AND ki.drug_b_id = target.b_id`,
      [drugAIds, drugBIds]
    );
    return rows;
  },

  async createPrescription({
    patientLabel,
    inputDrugs,
    resolvedDrugs,
    unrecognizedDrugs,
    fastCheckFlags,
    status,
  }) {
    const { rows } = await pool.query(
      `INSERT INTO prescriptions (
         patient_label,
         input_drugs,
         resolved_drugs,
         unrecognized_drugs,
         fast_check_flags,
         status
       )
       VALUES ($1, $2::jsonb, $3::jsonb, $4::jsonb, $5::jsonb, $6)
       RETURNING *`,
      [
        patientLabel || null,
        JSON.stringify(inputDrugs),
        JSON.stringify(resolvedDrugs),
        JSON.stringify(unrecognizedDrugs),
        JSON.stringify(fastCheckFlags),
        status,
      ]
    );
    return rows[0];
  },

  async findPrescriptionById(id) {
    const { rows } = await pool.query(
      `SELECT * FROM prescriptions WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  },
};