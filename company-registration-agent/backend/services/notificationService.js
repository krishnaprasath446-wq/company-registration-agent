const Notification = require('../models/Notification')

/**
 * Create an in-app notification for a user.
 *
 * @param {Object} opts
 * @param {string} opts.userId   - Recipient user ID
 * @param {string} opts.title    - Short heading
 * @param {string} opts.message  - Body text
 * @param {string} [opts.type]   - 'info' | 'success' | 'warning' | 'error'
 * @param {string} [opts.link]   - Optional frontend path to deep-link
 */
const notify = async ({ userId, title, message, type = 'info', link }) => {
  try {
    await Notification.create({ userId, title, message, type, link })
  } catch (err) {
    // Never crash the main request because a notification failed
    console.error('[Notification] Failed to create notification:', err.message)
  }
}

module.exports = { notify }
