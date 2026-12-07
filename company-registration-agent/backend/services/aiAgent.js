/**
 * aiAgent.js
 *
 * Gemini AI Agent — Hybrid Tool Architecture
 *
 * This agent uses a structured prompt approach:
 *   1. We pre-execute relevant tools based on the user message keywords
 *   2. We inject the tool results as context into the Gemini prompt
 *   3. Gemini generates the final response using the injected context
 *
 * This avoids native function-calling API incompatibilities with AQ-format keys
 * while still providing real-time DB data to the AI.
 *
 * Tools executed on behalf of the user:
 *   1. analyzeBusinessRequirements
 *   2. identifyRegistrationOptions
 *   3. generateDocumentChecklist
 *   4. checkMissingInformation
 *   5. validateBusinessDetails
 *   6. generateDocumentDraft
 *   7. retrieveApplicationStatus
 *   8. createFollowUpQuestion
 *   9. notifyUser
 */

const { getRulesFor, recommendStructures } = require('./registrationRules')
const Business    = require('../models/Business')
const Application = require('../models/Application')
const { notify }  = require('./notificationService')

// ─── Lazy SDK loader ──────────────────────────────────────────────────────────

let _ai = null
const getAI = async () => {
  if (_ai) return _ai
  const { GoogleGenAI } = await import('@google/genai')
  _ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  return _ai
}

const MODEL = 'gemini-flash-lite-latest'

// ─── Tool executor (same logic, called explicitly) ────────────────────────────

const executeTool = async (toolName, args = {}, userId) => {
  switch (toolName) {

    case 'analyzeBusinessRequirements': {
      const business = await Business.findOne({ userId })
      if (!business) return { status: 'missing', message: 'No business profile found.' }
      return {
        status: 'success',
        analysis: {
          businessName:        business.businessName,
          industry:            business.industry,
          location:            business.location?.state,
          numberOfFounders:    business.numberOfFounders || business.founders?.length || 1,
          businessStructure:   business.businessStructure,
          estimatedInvestment: business.estimatedInvestment,
          isComplete:          business.isComplete,
          businessObjectives:  business.businessObjectives,
        },
      }
    }

    case 'identifyRegistrationOptions': {
      const { numberOfFounders = 1, needsInvestment = false, isSoloProfessional = false } = args
      const recs = recommendStructures({ numberOfFounders, needsInvestment, isSoloProfessional })
      return {
        status: 'success',
        recommendations: recs.map((r) => ({ ...r, rules: getRulesFor(r.type) })),
        source: 'MCA verified rules — https://www.mca.gov.in/',
        disclaimer: 'Preliminary recommendations. Final choice requires professional verification.',
      }
    }

    case 'generateDocumentChecklist': {
      const { structureType } = args
      const rules = getRulesFor(structureType)
      if (!rules) return { status: 'error', message: `Unknown structure: ${structureType}` }
      return {
        status: 'success', structureType,
        checklist: rules.requiredDocuments,
        steps:     rules.registrationSteps,
        timeline:  rules.estimatedTimeline,
        cost:      rules.approximateCost,
        source:    rules.officialSource,
      }
    }

    case 'checkMissingInformation': {
      const business = await Business.findOne({ userId })
      const missing  = []
      if (!business) return { status: 'missing', missingFields: ['Complete business profile'] }
      if (!business.businessName)        missing.push('Business name')
      if (!business.businessActivity)    missing.push('Business activity description')
      if (!business.industry)            missing.push('Industry')
      if (!business.location?.state)     missing.push('State of registration')
      if (!business.businessStructure || business.businessStructure === 'Not Sure') missing.push('Business structure preference')
      if (!business.founders?.length)    missing.push('Founder details')
      else business.founders.forEach((f, i) => {
        if (!f.name)  missing.push(`Founder ${i + 1} name`)
        if (!f.email) missing.push(`Founder ${i + 1} email`)
      })
      return { status: missing.length ? 'incomplete' : 'complete', missingFields: missing }
    }

    case 'validateBusinessDetails': {
      const business = await Business.findOne({ userId })
      const issues   = []
      if (!business) return { status: 'error', message: 'No business profile found.' }
      if (business.founders?.length) {
        const total = business.founders.reduce((s, f) => s + (Number(f.sharePercent) || 0), 0)
        if (total > 0 && total !== 100) issues.push(`Share % totals ${total}% — should be 100%.`)
      }
      const rules = getRulesFor(business.businessStructure)
      if (rules && (business.founders?.length || 0) < rules.minFounders) {
        issues.push(`${business.businessStructure} requires at least ${rules.minFounders} founder(s).`)
      }
      return { status: issues.length ? 'issues_found' : 'valid', issues }
    }

    case 'retrieveApplicationStatus': {
      const app = await Application.findOne({ userId }).populate('businessId', 'businessName businessStructure')
      if (!app) return { status: 'not_found', message: 'No application found.' }
      return {
        status:            'success',
        applicationNumber: app.applicationNumber,
        currentStatus:     app.currentStatus,
        businessName:      app.businessId?.businessName,
        adminComment:      app.adminComment || null,
        recentHistory:     app.statusHistory.slice(-3),
      }
    }

    case 'notifyUser': {
      const { title, message: msg, type = 'info' } = args
      await notify({ userId, title, message: msg, type, link: '/ai-assistant' })
      return { status: 'success' }
    }

    default:
      return { status: 'unknown_tool' }
  }
}

// ─── Intent detector ──────────────────────────────────────────────────────────
// Detects which tools to pre-execute based on user message keywords

const detectIntent = (message) => {
  const m = message.toLowerCase()
  const tools = []

  if (m.includes('missing') || m.includes('incomplete') || m.includes('what do i need') || m.includes('what information'))
    tools.push('checkMissingInformation')

  if (m.includes('status') || m.includes('application') || m.includes('progress') || m.includes('stage'))
    tools.push('retrieveApplicationStatus')

  if (m.includes('my business') || m.includes('my profile') || m.includes('analyze') || m.includes('analyse') || m.includes('my company'))
    tools.push('analyzeBusinessRequirements')

  if (m.includes('recommend') || m.includes('which structure') || m.includes('best for') || m.includes('suggest'))
    tools.push('identifyRegistrationOptions')

  if (m.includes('checklist') || m.includes('documents required') || m.includes('what documents'))
    tools.push('generateDocumentChecklist')

  if (m.includes('validate') || m.includes('valid') || m.includes('share percent') || m.includes('check details'))
    tools.push('validateBusinessDetails')

  return [...new Set(tools)]
}

// ─── Build context from tool results ─────────────────────────────────────────

const buildToolContext = (toolResults) => {
  if (!toolResults.length) return ''
  let ctx = '\n\n--- REAL-TIME DATA FROM DATABASE ---\n'
  for (const { tool, result } of toolResults) {
    ctx += `\n[${tool}]: ${JSON.stringify(result, null, 2)}\n`
  }
  ctx += '--- END OF DATABASE DATA ---\n\n'
  ctx += 'Use the above real-time data in your response. Do not invent any data not present here.\n'
  return ctx
}

// ─── System prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are RegAI, an intelligent AI registration assistant for Indian company registration.
You help entrepreneurs and business owners understand, prepare for, and navigate the company registration process in India.

IMPORTANT RULES:
1. You ONLY provide information about Indian company registration (MCA, Startup India, GST).
2. You NEVER invent legal requirements, fees, or procedures. Use the data provided to you.
3. You ALWAYS cite official sources (MCA, Startup India, GST Portal) when making regulatory statements.
4. You CLEARLY state that your recommendations are preliminary and should be verified by a qualified professional.
5. You NEVER claim a company has been officially registered unless a government confirmation is received.
6. You are conversational, helpful, and clear. Format responses with bullet points and headers where appropriate.

BUSINESS STRUCTURES you know about (Indian context):
- Private Limited Company (Companies Act 2013, MCA SPICe+ form, min 2 founders, can raise investment)
- LLP - Limited Liability Partnership (LLP Act 2008, MCA FiLLiP form, min 2 partners, lower compliance)
- OPC - One Person Company (Companies Act 2013, single founder, limited liability)
- Partnership Firm (Partnership Act 1932, min 2 partners, unlimited liability)
- Sole Proprietorship (simplest, single owner, unlimited liability, no central registration)

When real-time data from the database is provided to you, use it to personalize your response.`

// ─── Main agent function ──────────────────────────────────────────────────────

const runAgent = async ({ userId, message, conversationHistory = [] }) => {
  const ai = await getAI()

  // Step 1: Detect intents and pre-execute tools
  const intents     = detectIntent(message)
  const toolResults = []
  const toolsUsed   = []

  for (const tool of intents) {
    // Auto-detect args for identifyRegistrationOptions
    let args = {}
    if (tool === 'identifyRegistrationOptions') {
      const business = await Business.findOne({ userId })
      if (business) {
        args = {
          numberOfFounders:   business.numberOfFounders || business.founders?.length || 1,
          needsInvestment:    ['₹25 Lakhs – ₹1 Crore', 'Above ₹1 Crore'].includes(business.estimatedInvestment),
          isSoloProfessional: (business.numberOfFounders || 1) === 1,
        }
      }
    }
    if (tool === 'generateDocumentChecklist') {
      const business = await Business.findOne({ userId })
      args = { structureType: business?.businessStructure || 'Private Limited Company' }
    }

    const result = await executeTool(tool, args, userId)
    toolResults.push({ tool, result })
    toolsUsed.push(tool)
  }

  // Step 2: Build the full prompt with context
  const toolContext = buildToolContext(toolResults)

  const fullMessage = message + toolContext

  // Step 3: Build conversation history for Gemini
  const contents = []

  for (const msg of conversationHistory.slice(-10)) {
    contents.push({
      role:  msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })
  }

  contents.push({ role: 'user', parts: [{ text: fullMessage }] })

  // Step 4: Call Gemini
  const response = await ai.models.generateContent({
    model: MODEL,
    config: { systemInstruction: SYSTEM_PROMPT },
    contents,
  })

  const reply = response.text || 'I was unable to generate a response. Please try again.'

  return { reply, toolsUsed, tokensUsed: 0 }
}

module.exports = { runAgent }
