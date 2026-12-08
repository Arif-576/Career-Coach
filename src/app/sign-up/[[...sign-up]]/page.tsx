import { SignUp } from "@clerk/nextjs";
import { AuthSetupNotice } from "@/components/auth-setup-notice";
export default async function SignUpPage({searchParams}:{searchParams:Promise<{ref?:string|string[]}>}){
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) return <AuthSetupNotice/>;
  const params=await searchParams,raw=Array.isArray(params.ref)?params.ref[0]:params.ref;
  const referral=raw&&/^[a-f0-9]{20}$/i.test(raw)?`?ref=${raw}`:"";
  return <div className="auth-screen"><a className="brand" href="/"><span className="brand-mark">c</span>careernova<span className="brand-ai">AI</span></a><SignUp forceRedirectUrl={`/onboarding${referral}`} appearance={{ options: { socialButtonsPlacement: "top", socialButtonsVariant: "blockButton" } }}/></div>;
}
