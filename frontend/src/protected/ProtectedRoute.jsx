import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import API_BASE_URL from "../utils/apiConfig";

// ProtectedRoute wraps a route and optionally enforces a valid token.
// By default (`requireAuth` is true) the user must have a valid access token
// (i.e. be "logged in") to see the children.  When `requireAuth` is false
// the route becomes a "guest" route – it is always rendered whether or not a
// token exists.  We still query `/api/auth/me` on mount so that callers can
// inspect authentication state if needed, but the absence of a token won't
// block rendering when `requireAuth` is false.

function ProtectedRoute({ children, requireAuth = true }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const location = useLocation();

  useEffect(() => {
    let canceled = false;
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          credentials: "include",
        });
        if (!canceled) {
          const data = await res.json().catch(() => ({ authenticated: false }));
          setAuthenticated(res.ok && data.authenticated === true);
        }
      } catch {
        if (!canceled) setAuthenticated(false);
      } finally {
        if (!canceled) setLoading(false);
      }
    };

    checkAuth();

    return () => {
      canceled = true;
    };
  }, [location.pathname]);

  if (loading) return <div>Loading...</div>;

  // If authentication is required and we didn't get a valid token, redirect
  if (requireAuth && !authenticated) {
    return <Navigate to="/" replace />;
  }

  // Otherwise either we're authenticated or auth isn't required – render kids
  return children;
}

export default ProtectedRoute;