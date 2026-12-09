import { redirect } from 'next/navigation';
export default function DelegateRegisterRedirect() {
  redirect('/participant/register');
}
