import { readFileSync } from 'node:fs';

// Sito statico: ogni pagina e ogni scheda viene pre-renderizzata in HTML al build.
// Quando i contenuti arriveranno dal CMS, il build va rilanciato a ogni pubblicazione (webhook).
const areas = { territorio: 'luoghi', marketplace: 'operatori', lavoro: 'opportunita', eventi: 'eventi', news: 'news' };

export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    const schede = Object.entries(areas).flatMap(([path, file]) =>
      JSON.parse(readFileSync(`content/${file}.json`, 'utf8')).map((i) => `/${path}/${i.id}`));
    return [...getStaticPaths(), ...schede];
  },
};
