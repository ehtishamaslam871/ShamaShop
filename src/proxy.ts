import { withAuth } from "next-auth/middleware";

export default withAuth(
  function proxy() {
    return;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;

        if (!token) {
          return false;
        }

        if (path.startsWith("/dashboard/admin")) {
          return token.role === "admin";
        }

        if (path.startsWith("/dashboard/vendor")) {
          return token.role === "vendor";
        }

        if (path.startsWith("/dashboard")) {
          return token.role === "admin" || token.role === "vendor";
        }

        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/orders/:path*", "/checkout"],
};
