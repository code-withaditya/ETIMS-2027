import { redirect } from 'next/navigation';
export default function DelegateLoginRedirect() {
  redirect('/participant/login');
}
