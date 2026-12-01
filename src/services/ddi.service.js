import { ddiRepository } from '../repositories/ddi.repository.js';
import { ApiError } from '../utils/ApiError.js';

const SEVERITY_RANK = {
  CONTRAINDICATED: 4,
  MAJOR: 3,
  MODERATE: 2,
  MINOR: 1,
  NONE: 0,
};

function buildCanonicalPairs(uniqueDrugs) {
  const pairs = [];
  for (let i = 0; i < uniqueDrugs.length; i++) {
    for (let j = i + 1; j < uniqueDrugs.length; j++) {
      const a = uniqueDrugs[i].id;
      const b = uniqueDrugs[j].id;
      pairs.push(a < b ? [a, b] : [b, a]);
    }
  }
  return pairs;
}

export const ddiService = {
  async evaluatePrescription({ drugs, patientLabel }) {
    const normalizedInput = [
      ...new Set(
        drugs
          .map((d) => String(d).trim().toLowerCase())
          .filter(Boolean)
      ),
    ];

    if (normalizedInput.length < 2) {
      throw new ApiError(400, 'Provide at least two distinct drug names to check interactions.');
    }

    const dbMatches = await ddiRepository.findDrugsByNamesOrAliases(normalizedInput);

    const lookupMap = new Map();
    for (const drug of dbMatches) {
      lookupMap.set(drug.normalized_name, drug);
      for (const alias of drug.generic_aliases || []) {
        lookupMap.set(alias.toLowerCase(), drug);
      }
    }

    const uniqueMatchedMap = new Map();
    const unrecognizedDrugs = [];

    for (const token of normalizedInput) {
      const matched = lookupMap.get(token);
      if (matched) {
        uniqueMatchedMap.set(matched.id, matched);
      } else {
        unrecognizedDrugs.push(token);
      }
    }

    const matchedDrugs = [...uniqueMatchedMap.values()];
    const canonicalPairs = buildCanonicalPairs(matchedDrugs);

    const rawFlags = await ddiRepository.findKnownInteractionsByPairs(canonicalPairs);
    const fastCheckFlags = rawFlags.sort(
      (a, b) => (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0)
    );

    const highestSeverity = fastCheckFlags[0]?.severity || 'NONE';
    const ntiAlerts = matchedDrugs
      .filter((d) => d.is_narrow_therapeutic_index)
      .map((d) => `${d.display_name} (${d.drug_class}) is a Narrow Therapeutic Index medication.`);

    const resolvedDrugs = matchedDrugs.map((d) => ({
      id: d.id,
      name: d.display_name,
      drugClass: d.drug_class,
      metabolicPathway: d.metabolic_pathway,
      isNarrowTherapeuticIndex: d.is_narrow_therapeutic_index,
    }));

    const prescription = await ddiRepository.createPrescription({
      patientLabel,
      inputDrugs: normalizedInput,
      resolvedDrugs,
      unrecognizedDrugs,
      fastCheckFlags,
      status: 'FAST_CHECKED',
    });

    return {
      prescriptionId: prescription.id,
      status: prescription.status,
      highestSeverity,
      matchedDrugs: resolvedDrugs,
      unrecognizedDrugs,
      ntiAlerts,
      interactionsFound: fastCheckFlags.length,
      fastCheckFlags,
      createdAt: prescription.created_at,
    };
  },

  async getPrescriptionReport(id) {
    const prescription = await ddiRepository.findPrescriptionById(id);
    if (!prescription) {
      throw new ApiError(404, 'Prescription record not found.');
    }
    return prescription;
  },
};