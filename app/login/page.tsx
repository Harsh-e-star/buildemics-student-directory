import { AuthPage } from "../auth/page-shell";
export const metadata = { title: "Sign in", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ confirmation?: string }> }) {
  return <AuthPage signup={false} invalid={(await searchParams).confirmation === "invalid"} />;
}
