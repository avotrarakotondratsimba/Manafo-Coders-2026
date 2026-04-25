import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize a Supabase admin client
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { workspace_id } = await req.json();

    if (!workspace_id) {
      return NextResponse.json({ error: 'workspace_id is required' }, { status: 400 });
    }

    // Get all members for this workspace
    const { data: members, error } = await supabaseAdmin
      .from('workspace_members')
      .select('*')
      .eq('workspace_id', workspace_id)
      .order('points_balance', { ascending: false });

    if (error || !members) {
      return NextResponse.json({ members: [] });
    }

    // Fetch user details
    const membersWithDetails = await Promise.all(
      members.map(async (member) => {
        try {
          const { data: userResp } = await supabaseAdmin.auth.admin.getUserById(member.user_id);
          const user = userResp?.user;
          const metadata = user?.user_metadata || {};
          
          let fullName = metadata.full_name || metadata.first_name || '';
          if (!fullName && user?.email) {
            fullName = user.email.split('@')[0];
          }
          if (!fullName) {
            fullName = `Joueur ${member.user_id.split('-')[0]}`;
          }

          return {
            ...member,
            full_name: fullName,
            email: user?.email || '',
          };
        } catch (e) {
          // Fallback if user is not found
          return {
            ...member,
            full_name: `Joueur ${member.user_id.split('-')[0]}`,
            email: '',
          };
        }
      })
    );

    return NextResponse.json({ members: membersWithDetails });
  } catch (error) {
    console.error('Error fetching members:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
