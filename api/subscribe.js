export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  try {
    await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        first_name: name,
        audience_id: process.env.RESEND_AUDIENCE_ID,
      }),
    });

    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: email,
        subject: "You're in. One question before we begin.",
        html: `<p>Hi ${name},</p>
<p>Welcome to Writer's BFF. I'm glad you're here.</p>
<p>Before your first prompt arrives, I want to make sure it's built around <em>your</em> writing — not a generic version of it.</p>
<p><strong>What are you working on right now?</strong> A newsletter, a book, a blog, a personal practice — anything counts. Reply to this email and tell me in one sentence.</p>
<p>Your first prompt arrives tomorrow morning at 6am.</p>
<p>— Your Writer's BFF</p>`,
      }),
    });

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Something went wrong' });
  }
}
