import { AgentMailClient } from 'agentmail';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.AGENTMAIL_API_KEY;

if (!apiKey) {
  console.error('Error: AGENTMAIL_API_KEY not found in .env file');
  process.exit(1);
}

export const client = new AgentMailClient({ apiKey });
export const INBOX_ID = 'agentadzo@agentmail.to';

async function getInboxInfo() {
  try {
    console.log(`Fetching inbox: ${INBOX_ID}...`);
    const inbox = await client.inboxes.get(INBOX_ID);
    console.log('Inbox details:', JSON.stringify(inbox, null, 2));

    console.log('\nChecking for threads...');
    const threads = await client.threads.list({ inboxId: INBOX_ID });
    console.log(`Threads: ${threads.count} total`);
    if (threads.threads && threads.threads.length > 0) {
      console.log('Recent threads:', JSON.stringify(threads.threads.slice(0, 5), null, 2));
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

getInboxInfo();
