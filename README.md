# BotFlow – AI Chatbot System (React + Node.js)

A full-stack AI chatbot platform with **Twilio integration** for voice calls and SMS to contacts.

## Features

- Interactive chatbot with knowledge-base matching
- Contact management (CRUD)
- Twilio voice calls (single + bulk calling)
- Twilio SMS messaging
- Twilio settings configuration & connection testing
- Call logs from Twilio
- Conversation history & escalation
- Analytics dashboard with stats and charts
- Multi-bot support sidebar

## Tech Stack

| Layer    | Technology                      |
| -------- | ------------------------------- |
| Frontend | React 18, React Router 6       |
| Backend  | Node.js, Express               |
| Twilio   | Twilio SDK (voice calls + SMS)  |
| Storage  | JSON file (contacts), In-memory (conversations) |

## Project Structure

```
ai-chatbot-react/
├── server/                  # Node.js backend
│   ├── index.js             # Express server entry point
│   ├── routes/
│   │   ├── contacts.js      # Contact CRUD API
│   │   ├── twilio.js        # Twilio calls, SMS, settings
│   │   ├── chat.js          # Bot chat & conversations
│   │   └── analytics.js     # Analytics data
│   ├── data/
│   │   └── contacts.json    # Contact storage
│   └── .env.example         # Environment template
├── client/                  # React frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js           # Routes setup
│       ├── App.css          # All styles
│       └── components/
│           ├── Sidebar.jsx       # Navigation sidebar
│           ├── Dashboard.jsx     # Main dashboard with chat
│           ├── ChatPanel.jsx     # Interactive chatbot
│           ├── Contacts.jsx      # Contact list + call/SMS
│           ├── TwilioSettings.jsx# Twilio configuration
│           ├── Conversations.jsx # Conversation history
│           └── Analytics.jsx     # Stats & charts
└── README.md
```

## Setup & Installation

### 1. Backend Setup

```bash
cd server
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your Twilio credentials

npm run dev
```

The server runs on `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd client
npm install
npm start
```

The React app runs on `http://localhost:3000` and proxies API calls to port 5000.

### 3. Twilio Configuration

You can configure Twilio in two ways:

**Option A — Environment variables** (in `server/.env`):
```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

**Option B — From the UI**:
1. Navigate to **Twilio Settings** page in the app
2. Enter your Account SID, Auth Token, and Phone Number
3. Click **Save Settings**
4. Click **Test Connection** to verify

### 4. Making Calls

1. Go to the **Contacts** page
2. Click **Call** next to any contact for a single call
3. Or select multiple contacts with checkboxes and click **Call Selected** for bulk calling
4. Customize the TTS message before calling
5. Use **SMS** button to send text messages

## API Endpoints

### Contacts
```
GET    /api/contacts          – List all contacts
GET    /api/contacts/:id      – Get single contact
POST   /api/contacts          – Create contact
PUT    /api/contacts/:id      – Update contact
DELETE /api/contacts/:id      – Delete contact
```

### Twilio
```
GET    /api/twilio/settings   – Get settings (masked)
POST   /api/twilio/settings   – Update credentials
POST   /api/twilio/test       – Test connection
POST   /api/twilio/call       – Call single number
POST   /api/twilio/call-bulk  – Call multiple contacts
POST   /api/twilio/sms        – Send SMS
GET    /api/twilio/calls      – Get call logs
```

### Chat
```
POST   /api/chat/message          – Send message to bot
GET    /api/chat/conversations    – List conversations
GET    /api/chat/conversation/:id – Get conversation detail
POST   /api/chat/escalate/:id     – Escalate to human
```

### Analytics
```
GET    /api/analytics         – Dashboard stats
```

## License

MIT License – Built by Darshan Kotadiya
