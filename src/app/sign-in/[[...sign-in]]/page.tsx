import { SignIn } from "@clerk/nextjs";
import { AuthSetupNotice } from "@/components/auth-setup-notice";
export default function SignInPage(){
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY) return <AuthSetupNotice/>;
  return <div className="auth-screen"><a className="brand" href="/"><span className="brand-mark">c</span>careernova<span className="brand-ai">AI</span></a><SignIn forceRedirectUrl="/dashboard" appearance={{ options: { socialButtonsPlacement: "top", socialButtonsVariant: "blockButton" } }}/></div>;
}
