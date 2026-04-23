import { LoginPanel } from "@/components/forms/login-panel";
import { getLoginMethods } from "@/lib/auth/providers";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-10 lg:px-6">
      <LoginPanel methods={getLoginMethods()} />
    </div>
  );
}
