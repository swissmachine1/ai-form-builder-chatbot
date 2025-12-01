'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/components/providers/AuthProvider'
import Image from 'next/image'
import { toast } from 'sonner';

export default function SignUp() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showVerificationMessage, setShowVerificationMessage] = useState(false)

  const { signUp } = useAuth()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await signUp(email, password, firstName, lastName)
      if (error) throw error
      // Show verification message
      setShowVerificationMessage(true)
    } catch (error: any) {
      toast.error(error.message);
      setError(error.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="flex h-screen w-full bg-[#050505] p-3 gap-3 overflow-hidden font-sans selection:bg-orange-500/30">
      <div
        className="hidden lg:flex w-[45%] xl:w-[42%] rounded-[32px] relative overflow-hidden flex-col justify-between p-12 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#FDBA74_0%,#FB923C_15%,#EA580C_40%,#000000_85%)] z-0">
        </div>
        <div
          className="absolute inset-0 opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay pointer-events-none z-0">
        </div>
        <div className="absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.4)] pointer-events-none z-0"></div>
        <div className="relative z-10 flex items-center gap-3">
          <div
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-lg">
            <div className="w-4 h-4 bg-white rounded-[2px]"></div>
          </div>
          <span className="text-lg font-medium tracking-tight text-white drop-shadow-md">CleanFunnels</span>
        </div>
        <div className="relative z-10 space-y-10 max-w-md mt-auto mb-10">
          <div className="space-y-4">
            <h1 className="text-5xl font-medium tracking-tight leading-[1.1]">Get Started with Us</h1>
            <p className="text-white/70 text-[15px] font-light leading-relaxed max-w-sm">
              Complete these easy steps to register your account and start automating your intake.
            </p>
          </div>
          <div className="space-y-3 pt-4">
            <div
              className="bg-white text-black p-4 rounded-2xl flex items-center gap-4 shadow-xl transform scale-[1.02] transition-transform">
              <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-[12px] font-bold shrink-0">
                1
              </div>
              <span className="text-[14px] font-medium">Create your account</span>
            </div>
            <div
              className="bg-white/5 backdrop-blur-md text-white/70 p-4 rounded-2xl flex items-center gap-4 border border-white/10 hover:bg-white/10 transition-colors">
              <div
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[12px] font-bold shrink-0">
                2</div>
              <span className="text-[14px] font-medium">Configure your workspace</span>
            </div>
            <div
              className="bg-white/5 backdrop-blur-md text-white/70 p-4 rounded-2xl flex items-center gap-4 border border-white/10 hover:bg-white/10 transition-colors">
              <div
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[12px] font-bold shrink-0">
                3</div>
              <span className="text-[14px] font-medium">Generate your flow</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-[#050505] relative">
        <div className="w-full max-w-[440px] px-8 py-12 flex flex-col">
          {showVerificationMessage ?
            (<div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-3xl font-extrabold text-white mb-2">
                Check your email
              </h2>
              <p className="text-sm text-white mb-6">
                We&apos;ve sent a verification link to <strong>{email}</strong>
              </p>
              <p className="text-sm text-white mb-6">
                Please click the link in the email to verify your account and complete your registration.
              </p>
              <div className="space-y-3">
                <p className="text-xs text-white">
                  Didn&apos;t receive the email? Check your spam folder or{' '}
                  <button
                    onClick={() => setShowVerificationMessage(false)}
                    className="text-indigo-600 hover:text-indigo-500 font-medium"
                  >
                    try again
                  </button>
                </p>
                <Link
                  href="/signin"
                  className="block text-sm text-indigo-600 hover:text-indigo-500 font-medium"
                >
                  Back to sign in
                </Link>
              </div>
            </div>)
            :
            (<>
              <div className="text-center space-y-3 mb-10">
                <h2 className="text-3xl font-medium text-[#EDEDED] tracking-tight">Sign Up Account</h2>
                <p className="text-[14px] text-[#A1A1AA]">Enter your personal data to create your account.</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-8">
                <button className="h-12 rounded-xl bg-[#141414] border border-white/5 hover:border-white/10 hover:bg-[#1A1A1A] transition-all flex items-center justify-center gap-2 text-[13px] font-medium text-white group">
                  <Image className="w-5 h-5 opacity-90 group-hover:scale-110 transition-transform" alt="Google" src="https://www.svgrepo.com/show/475656/google-color.svg" width={10} height={10} />
                  Google
                </button>
                <button className="h-12 rounded-xl bg-[#141414] border border-white/5 hover:border-white/10 hover:bg-[#1A1A1A] transition-all flex items-center justify-center gap-2 text-[13px] font-medium text-white group">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    className="lucide lucide-github text-white opacity-90 group-hover:scale-110 transition-transform"
                    aria-hidden="true">
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path>
                    <path d="M9 18c-4.51 2-5-2-7-2"></path>
                  </svg>
                  Github
                </button>
              </div>
              <div className="relative mb-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10">
                  </div>
                </div>
                <div className="relative flex justify-center text-[12px] text-[#52525B] font-medium uppercase tracking-wide bg-[#050505] px-4"> Or</div>
              </div>
              <form className="space-y-5" onSubmit={handleSignUp}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#A1A1AA]">First Name</label>
                    <input placeholder="eg. John"
                      className="w-full h-12 bg-[#141414] border border-white/5 rounded-xl px-4 text-[13px] text-white placeholder:text-[#52525B] focus:outline-none focus:border-white/20 focus:bg-[#1A1A1A] transition-all"
                      type="text" value={firstName}
                      onChange={(e) => setFirstName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[13px] font-medium text-[#A1A1AA]">Last Name</label>
                    <input placeholder="eg. Doe"
                      className="w-full h-12 bg-[#141414] border border-white/5 rounded-xl px-4 text-[13px] text-white placeholder:text-[#52525B] focus:outline-none focus:border-white/20 focus:bg-[#1A1A1A] transition-all"
                      type="text" value={lastName}
                      onChange={(e) => setLastName(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2"><label className="text-[13px] font-medium text-[#A1A1AA]">Email</label>
                  <input placeholder="eg. john@company.com"
                    className="w-full h-12 bg-[#141414] border border-white/5 rounded-xl px-4 text-[13px] text-white placeholder:text-[#52525B] focus:outline-none focus:border-white/20 focus:bg-[#1A1A1A] transition-all"
                    type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2"><label className="text-[13px] font-medium text-[#A1A1AA]">Password</label>
                  <div className="relative"><input placeholder="Enter your password"
                    className="w-full h-12 bg-[#141414] border border-white/5 rounded-xl px-4 text-[13px] text-white placeholder:text-[#52525B] focus:outline-none focus:border-white/20 focus:bg-[#1A1A1A] transition-all pr-10"
                    type="password" value={password}
                    onChange={(e) => setPassword(e.target.value)} />
                    <button type="button" className="absolute right-4 top-3.5 text-[#52525B] hover:text-white transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-eye" aria-hidden="true">
                        <path
                          d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0">
                        </path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#52525B] pt-1">Must be at least 8 characters.</p>
                </div>
                <button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-white text-black font-medium text-[14px] hover:bg-[#EDEDED] transition-all shadow-[0_0_25px_-5px_rgba(255,255,255,0.2)] hover:shadow-[0_0_35px_-5px_rgba(255,255,255,0.3)] mt-2 active:scale-[0.99]">
                  {loading ? 'Creating account...' : 'Sign up'}
                </button>
              </form>
              <div className="mt-8 text-center">
                <p className="text-[13px] text-[#A1A1AA]">
                  Already have an account?
                  <Link href="/signin">
                    <button
                      className="text-white font-medium hover:underline underline-offset-4 decoration-white/30 ml-1.5 transition-all">
                      Log in
                    </button>
                  </Link>
                </p>
              </div>
            </>)
          }
        </div>
      </div>
    </div>
  )
}

