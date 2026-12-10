const BASE = import.meta.env.BASE_URL || "/";

async function getJson(name) {
  const response = await fetch(`${BASE}mock/${name}.json`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`加载 ${name}.json 失败：${response.status}`);
  }

  return response.json();
}

export const getDashboard = () => getJson("dashboard");
export const getVocabulary = () => getJson("vocabulary");
export const getListening = () => getJson("listening");
export const getReading = () => getJson("reading");
export const getWriting = () => getJson("writing");
