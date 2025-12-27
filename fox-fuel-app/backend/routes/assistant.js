/**
 * Fox Fuel AI Assistant Routes
 *
 * API endpoints for the AI-powered fleet management assistant.
 */

const express = require('express');
const router = express.Router();
const assistantService = require('../services/assistantService');
const logger = require('../utils/logger');

/**
 * POST /api/assistant/chat
 * Send a message to the AI assistant
 *
 * Body:
 * - message: string (required) - User's message
 * - context: object (optional) - Page context data
 * - conversationHistory: array (optional) - Previous messages
 */
router.post('/chat', async (req, res) => {
  const startTime = Date.now();

  try {
    const { message, context = {}, conversationHistory = [] } = req.body;

    // Validate message
    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Message is required and must be a string'
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Message is too long. Please keep it under 1000 characters.'
      });
    }

    // Validate conversation history
    if (!Array.isArray(conversationHistory)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'conversationHistory must be an array'
      });
    }

    // Add user info from auth if available
    const enrichedContext = {
      ...context,
      userId: req.user?.id,
      userRole: req.user?.role || 'user',
      userName: req.user?.name
    };

    // Get assistant response
    const response = await assistantService.chat(
      message,
      enrichedContext,
      conversationHistory.slice(-10) // Limit history to last 10 messages
    );

    const duration = Date.now() - startTime;
    logger.info(`Assistant chat completed in ${duration}ms`);

    res.json({
      message: response.message,
      suggestions: response.suggestions || [],
      context: response.context,
      meta: {
        responseTime: duration
      }
    });

  } catch (error) {
    const duration = Date.now() - startTime;
    logger.error(`Assistant error (${duration}ms): ${error.message}`);

    // Handle specific errors
    if (error.message.includes('API key')) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'AI service is not configured. Please try again later.'
      });
    }

    if (error.message.includes('timed out')) {
      return res.status(504).json({
        error: 'Gateway Timeout',
        message: 'The AI took too long to respond. Please try a simpler question.'
      });
    }

    if (error.message.includes('rate limit')) {
      return res.status(429).json({
        error: 'Too Many Requests',
        message: 'Please wait a moment before asking another question.'
      });
    }

    res.status(500).json({
      error: 'Internal Server Error',
      message: error.message || 'Failed to get assistant response'
    });
  }
});

/**
 * GET /api/assistant/status
 * Get quick fleet status for the assistant
 */
router.get('/status', async (req, res) => {
  try {
    const status = await assistantService.getQuickStatus();
    res.json(status);
  } catch (error) {
    logger.error(`Assistant status error: ${error.message}`);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to get fleet status'
    });
  }
});

/**
 * GET /api/assistant/health
 * Health check for assistant service
 */
router.get('/health', (req, res) => {
  const hasApiKey = !!process.env.CLAUDE_API_KEY;

  res.json({
    status: hasApiKey ? 'healthy' : 'degraded',
    aiConfigured: hasApiKey,
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
