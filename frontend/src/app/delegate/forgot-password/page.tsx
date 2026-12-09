import { redirect } from 'next/navigation';
export default function DelegateForgotPasswordRedirect() {
  redirect('/participant/forgot-password');
}
