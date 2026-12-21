import { SMTPClient } from 'emailjs';

const MAX_REQUEST_SIZE = 32_768;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_SUBJECT_LENGTH = 180;
const MAX_MESSAGE_LENGTH = 5_000;

function jsonResponse(body, status) {
    return Response.json(body, {
        status,
        headers: { 'Cache-Control': 'no-store' }
    });
}

export default {
    async fetch(request) {
        if (request.method !== 'POST') {
            return jsonResponse({ error: 'Method not allowed.' }, 405);
        }

        const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
        if (contentType !== 'application/json') {
            return jsonResponse({ error: 'Expected a JSON request.' }, 415);
        }

        const contentLength = Number(request.headers.get('content-length') ?? 0);
        if (contentLength > MAX_REQUEST_SIZE) {
            return jsonResponse({ error: 'Request is too large.' }, 413);
        }

        let payload;
        try {
            payload = await request.json();
        } catch {
            return jsonResponse({ error: 'Invalid JSON request.' }, 400);
        }

        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
            return jsonResponse({ error: 'Invalid form submission.' }, 400);
        }

        const { name, email, subject, message, website } = payload;
        if (
            typeof name !== 'string'
            || typeof email !== 'string'
            || typeof subject !== 'string'
            || typeof message !== 'string'
            || (website !== undefined && typeof website !== 'string')
        ) {
            return jsonResponse({ error: 'Invalid form submission.' }, 400);
        }

        if (website?.trim()) {
            return jsonResponse({ error: 'Invalid form submission.' }, 400);
        }

        const senderName = name.trim();
        const senderEmail = email.trim();
        const emailSubject = subject.trim().replace(/[\r\n]+/g, ' ');
        const emailMessage = message.trim();

        if (
            !senderName
            || senderName.length > MAX_NAME_LENGTH
            || senderEmail.length > MAX_EMAIL_LENGTH
            || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)
            || !emailSubject
            || emailSubject.length > MAX_SUBJECT_LENGTH
            || !emailMessage
            || emailMessage.length > MAX_MESSAGE_LENGTH
        ) {
            return jsonResponse({ error: 'Invalid form submission.' }, 400);
        }

        const host = process.env.SMTP_HOST?.trim();
        const port = Number(process.env.SMTP_PORT || 587);
        const user = process.env.SMTP_USER?.trim();
        const password = process.env.SMTP_PASSWORD;
        const from = process.env.SMTP_FROM?.trim();
        const to = process.env.CONTACT_TO_EMAIL?.trim();

        if (
            !host
            || !Number.isInteger(port)
            || port < 1
            || port > 65_535
            || !user
            || !password
            || !from
            || !to
        ) {
            console.error('Contact email is not configured. Set the SMTP and contact email environment variables.');
            return jsonResponse({ error: 'Email service is not configured.' }, 503);
        }

        let client;
        try {
            client = new SMTPClient({
                host,
                port,
                user,
                password,
                ssl: port === 465,
                tls: port !== 465,
                timeout: 10_000
            });

            await client.sendAsync({
                from,
                to,
                'reply-to': senderEmail,
                subject: emailSubject,
                text: `Name: ${senderName}\nEmail: ${senderEmail}\n\n${emailMessage}`
            });

            return jsonResponse({ message: 'Message sent.' }, 200);
        } catch (error) {
            console.error('Contact email delivery failed.', error);
            return jsonResponse({ error: 'Could not send the message.' }, 502);
        } finally {
            client?.close();
        }
    }
};
