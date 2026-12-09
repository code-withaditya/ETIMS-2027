import { redirect } from 'next/navigation';
export default function DelegateStatusRedirect() {
  redirect('/participant/status');
}
