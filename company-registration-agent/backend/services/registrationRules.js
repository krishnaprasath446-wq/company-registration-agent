/**
 * registrationRules.js
 *
 * Deterministic, verified registration rules for Indian business structures.
 * Sources:
 *   - MCA: https://www.mca.gov.in/
 *   - Startup India: https://www.startupindia.gov.in/
 *   - GST Portal: https://www.gst.gov.in/
 *
 * The AI agent reads from this file. Legal rules are NEVER invented by the LLM.
 * Last verified: December 2024
 */

const RULES = {
  'Private Limited Company': {
    registrationType:   'Private Limited Company',
    governingAct:       'Companies Act, 2013',
    registrationForm:   'SPICe+ (INC-32)',
    registrationBody:   'Ministry of Corporate Affairs (MCA)',
    officialSource:     'https://www.mca.gov.in/',
    minFounders:        2,
    maxFounders:        200,
    minDirectors:       2,
    maxDirectors:       15,
    liability:          'Limited',
    legalEntity:        true,
    suitableFor:        ['Startups seeking investment', 'Tech companies', 'Businesses with multiple founders', 'Companies planning future growth'],
    notSuitableFor:     ['Solo entrepreneurs (use OPC)', 'Very small businesses with no growth plans'],
    pros: [
      'Separate legal entity from founders',
      'Limited liability — personal assets protected',
      'Easier to raise equity investment from VCs and angels',
      'Preferred by institutional investors and large clients',
      'Can issue ESOPs to employees',
    ],
    cons: [
      'Higher compliance burden (annual filings, board meetings)',
      'Minimum paid-up capital requirement',
      'Cannot be a single-person company',
      'More expensive to set up and maintain',
    ],
    requiredDocuments: [
      'PAN Card of all directors',
      'Aadhaar Card of all directors',
      'Passport-size photograph of all directors',
      'Address proof of all directors (utility bill or bank statement)',
      'Proof of registered office address (utility bill + NOC from owner)',
      'Digital Signature Certificate (DSC) of all directors',
      'Director Identification Number (DIN) for all directors',
      'Memorandum of Association (MOA)',
      'Articles of Association (AOA)',
    ],
    registrationSteps: [
      'Obtain DSC for all proposed directors',
      'Apply for DIN via SPICe+ form',
      'Name approval via RUN (Reserve Unique Name) on MCA portal',
      'File SPICe+ (INC-32) with MOA and AOA',
      'Receive Certificate of Incorporation from ROC',
      'Apply for PAN and TAN of company',
      'Open company bank account',
      'Register for GST if annual turnover exceeds ₹20 lakhs',
    ],
    estimatedTimeline: '15–20 working days',
    approximateCost:   '₹6,000–₹30,000 (government fees, varies by capital)',
    lastVerifiedAt:    '2024-12-01',
  },

  'Limited Liability Partnership': {
    registrationType:   'Limited Liability Partnership',
    governingAct:       'Limited Liability Partnership Act, 2008',
    registrationForm:   'FiLLiP (Form for incorporation of LLP)',
    registrationBody:   'Ministry of Corporate Affairs (MCA)',
    officialSource:     'https://www.mca.gov.in/',
    minFounders:        2,
    maxFounders:        null, // no upper limit
    liability:          'Limited',
    legalEntity:        true,
    suitableFor:        ['Professional services (CA, CS, lawyers)', 'Consulting firms', 'Service-based businesses', 'Medium-scale businesses needing flexibility'],
    notSuitableFor:     ['Businesses seeking equity investment', 'Companies wanting to issue ESOPs'],
    pros: [
      'Lower compliance compared to Pvt Ltd',
      'Flexible profit-sharing structure',
      'No minimum capital requirement',
      'Partners have limited liability',
      'Separate legal entity',
    ],
    cons: [
      'Cannot raise equity investment',
      'Cannot issue ESOPs',
      'Less credibility than Pvt Ltd for investor-funded businesses',
      'Annual LLP Form 11 and Form 8 must be filed',
    ],
    requiredDocuments: [
      'PAN Card of all partners',
      'Aadhaar Card of all partners',
      'Passport-size photograph of all partners',
      'Address proof of all partners',
      'Proof of registered office address',
      'Digital Signature Certificate (DSC) of designated partners',
      'Designated Partner Identification Number (DPIN)',
      'LLP Agreement (must be filed within 30 days of incorporation)',
    ],
    registrationSteps: [
      'Obtain DSC for designated partners',
      'Apply for DPIN',
      'Name approval via RUN-LLP on MCA portal',
      'File FiLLiP form for incorporation',
      'Receive Certificate of Incorporation',
      'Draft and file LLP Agreement (Form 3) within 30 days',
      'Apply for PAN and TAN',
      'Register for GST if applicable',
    ],
    estimatedTimeline: '10–15 working days',
    approximateCost:   '₹5,000–₹15,000',
    lastVerifiedAt:    '2024-12-01',
  },

  'One Person Company': {
    registrationType:   'One Person Company',
    governingAct:       'Companies Act, 2013 (Section 2(62))',
    registrationForm:   'SPICe+ (INC-32)',
    registrationBody:   'Ministry of Corporate Affairs (MCA)',
    officialSource:     'https://www.mca.gov.in/',
    minFounders:        1,
    maxFounders:        1,
    minDirectors:       1,
    liability:          'Limited',
    legalEntity:        true,
    suitableFor:        ['Solo entrepreneurs wanting corporate status', 'Freelancers scaling to a company', 'Small businesses with single owner'],
    notSuitableFor:     ['Businesses with multiple founders', 'Non-resident Indians (NRIs) and foreign nationals'],
    pros: [
      'Single owner — full control',
      'Limited liability protection',
      'Separate legal entity',
      'Easier to convert to Pvt Ltd later',
      'Lower compliance than Pvt Ltd',
    ],
    cons: [
      'Only Indian residents can form OPC',
      'Cannot invite equity investment or have more than one member',
      'Must appoint a nominee director',
      'Annual turnover limited to ₹2 crores (after which conversion is mandatory)',
    ],
    requiredDocuments: [
      'PAN Card of director',
      'Aadhaar Card of director',
      'Passport-size photograph',
      'Address proof of director',
      'Proof of registered office address',
      'Digital Signature Certificate (DSC)',
      'Director Identification Number (DIN)',
      'Nominee details and consent (Form INC-3)',
      'Memorandum of Association (MOA)',
      'Articles of Association (AOA)',
    ],
    registrationSteps: [
      'Obtain DSC',
      'Apply for DIN',
      'Name reservation via RUN',
      'File SPICe+ with MOA, AOA, and nominee consent',
      'Receive Certificate of Incorporation',
      'Apply for PAN and TAN',
      'Open bank account',
    ],
    estimatedTimeline: '10–15 working days',
    approximateCost:   '₹5,000–₹15,000',
    lastVerifiedAt:    '2024-12-01',
  },

  'Partnership Firm': {
    registrationType:   'Partnership Firm',
    governingAct:       'Indian Partnership Act, 1932',
    registrationForm:   'Application to Registrar of Firms (State-specific)',
    registrationBody:   'Registrar of Firms (State Government)',
    officialSource:     'https://www.mca.gov.in/',
    minFounders:        2,
    maxFounders:        50,
    liability:          'Unlimited',
    legalEntity:        false,
    suitableFor:        ['Small trading businesses', 'Family businesses', 'Businesses with 2–50 partners', 'Low-capital informal setups'],
    notSuitableFor:     ['Tech startups', 'Businesses planning investment', 'Businesses where liability protection is needed'],
    pros: [
      'Simple to form — only a partnership deed needed',
      'No mandatory government registration (optional but recommended)',
      'Flexible profit-sharing and management',
      'Minimal compliance requirements',
    ],
    cons: [
      'Unlimited liability — personal assets at risk',
      'No separate legal entity',
      'Cannot raise equity investment',
      'Dissolves on death or exit of a partner',
    ],
    requiredDocuments: [
      'Partnership Deed (stamped and notarised)',
      'PAN Card of all partners',
      'Aadhaar Card of all partners',
      'Address proof of all partners',
      'Proof of business address',
      'Passport-size photographs',
    ],
    registrationSteps: [
      'Draft Partnership Deed with profit-sharing ratio',
      'Get deed stamped and notarised',
      'Apply to Registrar of Firms (optional but recommended)',
      'Obtain certificate of registration from Registrar',
      'Apply for PAN of firm',
      'Open firm bank account',
      'Register for GST if applicable',
    ],
    estimatedTimeline: '7–14 working days (if registered)',
    approximateCost:   '₹1,000–₹5,000',
    lastVerifiedAt:    '2024-12-01',
  },

  'Sole Proprietorship': {
    registrationType:   'Sole Proprietorship',
    governingAct:       'No specific governing act — governed by Income Tax Act, GST Act, etc.',
    registrationForm:   'No central registration — register as per business type',
    registrationBody:   'Various (GST, Shops & Establishments, MSME)',
    officialSource:     'https://www.startupindia.gov.in/',
    minFounders:        1,
    maxFounders:        1,
    liability:          'Unlimited',
    legalEntity:        false,
    suitableFor:        ['Freelancers', 'Small shopkeepers', 'Solo service providers', 'Businesses with very low risk'],
    notSuitableFor:     ['Businesses planning growth or investment', 'Businesses where liability protection is needed'],
    pros: [
      'Easiest and cheapest to start',
      'No formal registration required (GST / Shops Act registration sufficient)',
      'Full control and decision-making',
      'All profits belong to owner',
    ],
    cons: [
      'Unlimited personal liability',
      'No separate legal entity',
      'Hard to raise funding',
      'Business ends if owner dies or becomes incapacitated',
    ],
    requiredDocuments: [
      'PAN Card of proprietor',
      'Aadhaar Card',
      'Bank account in proprietor name',
      'GST Registration (if turnover exceeds ₹20 lakhs or ₹10 lakhs in NE states)',
      'Shops & Establishments Registration (if applicable)',
      'MSME / Udyam Registration (optional but beneficial)',
    ],
    registrationSteps: [
      'Open a bank account in your name',
      'Apply for GST registration if applicable',
      'Register under Shops & Establishments Act with local authority',
      'Apply for MSME/Udyam registration for benefits',
      'Obtain any industry-specific licences',
    ],
    estimatedTimeline: '3–7 working days',
    approximateCost:   '₹500–₹3,000',
    lastVerifiedAt:    '2024-12-01',
  },
}

/**
 * Returns the full rules object for a given structure.
 * Returns null if not found.
 */
const getRulesFor = (structureType) => RULES[structureType] || null

/**
 * Returns a comparison summary of all structures.
 */
const getAllStructuresSummary = () =>
  Object.values(RULES).map(({ registrationType, minFounders, maxFounders, liability, legalEntity, suitableFor, estimatedTimeline, approximateCost }) => ({
    registrationType,
    minFounders,
    maxFounders: maxFounders || 'No limit',
    liability,
    legalEntity,
    suitableFor,
    estimatedTimeline,
    approximateCost,
  }))

/**
 * Recommends structures based on number of founders and whether investment is needed.
 */
const recommendStructures = ({ numberOfFounders, needsInvestment, isSoloProfessional }) => {
  const recommendations = []

  if (numberOfFounders === 1) {
    if (needsInvestment) {
      recommendations.push({ type: 'One Person Company', reason: 'Single founder + future plan to convert to Pvt Ltd for investment.' })
    } else if (isSoloProfessional) {
      recommendations.push({ type: 'Sole Proprietorship', reason: 'Simplest structure for solo service providers with low liability risk.' })
      recommendations.push({ type: 'One Person Company', reason: 'Better liability protection for single-owner businesses.' })
    } else {
      recommendations.push({ type: 'One Person Company', reason: 'Single founder wanting corporate status and limited liability.' })
      recommendations.push({ type: 'Sole Proprietorship', reason: 'If compliance cost is a concern and risk is low.' })
    }
  } else if (numberOfFounders >= 2 && numberOfFounders <= 50) {
    if (needsInvestment) {
      recommendations.push({ type: 'Private Limited Company', reason: 'Best for multi-founder businesses planning equity investment.' })
    } else {
      recommendations.push({ type: 'Private Limited Company', reason: 'Recommended for tech and growth-oriented businesses.' })
      recommendations.push({ type: 'Limited Liability Partnership', reason: 'Good for professional services with lower compliance needs.' })
      if (numberOfFounders <= 20) {
        recommendations.push({ type: 'Partnership Firm', reason: 'Suitable for small traditional businesses with low risk.' })
      }
    }
  }

  return recommendations
}

module.exports = { getRulesFor, getAllStructuresSummary, recommendStructures, RULES }
