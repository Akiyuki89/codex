> [!definicao]
>
> Modelos e texturas são os arquivos mais pesados de um site 3D. Uma **CDN** é uma rede de servidores que guarda cópias deles em muitas cidades, e entrega da mais próxima. Junto dela vai uma segunda economia, maior ainda: o navegador guardar o arquivo, e **não pedir de novo**.

> [!analogia] O depósito de água do bairro
>
> O galão não vem da fonte, na serra, a cada pedido. Há um depósito na esquina, que recebe um caminhão por semana. Você liga, e em dez minutos está na porta. E enquanto o galão da sua cozinha tem água, você **nem liga**. A CDN é o depósito, e o cache do navegador é a sua cozinha.

```animacao
deposito-de-agua-threejs
```

## O problema do nome

Se o navegador guarda `cadeira.glb` por um ano, e amanhã você conserta a cadeira, quem já visitou continua com a velha. A saída é pôr no nome um **código tirado do conteúdo**. Mudou um byte, muda o código, e o navegador trata como arquivo novo.

O Vite faz isso com o que passa por `import`. O que está na pasta `public` fica com o nome que tem. Este programa resolve para os modelos:

```js publicar.mjs
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const [, , origem, destino] = process.argv;
fs.mkdirSync(destino, { recursive: true });
const lista = {};

for (const nome of fs.readdirSync(origem).filter((n) => /\.(glb|ktx2|hdr)$/.test(n)).sort()) {
  const bytes = fs.readFileSync(path.join(origem, nome));
  const codigo = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  const { name, ext } = path.parse(nome);
  const novo = `${name}.${codigo}${ext}`;
  fs.writeFileSync(path.join(destino, novo), bytes);
  lista[nome] = { arquivo: novo, kB: Math.round(bytes.length / 1024) };
}

fs.writeFileSync(path.join(destino, "lista.json"), JSON.stringify(lista, null, 2));
console.log(JSON.stringify(lista, null, 2));
```

Com dois modelos na pasta:

```bash
node publicar.mjs modelos saida
```

```text saída
{
  "castelo.glb": {
    "arquivo": "castelo.0412e1e3.glb",
    "kB": 44
  },
  "robo.glb": {
    "arquivo": "robo.047f5e5f.glb",
    "kB": 453
  }
}
```

O código da página pede pelo nome comum, e a lista diz o nome de verdade:

```js no Vite
const lista = await (await fetch("/modelos/lista.json", { cache: "no-cache" })).json();
const robo = await leitor.loadAsync("/modelos/" + lista["robo.glb"].arquivo);
```

## Quem guarda por quanto tempo

| Arquivo | `Cache-Control` |
| --- | --- |
| `robo.1a2b3c4d.glb`, com código no nome | `public, max-age=31536000, immutable` |
| `lista.json` | `no-cache`: guarda, e pergunta antes de usar |
| `index.html` | `no-cache` |

O `31536000` é um ano em segundos. O `immutable` promete que aquele endereço nunca muda, e o navegador nem pergunta. É uma promessa segura **só** porque o nome carrega o código.

Em muitos serviços, isso é um arquivo de configuração:

```text _headers
/modelos/*.glb
  Cache-Control: public, max-age=31536000, immutable
  Content-Type: model/gltf-binary

/modelos/lista.json
  Cache-Control: no-cache
```

Esse formato é aceito por serviços como Netlify e Cloudflare Pages. Cada um tem a sua lista de detalhes; confira na documentação.

## Comprimir duas vezes não ajuda

Servidores passam texto por gzip ou Brotli. Com modelos, depende do que há dentro:

```js medir.mjs
import fs from "node:fs";
import zlib from "node:zlib";

const kB = (n) => String(Math.round(n / 1024)).padStart(4) + " kB";
for (const nome of ["robo.glb", "robo-meshopt.glb"]) {
  const bytes = fs.readFileSync("public/" + nome);
  console.log(nome.padEnd(17), kB(bytes.length), "| com gzip:", kB(zlib.gzipSync(bytes).length), "| com brotli:", kB(zlib.brotliCompressSync(bytes).length));
}
```

```bash
node medir.mjs
```

```text saída
robo.glb           453 kB | com gzip:  133 kB | com brotli:   98 kB
robo-meshopt.glb   171 kB | com gzip:   79 kB | com brotli:   71 kB
```

O arquivo cru encolhe bastante, e pouca gente liga a compressão para `.glb`, porque os servidores só a usam em texto. O arquivo tratado com meshopt já sai menor, e ainda ganha um pouco. Imagens dentro do modelo, em JPEG, WebP ou KTX2, não encolhem mais.

## O que pôr na CDN

```ramos
Onde este arquivo mora?
Modelo do produto, igual para todos -> CDN, com código no nome
Decodificadores Draco e KTX2 -> junto do site, na mesma versão do three
Modelo enviado por um cliente -> armazenamento privado, com link que vence
Arquivo de trabalho do Blender -> fora do site
```

Baixar o decodificador da CDN de **outra** empresa parece prático, e deixa o seu site na mão dela. A pasta vem dentro do pacote `three`; copie de lá a cada atualização.

Se os modelos ficam em outro domínio, como `arquivos.exemplo.com.br`, o servidor precisa **autorizar** o seu site. É o assunto de [Cabeçalhos, CORS e CSP](/conceitos/cors-e-csp-no-3d).

## Conferir

Abra a aba **Rede** das ferramentas do navegador, e recarregue a página. Na segunda visita, os `.glb` devem aparecer como vindos do **disco** ou da **memória**, com zero de transferência. Se aparecer `304`, o navegador perguntou de novo: falta o `immutable`.

> [!nao] O modelo novo não aparece para ninguém
>
> O nome continuou igual, e as cópias valem até vencer. Limpar a CDN resolve metade: a cópia no aparelho das pessoas continua. Mude o nome, sempre.

> [!atencao] Guarde os antigos por um tempo
>
> Quem está com a página aberta desde ontem ainda vai pedir o arquivo de ontem. Apague as versões velhas depois de algumas semanas, e não no mesmo dia.
