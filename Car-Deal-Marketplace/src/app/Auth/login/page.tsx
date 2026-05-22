"use client";
import type React from "react";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmail, signInWithGoogle } from "@/lib/auth";
import { getSavedAccounts, getSelectedAccount, setSelectedAccount } from '@/lib/savedAccounts';
import { supabase } from '@/lib/supabaseClient';
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const passwordRef = useRef<HTMLInputElement | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Enter email & password.");
      return;
    }

    try {
      setLoading(true);
      const data = await signInWithEmail(formData.email, formData.password);
      try {
        try {
          console.log('[remember/store client] signInWithEmail response', JSON.stringify(data));
        } catch (e) {
          console.log('[remember/store client] signInWithEmail response (fallback)', data);
        }
        const sessionObj = (data as any)?.session;
        try { console.log('[remember/store client] session info', { keys: sessionObj ? Object.keys(sessionObj) : null, refreshLength: sessionObj?.refresh_token?.length }); } catch (e) { }
        if (sessionObj?.refresh_token && sessionObj.refresh_token === formData.password) {
          console.error('remember/store: refresh_token equals entered password — possible bug');
        }
      } catch (e) { }

      // store refresh token server-side in httpOnly cookie for one-click restore
      try {
        // use the signIn response only (do NOT fall back to getSession immediately)
        const refresh = (data as any)?.session?.refresh_token;
        if (!refresh) {
          console.error('remember store: no refresh_token in signIn response', data);
        } else {
          if (typeof refresh === 'string' && refresh.length < 40) {
            console.warn('remember store: refresh token is short, but storing it anyway for now', { refreshLength: refresh.length, refreshStart: refresh.substring(0, 30) });
          }
          console.log('[remember/store client] sending refresh', { refreshLength: refresh.length, refreshStart: refresh.substring(0, 30) });
          await fetch(`/api/remember/store?email=${encodeURIComponent(formData.email)}`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: refresh }),
          });
        }
      } catch (e) { console.warn('remember store failed', e); }


      // After login, load profile to decide redirect (try dealer first, then broker)
      try {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        if (token) {
          // try dealer profile
          let resp = await fetch(`${apiUrl}/dealer/profile`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (resp.ok) {
            const profile = await resp.json();
            const role = (profile.role || '').toString().toUpperCase();
            if (role === 'ADMIN') {
              router.push('/AdminPanel');
            } else if (role === 'SELLER') {
              router.push('/DealerPortal');
            } else if (role === 'BUYER') {
              router.push('/MyProfile');
            } else {
              router.push('/');
            }
          } else {
            // try broker profile
            resp = await fetch(`${apiUrl}/broker/profile`, {
              method: 'GET',
              headers: { 'Authorization': `Bearer ${token}` },
            });
            if (resp.ok) {
              router.push('/BrokerPortal/Profile');
            } else {
              router.push('/');
            }
          }
        } else {
          router.push('/');
        }
      } catch (err) {
        console.error('Post-login redirect error:', err);
        router.push('/');
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err?.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      // User will be redirected to Google, then back to /auth/callback
    } catch (err: any) {
      console.error("Google login error:", err);
      setError(err?.message || "Google login failed.");
      setLoading(false);
    }
  };

  // Load saved accounts and selected account for quick chooser
  const [savedAccounts, setSavedAccounts] = useState<any[]>([]);
  useEffect(() => {
    try {
      const arr = getSavedAccounts();
      setSavedAccounts(arr);
      const sel = getSelectedAccount();
      if (sel) {
        // clear selected so it doesn't persist after processing
        setSelectedAccount(null);
        // if selected account contains a refresh token, attempt restore immediately
        if (sel.accessToken && sel.refreshToken) {
          // kick off restore flow
          (async () => {
            setLoading(true);
            try {
              const { data, error } = await (supabase.auth as any).setSession({ access_token: sel.accessToken, refresh_token: sel.refreshToken });
              if (error) {
                console.error('Restore session error:', error);
                setError('Unable to restore session for that account.');
                setLoading(false);
                return;
              }
              // redirect using same logic as login
              const sessionData = await supabase.auth.getSession();
              const token = sessionData.data.session?.access_token;
              const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
              if (token) {
                let resp = await fetch(`${apiUrl}/dealer/profile`, {
                  method: 'GET',
                  headers: { 'Authorization': `Bearer ${token}` },
                });
                if (resp.ok) {
                  const profile = await resp.json();
                  const role = (profile.role || '').toString().toUpperCase();
                  if (role === 'ADMIN') window.location.href = '/AdminPanel';
                  else if (role === 'SELLER') window.location.href = '/DealerPortal';
                  else if (role === 'BUYER') window.location.href = '/MyProfile';
                  else window.location.href = '/';
                } else {
                  resp = await fetch(`${apiUrl}/broker/profile`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                  });
                  if (resp.ok) window.location.href = '/BrokerPortal/Profile';
                  else window.location.href = '/';
                }
              } else {
                window.location.href = '/';
              }
            } catch (e) {
              console.error('Auto-restore error:', e);
            } finally {
              setLoading(false);
            }
          })();
        } else if (sel.email) {
          setFormData((p) => ({ ...p, email: sel.email }));
          // focus password input so user can quickly enter password and submit
          setTimeout(() => passwordRef.current?.focus(), 50);
        }
      }
    } catch (e) { }
  }, []);

  const handleChooseSaved = (a: any) => {
    // Try server-side restore via secure cookie for this email
    (async () => {
      setLoading(true);
      try {
        const resp = await fetch(`/api/remember/restore?email=${encodeURIComponent(a.email)}`, { credentials: 'include' });
        if (resp.ok) {
          const json = await resp.json();
          if (json?.session) {
            // apply session to client
            const { access_token, refresh_token } = json.session;
            try {
              const { data, error } = await (supabase.auth as any).setSession({ access_token, refresh_token });
              if (error) throw error;
              try { setSelectedAccount(null); } catch (e) { }

              // Role-based navigation after successful restore
              try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

                // Try dealer profile first
                let profileResp = await fetch(`${apiUrl}/dealer/profile`, {
                  method: 'GET',
                  headers: { 'Authorization': `Bearer ${access_token}` },
                });

                if (profileResp.ok) {
                  const profile = await profileResp.json();
                  const userRole = (profile.role || '').toString().toUpperCase();
                  if (userRole === 'ADMIN') {
                    window.location.href = '/AdminPanel';
                  } else if (userRole === 'SELLER') {
                    window.location.href = '/DealerPortal';
                  } else if (userRole === 'BUYER') {
                    window.location.href = '/MyProfile';
                  } else {
                    window.location.href = '/';
                  }
                } else {
                  // Try broker profile
                  profileResp = await fetch(`${apiUrl}/broker/profile`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${access_token}` },
                  });
                  if (profileResp.ok) {
                    window.location.href = '/BrokerPortal/Profile';
                  } else {
                    window.location.href = '/';
                  }
                }
              } catch (e) {
                console.error('Login page: role-based redirect error', e);
                window.location.href = '/';
              }
              return;
            } catch (e) {
              console.error('Client setSession failed', e);
            }
          }
        }
      } catch (e) {
        console.error('Server restore failed', e);
      } finally {
        // fallback: prefill email and focus password
        setFormData((p) => ({ ...p, email: a.email }));
        setTimeout(() => passwordRef.current?.focus(), 50);
        setLoading(false);
      }
    })();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
        <h1 className="text-2xl font-semibold text-gray-800 text-center mb-8">Login</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {savedAccounts.length > 0 && (
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-2">Previously used accounts</div>
            <div className="flex flex-col gap-2">
              {savedAccounts.map((a: any) => (
                <button key={a.email} type="button" onClick={() => handleChooseSaved(a)} className="w-full flex items-center gap-3 p-2 border rounded hover:bg-gray-50 text-left">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 shrink-0">
                    {a.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.image} alt={a.name || a.email} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">{(a.name || a.email || '').charAt(0).toUpperCase()}</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-800">{a.name || a.email}</div>
                    <div className="text-xs text-gray-400">{a.email}</div>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-2 text-center text-xs text-gray-500">Or use another profile</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="email"
              name="email"
              placeholder="Your email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full h-12 px-4 bg-gray-50 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full h-12 px-4 pr-12 bg-gray-50 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
            </button>
          </div>

          <div className="text-start text-sm text-gray-600">
            By logging in, you accept our{" "}
            <Link href="/terms-and-condition" className="text-[#7800B0] underline">
              Terms & Conditions
            </Link>
          </div>

          <button
            type="submit"
            className="w-full h-12 bg-[#7800B0] hover:bg-transparent border-2 border-[#7800B0] text-white hover:text-[#7800B0] font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-2">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-gray-400 text-xs font-medium">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Google OAuth Login */}
        <div className="mt-0">
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full h-12 flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-800 rounded-md shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {/* Google icon SVG */}
            <svg className="h-5 w-5" viewBox="0 0 48 48">
              <g>
                <path fill="#4285F4" d="M44.5,20H24v8.5h11.7C34.6,33.9,30,37,24,37c-7.2,0-13-5.8-13-13s5.8-13,13-13c3.1,0,6,.8,8.3,2.3l6.4-6.4C35.4,4.5,29.9,2,24,2C12.4,2,3,11.4,3,23s9.4,21,21,21c10.5,0,20-8,20-21C44.9,22.8,44.7,21.4,44.5,20z" />
                <path fill="#34A853" d="M6.3,14.8l7,5.1C15.3,16.5,19.3,14,24,14c3.1,0,6,.8,8.3,2.3l6.4-6.4C35.4,4.5,29.9,2,24,2C16.5,2,9.8,6.6,6.3,14.8z" />
                <path fill="#FBBC05" d="M24,44c5.5,0,10.2-1.8,13.5-4.9l-6.2-5.1c-1.8,1.2-4.1,1.9-7.3,1.9c-6,0-10.9-3.9-12.7-9.3l-7,5.4C9.8,41.4,16.5,44,24,44z" />
                <path fill="#EA4335" d="M44.5,20H24v8.5h11.7c-1,2.8-3.2,5-6.2,6.6l6.2,5.1c3.6-3.3,5.8-8,5.8-13.2C44.9,22.8,44.7,21.4,44.5,20z" />
              </g>
            </svg>
            Continue with Google
          </button>
        </div>

        <div className="mt-8 text-center space-y-3">
          <p className="text-gray-600 text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/Auth/Register" className="text-[#7800B0] underline hover:text-black">
              Sign Up here
            </Link>
          </p>
          <p className="text-gray-600 text-sm">
            <Link href="/Auth/ForgotPassword" className="text-[#7800B0] underline hover:text-black">
              Forgot Password?
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
