'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { fetchCitedBoxOffice } from '@/lib/gemini-boxoffice';
export async function fetchBoxOfficeDataAction(movieName) {
  try { await requireAdmin(); } catch (e) { return { success:false, status:'unauthorized', message:e.message, rows:[], sources:[] }; }
  return fetchCitedBoxOffice(movieName);
}
