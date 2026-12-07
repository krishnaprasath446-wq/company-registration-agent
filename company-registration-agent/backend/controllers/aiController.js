const AIConversation = require('../models/AIConversation')
const Application    = require('../models/Application')
const Business       = require('../models/Business')
const { runAgent }   = require('../services/aiAgent')
const { getRulesFor, getAllStructuresSummary, recommendStructures } = require('../services/registrationRules')
const { notify }     = require('../services/notificationService')

// ─── POST /api/ai/chat ────────────────────────────────────────────────────────

exports.chat = async (req, res, next) => {
  try {
    const { message, applicationId } = req.body

    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' })
    }

    // Load or create conversation record
    const filter = { userId: req.user._id }
    if (applicationId) filter.applicationId = applicationId

    let conversation = await AIConversation.findOne(filter)
    if (!conversation) {
      conversation = await AIConversation.create({
        userId:        req.user._id,
        applicationId: applicationId || undefined,
        messages:      [],
      })
    }

    // Keep last 20 messages as context (Gemini has token limits)
    const recentHistory = conversation.messages.slice(-20)

    // Run the agent
    const { reply, toolsUsed, tokensUsed } = await runAgent({
      userId:              req.user._id,
      message:             message.trim(),
      conversationHistory: recentHistory,
    })

    // Persist messages
    conversation.messages.push(
      { role: 'user',      content: message.trim() },
      { role: 'assistant', content: reply           }
    )
    await conversation.save()

    // If AI used analyzeBusinessRequirements, update application status
    if (toolsUsed.some((t) => t.tool === 'analyzeBusinessRequirements' && t.result.status === 'success')) {
      await Application.findOneAndUpdate(
        { userId: req.user._id, currentStatus: 'Business Information Pending' },
        {
          currentStatus: 'AI Requirement Analysis Completed',
          $push: { statusHistory: {
            status:    'AI Requirement Analysis Completed',
            updatedBy: req.user._id,
            comment:   'AI analysis completed via chat',
          }},
        }
      )
    }

    res.json({
      success:   true,
      reply,
      toolsUsed: toolsUsed.map((t) => t.tool),
      tokensUsed,
      conversationId: conversation._id,
    })
  } catch (err) {
    // Handle Gemini API errors gracefully
    if (err.message?.includes('API_KEY') || err.message?.includes('403')) {
      return res.status(503).json({
        success: false,
        message: 'AI service is temporarily unavailable. Please check the API key configuration.',
      })
    }
    next(err)
  }
}

// ─── POST /api/ai/analyze-business ───────────────────────────────────────────

exports.analyzeBusiness = async (req, res, next) => {
  try {
    const business = await Business.findOne({ userId: req.user._id })
    if (!business) {
      return res.status(404).json({ success: false, message: 'No business profile found. Complete onboarding first.' })
    }

    const numberOfFounders = business.numberOfFounders || business.founders?.length || 1
    const needsInvestment  = business.estimatedInvestment &&
      ['₹25 Lakhs – ₹1 Crore', 'Above ₹1 Crore'].includes(business.estimatedInvestment)

    const recommendations = recommendStructures({
      numberOfFounders,
      needsInvestment:     !!needsInvestment,
      isSoloProfessional:  numberOfFounders === 1,
    })

    // Enrich with full rules
    const enriched = recommendations.map((r) => ({
      ...r,
      rules: getRulesFor(r.type),
    }))

    // Update application status
    await Application.findOneAndUpdate(
      { userId: req.user._id },
      {
        currentStatus:    'AI Requirement Analysis Completed',
        registrationType: enriched[0]?.type,
        $push: { statusHistory: {
          status:    'AI Requirement Analysis Completed',
          updatedBy: req.user._id,
          comment:   'AI business analysis completed',
        }},
      }
    )

    // Update business with AI analysis
    await Business.findOneAndUpdate(
      { userId: req.user._id },
      {
        'aiAnalysis.recommendedStructure': enriched[0]?.type,
        'aiAnalysis.reasons':              enriched[0]?.reason ? [enriched[0].reason] : [],
        'aiAnalysis.analysisDate':         new Date(),
      }
    )

    await notify({
      userId:  req.user._id,
      title:   'AI Analysis Complete',
      message: `Based on your business profile, the AI recommends: ${enriched[0]?.type}. View your recommendations for details.`,
      type:    'success',
      link:    '/recommendations',
    })

    res.json({
      success:         true,
      recommendations: enriched,
      disclaimer:      'These are preliminary recommendations based on verified MCA rules. Consult a professional before making a final decision.',
      source:          'Ministry of Corporate Affairs — https://www.mca.gov.in/',
    })
  } catch (err) {
    next(err)
  }
}

// ─── POST /api/ai/generate-checklist ─────────────────────────────────────────

exports.generateChecklist = async (req, res, next) => {
  try {
    const { structureType } = req.body
    if (!structureType) {
      return res.status(400).json({ success: false, message: 'structureType is required.' })
    }

    const rules = getRulesFor(structureType)
    if (!rules) {
      return res.status(400).json({ success: false, message: `Unknown structure: ${structureType}` })
    }

    // Build checklist items for the application
    const checklistItems = rules.requiredDocuments.map((doc) => ({
      documentType: doc,
      description:  `Required for ${structureType} registration`,
      required:     true,
      status:       'pending',
    }))

    // Save checklist to application
    await Application.findOneAndUpdate(
      { userId: req.user._id },
      {
        currentStatus: 'Document Checklist Generated',
        checklist:     checklistItems,
        $push: { statusHistory: {
          status:    'Document Checklist Generated',
          updatedBy: req.user._id,
          comment:   `Checklist generated for ${structureType}`,
        }},
      }
    )

    await notify({
      userId:  req.user._id,
      title:   'Document Checklist Ready',
      message: `Your ${structureType} registration checklist has been generated. ${rules.requiredDocuments.length} documents required.`,
      type:    'info',
      link:    '/documents',
    })

    res.json({
      success:      true,
      structureType,
      checklist:    rules.requiredDocuments,
      steps:        rules.registrationSteps,
      timeline:     rules.estimatedTimeline,
      cost:         rules.approximateCost,
      governingAct: rules.governingAct,
      form:         rules.registrationForm,
      source:       rules.officialSource,
      lastVerified: rules.lastVerifiedAt,
      disclaimer:   'Fee estimates are approximate. Verify current fees on the MCA portal before proceeding.',
    })
  } catch (err) {
    next(err)
  }
}

// ─── GET /api/ai/conversation ─────────────────────────────────────────────────

exports.getConversation = async (req, res, next) => {
  try {
    const conversation = await AIConversation.findOne({ userId: req.user._id })
    res.json({
      success:  true,
      messages: conversation?.messages || [],
    })
  } catch (err) {
    next(err)
  }
}

// ─── DELETE /api/ai/conversation ─────────────────────────────────────────────

exports.clearConversation = async (req, res, next) => {
  try {
    await AIConversation.findOneAndUpdate(
      { userId: req.user._id },
      { messages: [] }
    )
    res.json({ success: true, message: 'Conversation cleared.' })
  } catch (err) {
    next(err)
  }
}
