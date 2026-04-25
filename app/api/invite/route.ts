import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const { email, workspace_id } = await req.json();

    if (!email || !workspace_id) {
      return NextResponse.json({ error: 'Email et workspace_id requis' }, { status: 400 });
    }

    // Créer l'invitation dans Supabase
    const { data, error } = await supabase
      .from('invitations')
      .insert([
        { email, workspace_id }
      ])
      .select()
      .single();

    if (error) {
        if (error.code === '23505') { // Code d'erreur unique violation (PostgreSQL)
             return NextResponse.json({ error: 'Cet email est déjà invité à ce workspace.' }, { status: 400 });
        }
        throw error;
    }

    // Récupérer dynamiquement le domaine (localhost ou le vrai site en ligne)
    const origin = new URL(req.url).origin;
    const inviteLink = `${origin}/login?mode=register&invite_token=${data.token}&email=${encodeURIComponent(email)}`;

    return NextResponse.json({ success: true, inviteLink });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
