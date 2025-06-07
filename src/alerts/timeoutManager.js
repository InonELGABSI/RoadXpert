const LAST_TIME = new Map();
const ALERT_ACTIVATED = new Map(); // Track when alerts were activated for each class (unified for voice+focus)
const VOICE_PLAYED = new Map(); // Track if voice has already been played for current activation

const TIMEOUT_MS = {
  voice: 10000,
  focus: 10000,
};

const DEFAULT_ALERT_DURATION = 1000; // Default: Voice/Focus shows for 1 second when synchronized
const ALERT_COOLDOWN = 10000; // 10 second cooldown after alerts end
const VOICE_ONLY_TIMEOUT = 10000; // Traditional voice timeout when focus is not enabled

// Global focus duration setting (can be updated dynamically)
let CURRENT_FOCUS_DURATION = 1; // Default: 1 second
let CURRENT_ALERT_TIMEOUT = 10000; // Default: 10 seconds (in milliseconds)

/**
 * Update the global focus duration setting
 * @param {number} durationInSeconds - 1, 2, 3, or 4 (4 = always on)
 */
export function setFocusDuration(durationInSeconds) {
  CURRENT_FOCUS_DURATION = durationInSeconds;
  console.log(`🎯 Focus duration updated to: ${durationInSeconds === 4 ? 'Always On' : `${durationInSeconds}s`}`);
}

/**
 * Update the unified alert timeout setting (applies to both voice timeout and alert cooldown)
 * @param {number} timeoutInSeconds - Timeout period in seconds (5, 10, 15, 20)
 */
export function setGlobalAlertTimeout(timeoutInSeconds) {
  const timeoutMs = timeoutInSeconds * 1000;
  CURRENT_ALERT_TIMEOUT = timeoutMs;
  console.log(`⏰ Alert timeout updated to: ${timeoutInSeconds}s (applies to both voice and cooldown)`);
}

/**
 * Get current unified alert timeout value
 * @returns {number} Timeout in milliseconds
 */
export function getAlertTimeout() {
  return CURRENT_ALERT_TIMEOUT;
}

/**
 * Get current alert duration in milliseconds
 * @returns {number} Duration in milliseconds
 */
function getCurrentAlertDuration() {
  return CURRENT_FOCUS_DURATION === 4 ? -1 : CURRENT_FOCUS_DURATION * 1000; // -1 means always on
}

/**
 * Check whether an alert of <type> for <cls> is still cooling down.
 * @param {string} cls        e.g. "מכונית"
 * @param {"voice"|"focus"} type
 * @returns {boolean}         true → still on timeout, skip alert
 */
export function isOnTimeout(cls, type) {
  if (type === "focus") {
    return isAlertOnCooldown(cls, type);
  }
  
  if (type === "voice") {
    // Check if this class has synchronized alerts (voice + focus together)
    const alertActivated = ALERT_ACTIVATED.get(cls);
    if (alertActivated && alertActivated.types.includes('voice') && alertActivated.types.includes('focus')) {
      return isAlertOnCooldown(cls, type);
    }
    
    // Fall back to traditional voice timeout for voice-only alerts
    const key = `${type}|${cls}`;
    const last = LAST_TIME.get(key) || 0;
    return Date.now() - last < getAlertTimeout();
  }
  
  const key   = `${type}|${cls}`;
  const last  = LAST_TIME.get(key) || 0;
  const limit = TIMEOUT_MS[type] ?? 0;
  return Date.now() - last < limit;
}

/**
 * Start (or reset) the timeout for this (cls,type) pair.
 * Call right after you actually trigger the alert.
 * @param {string} cls
 * @param {"voice"|"focus"} type
 */
export function setTimeoutNow(cls, type) {
  if (type === "focus") {
    // Focus alerts are handled through markClassDetected
    return;
  }
  
  if (type === "voice") {
    // Check if this is part of a synchronized alert
    const alertActivated = ALERT_ACTIVATED.get(cls);
    if (alertActivated && alertActivated.types.includes('voice') && alertActivated.types.includes('focus')) {
      // Already handled by synchronized system
      return;
    }
    
    // Traditional voice-only timeout
    LAST_TIME.set(`${type}|${cls}`, Date.now());
    return;
  }
  
  LAST_TIME.set(`${type}|${cls}`, Date.now());
}

/**
 * Mark that this class was detected (for alert tracking)
 * @param {string} cls
 * @param {function} isUserEnabledForVoice - function to check if voice is enabled
 * @param {function} isUserEnabledForFocus - function to check if focus is enabled
 */
export function markClassDetected(cls, isUserEnabledForVoice = null, isUserEnabledForFocus = null) {
  // Clean expired timeouts first
  cleanExpiredAlertTimeouts();
  
  const now = Date.now();
  const lastActivated = ALERT_ACTIVATED.get(cls);
  
  // Determine which alert types are enabled
  const voiceEnabled = isUserEnabledForVoice ? isUserEnabledForVoice(cls) : false;
  const focusEnabled = isUserEnabledForFocus ? isUserEnabledForFocus(cls) : false;
  
  // If neither are enabled, do nothing
  if (!voiceEnabled && !focusEnabled) return;
  
  // If alerts are not on cooldown and haven't been activated recently, activate them
  if (!lastActivated && !isAlertOnCooldown(cls)) {
    const alertTypes = [];
    if (voiceEnabled) alertTypes.push('voice');
    if (focusEnabled) alertTypes.push('focus');
    
    activateAlerts(cls, alertTypes);
  }
}

/**
 * Check if focus should be active for this class
 * @param {string} cls
 * @returns {boolean}
 */
export function shouldShowFocus(cls) {
  // Clean expired timeouts first
  cleanExpiredAlertTimeouts();
  
  const alertActivated = ALERT_ACTIVATED.get(cls);
  if (!alertActivated || !alertActivated.types.includes('focus')) return false;
  
  // If focus duration is set to 4 (always on), always show focus
  if (CURRENT_FOCUS_DURATION === 4) return true;
  
  const now = Date.now();
  const timeSinceActivation = now - alertActivated.time;
  const focusDurationMs = CURRENT_FOCUS_DURATION * 1000;
  
  // Show focus for the specified duration after activation
  return timeSinceActivation <= focusDurationMs;
}

/**
 * Check if voice should be played for this class (synchronized alerts)
 * @param {string} cls
 * @returns {boolean}
 */
export function shouldPlayVoice(cls) {
  const alertActivated = ALERT_ACTIVATED.get(cls);
  if (!alertActivated || !alertActivated.types.includes('voice')) return false;
  
  // Check if voice has already been played for this activation
  const voicePlayedKey = `${cls}_${alertActivated.time}`;
  if (VOICE_PLAYED.get(voicePlayedKey)) return false;
  
  // Mark voice as played and return true to play it once
  VOICE_PLAYED.set(voicePlayedKey, true);
  return true;
}

/**
 * Check if alerts are on cooldown for this class
 * @param {string} cls
 * @returns {boolean}
 */
function isAlertOnCooldown(cls) {
  const alertActivated = ALERT_ACTIVATED.get(cls);
  if (!alertActivated) return false;
  
  // If focus is set to 'always on', no cooldown - can be activated again immediately
  if (CURRENT_FOCUS_DURATION === 4) return false;
  
  const now = Date.now();
  const timeSinceActivation = now - alertActivated.time;
  const focusDurationMs = CURRENT_FOCUS_DURATION * 1000;
  
  // Cooldown period: focus duration + cooldown time
  const totalCooldownTime = focusDurationMs + getAlertTimeout();
  const onCooldown = timeSinceActivation < totalCooldownTime;
  
  if (onCooldown && timeSinceActivation > focusDurationMs) {
    const remainingCooldown = totalCooldownTime - timeSinceActivation;
    const remainingSeconds = Math.ceil(remainingCooldown / 1000);
    const alertTypeText = alertActivated.types.join(' + ');
    console.log(`❄️ ${cls} ${alertTypeText} cooldown: ${remainingSeconds}s remaining`);
  }
  
  return onCooldown;
}

/**
 * Clean expired alert timeouts automatically
 */
function cleanExpiredAlertTimeouts() {
  const now = Date.now();
  
  for (const [cls, alertData] of ALERT_ACTIVATED.entries()) {
    const timeSinceActivation = now - alertData.time;
    
    // If focus is set to 'always on', don't clean timeouts automatically
    if (CURRENT_FOCUS_DURATION === 4) continue;
    
    const focusDurationMs = CURRENT_FOCUS_DURATION * 1000;
    const totalCooldownTime = focusDurationMs + getAlertTimeout();
    
    // If cooldown period has expired, clean the timeout
    if (timeSinceActivation >= totalCooldownTime) {
      const alertTypeText = alertData.types.join(' + ');
      console.log(`🧹 Cleaned ${alertTypeText} timeout for ${cls} - ready to activate again`);
      ALERT_ACTIVATED.delete(cls);
      
      // Clean associated voice played flags
      const voicePlayedKey = `${cls}_${alertData.time}`;
      VOICE_PLAYED.delete(voicePlayedKey);
    }
  }
}

/**
 * Activate alerts for this class
 * @param {string} cls
 * @param {Array<string>} alertTypes - Array of alert types: ['voice', 'focus']
 */
function activateAlerts(cls, alertTypes) {
  const now = Date.now();
  const alertTypeText = alertTypes.join(' + ');
  const focusDurationMs = CURRENT_FOCUS_DURATION === 4 ? -1 : CURRENT_FOCUS_DURATION * 1000;
  const durationText = CURRENT_FOCUS_DURATION === 4 ? 'always on' : `${CURRENT_FOCUS_DURATION}s`;
  
  console.log(`🎯 ${alertTypeText} activated for ${cls} - will show for ${durationText}`);
  
  ALERT_ACTIVATED.set(cls, {
    time: now,
    types: alertTypes
  });
  
  // Only schedule timeouts if not in 'always on' mode
  if (CURRENT_FOCUS_DURATION < 4) {
    // Schedule logging when alerts deactivate
    setTimeout(() => {
      const cooldownSeconds = Math.round(getAlertTimeout() / 1000);
      console.log(`🎯 ${alertTypeText} deactivated for ${cls} - starting ${cooldownSeconds}s cooldown`);
    }, focusDurationMs);
    
    // Schedule cleanup after total cooldown time
    setTimeout(() => {
      const currentAlert = ALERT_ACTIVATED.get(cls);
      if (currentAlert && currentAlert.time === now) {
        console.log(`🧹 Auto-cleaned ${alertTypeText} timeout for ${cls} - ready to activate again`);
        ALERT_ACTIVATED.delete(cls);
        
        // Clean associated voice played flags
        const voicePlayedKey = `${cls}_${now}`;
        VOICE_PLAYED.delete(voicePlayedKey);
      }
    }, focusDurationMs + getAlertTimeout());
  }
}

export function clearTimeoutFor(cls, type) {
  if (type === "focus" || type === "voice") {
    const alertData = ALERT_ACTIVATED.get(cls);
    if (alertData) {
      const voicePlayedKey = `${cls}_${alertData.time}`;
      VOICE_PLAYED.delete(voicePlayedKey);
    }
    ALERT_ACTIVATED.delete(cls);
    return;
  }
  
  LAST_TIME.delete(`${type}|${cls}`);
}

export function clearAllTimeouts() {
  LAST_TIME.clear();
  ALERT_ACTIVATED.clear();
  VOICE_PLAYED.clear();
}
