import axios from "axios";
import { supabase } from "./supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function getAuthHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not authenticated");
  return { Authorization: `Bearer ${token}` };
}

export async function transcribeAudio(blob: Blob, filename: string) {
  const headers = await getAuthHeader();
  const form = new FormData();
  form.append("file", blob, filename);
  const { data } = await axios.post(`${API_URL}/transcribe`, form, {
    headers: { ...headers },
    timeout: 60000,
  });
  return data;
}

export async function getTranscripts() {
  const headers = await getAuthHeader();
  const { data } = await axios.get(`${API_URL}/transcripts`, { headers });
  return data.transcripts;
}

export async function deleteTranscript(id: string) {
  const headers = await getAuthHeader();
  await axios.delete(`${API_URL}/transcripts/${id}`, { headers });
}
