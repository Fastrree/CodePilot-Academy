export interface ApiHealth {
  status: string;
  service: string;
  modules: string[];
  utc: string;
}

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5080";

export async function fetchApiHealth(): Promise<ApiHealth> {
  const response = await fetch(`${baseUrl}/health`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Health request failed with status ${response.status}`);
  }

  return (await response.json()) as ApiHealth;
}
