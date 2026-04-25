import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { emails, userId } = await req.json();

    if (!emails || !emails.length || !userId) {
      return NextResponse.json({ error: 'Données manquantes' }, { status: 400 });
    }

    // Créer un client Supabase admin pour contourner les règles RLS (et la boucle infinie)
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY! // Clé secrète admin
    );

    // 1. Attendre un court instant (1 seconde) pour s'assurer que le Trigger Supabase a fini de créer les invitations
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 2. Récupérer les invitations générées par le trigger pour cet utilisateur
    const { data: invitations, error } = await supabaseAdmin
      .from('invitations')
      .select('email, token')
      .in('email', emails)
      .eq('invited_by', userId);

    if (error) throw error;
    if (!invitations || invitations.length === 0) {
       return NextResponse.json({ error: 'Aucune invitation trouvée dans la base de données' }, { status: 404 });
    }

    // On récupère aussi le nom du workspace
    const { data: workspace } = await supabaseAdmin
      .from('workspaces')
      .select('name')
      .eq('admin_id', userId)
      .single();

    const workspaceName = workspace?.name || "votre entreprise";

    // 3. Configuration Nodemailer (SMTP)
    // IMPORTANT : Vous devez ajouter EMAIL_USER et EMAIL_PASSWORD dans votre fichier .env.local
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD, // Utiliser un "Mot de passe d'application" Google
      },
    });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;

    // 4. Envoyer les emails
    for (const invite of invitations) {
      const inviteLink = `${siteUrl}/login?mode=register&invite_token=${invite.token}&email=${encodeURIComponent(invite.email)}`;
      
      const mailOptions = {
        from: `"BetWork" <${process.env.EMAIL_USER}>`,
        to: invite.email,
        subject: `Invitation à rejoindre ${workspaceName} sur BetWork`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center; max-width: 500px; margin: 0 auto; background-color: #f9fafb; border-radius: 12px; border: 1px solid #e5e7eb;">
            <h2 style="color: #111827;">Bonjour !</h2>
            <p style="color: #4b5563; font-size: 16px;">Vous avez été invité(e) à rejoindre l'espace de travail <strong>${workspaceName}</strong> sur l'application BetWork.</p>
            <p style="margin: 30px 0;">
              <a href="${inviteLink}" style="background-color: #000; color: #fff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Accepter l'invitation
              </a>
            </p>
            <p style="color: #9ca3af; font-size: 12px; margin-top: 40px;">Si le bouton ne fonctionne pas, copiez-collez ce lien dans votre navigateur : <br/> <a href="${inviteLink}" style="color: #6b7280;">${inviteLink}</a></p>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
    }

    return NextResponse.json({ success: true, count: invitations.length });
  } catch (error: any) {
    console.error("Erreur API send-invites:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
