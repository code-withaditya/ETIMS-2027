import { redirect } from 'next/navigation';
export default function DelegateSignupRedirect() {
  redirect('/participant/signup');
}
