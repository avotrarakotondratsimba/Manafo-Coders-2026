import { NextResponse } from 'next/server';

const SECURITY_URL =
  'https://tokonyt.app.n8n.cloud/webhook/c3b9b0d0-adc9-476a-a7ff-feefddd9918f';
const CHATBOT_URL =
  'https://tokonyt.app.n8n.cloud/webhook/150db762-4cca-40c6-a720-7cfa67f5c0a1';

type ChatRequestBody = {
  message?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function valueToReply(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return null;
}

function getChatbotReply(data: unknown): string {
  if (isRecord(data)) {
    return (
      valueToReply(data.output) ??
      valueToReply(data.response) ??
      "Pas de reponse"
    );
  }

  if (Array.isArray(data) && isRecord(data[0])) {
    return (
      valueToReply(data[0].output) ??
      valueToReply(data[0].response) ??
      "Pas de reponse"
    );
  }

  return "Pas de reponse";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatRequestBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      return NextResponse.json(
        { error: 'Message requis' },
        { status: 400 }
      );
    }

    const securityCheck = await fetch(SECURITY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    if (securityCheck.status !== 200) {
      return NextResponse.json({
        reply: "It's not safe to answer this question.",
      });
    }

    const response = await fetch(CHATBOT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Erreur de connexion n8n' },
        { status: 502 }
      );
    }

    const data = await response.json();
    console.log('Donnees recues de n8n (Chatbot):', data);

    return NextResponse.json({
      reply: getChatbotReply(data),
    });
  } catch (error) {
    console.error('Erreur API:', error);
    return NextResponse.json(
      { error: 'Erreur de connexion n8n' },
      { status: 500 }
    );
  }
}
