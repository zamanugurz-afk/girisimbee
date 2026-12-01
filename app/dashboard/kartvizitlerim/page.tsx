import { redirect } from 'next/navigation';

export default function DashboardKartvizitlerimPage() {
  redirect('/dashboard/islerim?tab=kartvizitler');
}
