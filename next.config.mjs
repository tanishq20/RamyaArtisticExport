const security = [["X-Content-Type-Options", "nosniff"], ["X-Frame-Options", "DENY"], ["Referrer-Policy", "strict-origin-when-cross-origin"], ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"]].map(([key, value]) => ({ key, value }));
export default {
  allowedDevOrigins: ["192.168.1.11"],
  redirects: async () => [{ source: "/admin.html", destination: "/admin", permanent: true }],
  headers: async () => [{ source: "/:path*", headers: security }],
};
