const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const { decrypt } = require('./encryption');
const { parseNlpTask } = require('./nlp');

/**
 * Sync emails from the last 24 hours and return them as parsed tasks.
 */
const syncEmailsForUser = async (userConfig) => {
  if (!userConfig || !userConfig.host || !userConfig.user || !userConfig.password) {
    throw new Error('IMAP configuration is incomplete.');
  }

  const client = new ImapFlow({
    host: userConfig.host,
    port: userConfig.port || 993,
    secure: true,
    auth: {
      user: userConfig.user,
      pass: decrypt(userConfig.password),
    },
    logger: false,  // Suppress noisy IMAP debug logs
  });

  const tasks = [];

  try {
    await client.connect();

    // Select INBOX
    let lock = await client.getMailboxLock('INBOX');
    try {
      // Find emails from the last 7 days to ensure we don't miss new mails due to timezones
      // Deduplication via messageId handles overlaps safely.
      const syncSince = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      // Search for UIDs of emails strictly from the last 7 days
      const uids = await client.search({ since: syncSince }, { uid: true });

      if (uids && uids.length > 0) {
        // Broad list of keywords indicating a task
        const actionKeywords = [
          'complete', 'review', 'send', 'call', 'fix', 'buy', 
          'meeting', 'discuss', 'prepare', 'submit', 'organize', 'email',
          'bug', 'issue', 'task', 'reminder', 'todo', 'asap', 'urgent',
          'pick', 'start', 'finish', 'process', 'check', 'remind',
          'write', 'create', 'plan', 'research', 'study', 'follow up', 'reply', 'draft', 
          'assignment', 'homework', 'project', 'deadline','update','do','get','send','reply','draft','forward','meeting','deadline'   
        ];

        // Fetch messages by UIDs
        for await (let message of client.fetch(uids, { envelope: true, source: true }, { uid: true })) {
          const subject = (message.envelope.subject || '').trim();
          const from = message.envelope.from[0]?.address || 'Unknown';
          const date = message.envelope.date;

          // Parse body content
          const parsedMail = await simpleParser(message.source);
          const body = (parsedMail.text || parsedMail.textAsHtml || '')
            .replace(/[\r\n]+/g, ' ')
            .trim()
            .slice(0, 500); // Truncate to first 500 characters

          // Use NLP to parse the subject
          const parsed = parseNlpTask(subject);

          // Filtering Logic:
          // 1. If NLP found a date/time, it's likely a task.
          // 2. OR If subject starts with an action keyword.
          // 3. BUT ignore common noise (Security alert, etc.)
          const lowerSubject = subject.toLowerCase();
          const lowerFrom = from.toLowerCase();
          const hasDate = !!parsed.startTime;
          
          // Aggressive Noise Filter for Automated Emails
          const isNoise = 
            lowerFrom.includes('noreply') || 
            lowerFrom.includes('no-reply') ||
            lowerSubject.includes('security alert') || 
            lowerSubject.includes('sign-in') || 
            lowerSubject.includes('new login') ||
            lowerSubject.includes('welcome') ||
            lowerSubject.includes('verify') ||
            lowerSubject.includes('verification') ||
            lowerSubject.includes('newsletter');

          const isActionable = actionKeywords.some(k => lowerSubject.includes(k.toLowerCase()));
          
          // Detection of "Sent to self":
          // Check if sender address matches user's email OR if the recipient list includes user's email
          const userEmail = userConfig.user.toLowerCase();
          const isFromSelf = lowerFrom === userEmail;
          const isToSelf = message.envelope.to?.some(r => r.address?.toLowerCase() === userEmail);

          // Actionable if: Not noise AND (NLP found a date, subject has a keyword, or it's an email the user sent to/from themselves)
          if (!isNoise && (hasDate || isActionable || isFromSelf || isToSelf)) {
            tasks.push({
              text: parsed.text,
              startTime: parsed.startTime,
              endTime: parsed.endTime,
              dueDate: parsed.dueDate || date, // Fallback to email date
              isAllDay: parsed.isAllDay,
              source: 'email',
              from: from,
              content: body,
              messageId: message.uid.toString(),
            });
          }
        }
      }
    } finally {
      lock.release();
    }

    await client.logout();
    return tasks;
  } catch (error) {
    console.error('IMAP Sync Error:', error);
    throw new Error(`IMAP Error: ${error.message}`);
  }
};

/**
 * Test IMAP connection status.
 */
const testImapConnection = async (config) => {
  const client = new ImapFlow({
    host: config.host,
    port: config.port || 993,
    secure: true,
    auth: {
      user: config.user,
      pass: decrypt(config.password),
    },
    logger: false,
    connectTimeout: 10000,
  });

  try {
    await client.connect();
    await client.logout();
    return true;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  syncEmailsForUser,
  testImapConnection,
};
