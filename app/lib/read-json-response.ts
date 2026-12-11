export async function readJsonResponse<T>(response: Response): Promise<T> {
  const body = await response.text();
  try {
    return JSON.parse(body) as T;
  } catch {
    const status = `HTTP ${response.status}`;
    throw new Error(
      response.ok
        ? `Réponse JSON invalide du serveur (${status}).`
        : `Le serveur a renvoyé une réponse vide ou invalide (${status}).`,
    );
  }
}
