// middleware/auth.js
// Middleware functions for route protection
 
// requireLogin: Blocks access to routes if no user is logged in
function requireLogin(req, res, next) {
  if (!req.session.user) {
    // No user in session — redirect to login
    return res.redirect('/auth/login');
  }
  // User is logged in — allow access to next handler
  next();
}
 
// requireAdmin: Blocks access if user is not an admin
function requireAdmin(req, res, next) {
  if (!req.session.user) {
    // Not logged in at all
    return res.redirect('/auth/login');
  }
  if (req.session.user.role !== 'admin') {
    // Logged in but not an admin
    return res.status(403).send(
      '<h1>403 - Forbidden</h1><p>You do not have admin access.</p><a href="/">Go Home</a>'
    );
  }
  // User is logged in AND is an admin — allow access
  next();
}
 
module.exports = { requireLogin, requireAdmin };
