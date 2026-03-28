import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import prisma from '../../../lib/prisma';

import { isMentor } from '@/lib/helpers/permission-helper';

export default NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
  },
  debug: true,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  callbacks: {
    jwt: async ({ token, account, user }) => {
      console.log('[NextAuth][jwt] callback fired');
      console.log('[NextAuth][jwt] token email:', token?.email);
      console.log('[NextAuth][jwt] account provider:', account?.provider);
      console.log('[NextAuth][jwt] user from OAuth:', user?.email);
      console.log('[NextAuth][jwt] NEXTAUTH_SECRET set:', !!process.env.NEXTAUTH_SECRET);
      console.log('[NextAuth][jwt] NEXTAUTH_URL:', process.env.NEXTAUTH_URL);

      const dbUser = await prisma.user.findUnique({
        where: {
          email: token?.email || '',
        },
        include: {
          roles: true,
        },
      });

      console.log('[NextAuth][jwt] dbUser found:', !!dbUser, dbUser?.email);

      if (!dbUser) {
        console.log('[NextAuth][jwt] no dbUser, returning token as-is');
        return token;
      }

      const hasMentorRole = await isMentor(dbUser);
      console.log('[NextAuth][jwt] hasMentorRole:', hasMentorRole, 'isAdmin:', dbUser?.admin);

      token.admin = dbUser?.admin || false;
      token.mentor = hasMentorRole;
      return token;
    },
    session: async ({ session, token }) => {
      console.log('[NextAuth][session] callback fired');
      console.log('[NextAuth][session] token email:', token?.email);
      console.log('[NextAuth][session] session user:', session?.user?.email);

      const user = await prisma.user.findUnique({
        where: {
          email: token?.email || '',
        },
        include: {
          roles: true,
        },
      });

      console.log('[NextAuth][session] dbUser found:', !!user, user?.email);

      if (!user) {
        console.log('[NextAuth][session] no dbUser, returning session as-is');
        return session;
      }

      const hasMentorRole = await isMentor(user);

      session.user.admin = user?.admin || false;
      session.user.mentor = hasMentorRole;
      console.log('[NextAuth][session] final session admin:', session.user.admin, 'mentor:', session.user.mentor);

      return session;
    },
    async redirect({ url, baseUrl }) {
      console.log('[NextAuth][redirect] url:', url, 'baseUrl:', baseUrl);
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
});
