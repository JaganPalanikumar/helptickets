import { withAuth } from 'next-auth/middleware';

// More on how NextAuth.js middleware works: https://next-auth.js.org/configuration/nextjs#middleware

//Root level paths that mentors have access to OVER regular users
//For example, "/" is accessible by mentors, but users can also access it, so we DO NOT include it.
const mentorPaths = ['/mentor', '/dashboard'];

export default withAuth({
  callbacks: {
    async authorized({ req, token }) {
      const { pathname } = req.nextUrl;

      console.log('[Middleware] pathname:', pathname);
      console.log('[Middleware] token exists:', !!token);
      console.log('[Middleware] token email:', token?.email);
      console.log('[Middleware] token admin:', token?.admin, 'mentor:', token?.mentor);
      console.log('[Middleware] NEXTAUTH_SECRET set:', !!process.env.NEXTAUTH_SECRET);
      console.log('[Middleware] NEXTAUTH_URL:', process.env.NEXTAUTH_URL);

      if (!token || !token.email) {
        console.log('[Middleware] BLOCKED — no token or email, redirecting to /login');
        return false;
      }

      let data = { isAdmin: false, isMentor: true };
      try {
        data.isMentor = false;
      } catch (e) {
        console.log('[Middleware] error', e);
      }

      if (data.isAdmin) {
        return true;
      }

      mentorPaths.forEach((path) => {
        if (pathname.includes(path)) {
          return data.isMentor;
        }
      });

      console.log('[Middleware] ALLOWED — token valid for', pathname);
      return !!token;
    },
  },
  pages: {
    signIn: '/login',
  },
});

//Paths to run this middleware on  (all paths that require a user to be signed in)
export const config = {
  matcher: ['/admin', '/mentor', '/', '/dashboard/:path*'],
};
