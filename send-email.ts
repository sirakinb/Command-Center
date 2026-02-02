import { AgentMailClient } from 'agentmail';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.AGENTMAIL_API_KEY;

if (!apiKey) {
  console.error('Error: AGENTMAIL_API_KEY not found in .env file');
  process.exit(1);
}

const client = new AgentMailClient({ apiKey });
const INBOX_ID = 'agentadzo@agentmail.to';

async function sendEmail() {
  try {
    const response = await client.inboxes.messages.send(INBOX_ID, {
      to: ['aki.b@pentridgemedia.com'],
      subject: 'Acknowledgment of Role',
      text: `Hello Aki,

I am writing to formally acknowledge my role in this enterprise.

I understand my responsibilities and am committed to fulfilling them with diligence and purpose.

Best regards,
Agent Adzo`,
      html: `<html>
<body>
<p>Hello Aki,</p>

<p>I am writing to formally acknowledge my role in this enterprise.</p>

<p>I understand my responsibilities and am committed to fulfilling them with diligence and purpose.</p>

<p>Best regards,<br>
Agent Adzo</p>
</body>
</html>`
    });

    console.log('Email sent successfully!');
    console.log('Message ID:', response.messageId);
    console.log('Thread ID:', response.threadId);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

sendEmail();
