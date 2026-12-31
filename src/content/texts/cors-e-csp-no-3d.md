> [!definicao]
>
> O navegador tem duas travas que aparecem cedo em projetos 3D. O **CORS** pergunta ao **outro** servidor: "este site pode ler o seu arquivo?". A **CSP** pergunta à **sua** página: "você aceita carregar coisas de onde?". As duas são cabeçalhos HTTP, e as duas falham do mesmo jeito: o modelo não aparece, e a explicação está no console.

> [!analogia] A saída da escola
>
> Na portaria há duas regras. A escola só entrega a criança a quem está na **lista** que os pais assinaram: é a CSP, escrita por você. E a pessoa da lista precisa **aceitar** buscar: é o CORS, que depende dela. Faltando uma das duas, a criança espera no banco.

```animacao
saida-da-escola-threejs
```

## O teste

Dois servidores pequenos, em portas diferentes, fazem o papel de dois domínios. O segundo guarda as texturas, e tem uma pasta com permissão e outra sem:

```js servidores.mjs
import http from "node:http";
import fs from "node:fs";

export const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "img-src 'self' blob: http://127.0.0.1:5202",
  "connect-src 'self' http://127.0.0.1:5202",
].join("; ");

export const site = http.createServer((pedido, resposta) => {
  const { pathname } = new URL(pedido.url, "http://site");
  if (pathname === "/three.js") return resposta.setHeader("Content-Type", "text/javascript"), fs.createReadStream("node_modules/three/build/three.module.js").pipe(resposta);
  if (pathname === "/three.core.js") return resposta.setHeader("Content-Type", "text/javascript"), fs.createReadStream("node_modules/three/build/three.core.js").pipe(resposta);
  if (pathname === "/cena.js") return resposta.setHeader("Content-Type", "text/javascript"), fs.createReadStream("cena.js").pipe(resposta);
  if (pathname !== "/") return resposta.writeHead(204).end();
  resposta.setHeader("Content-Type", "text/html; charset=utf-8");
  resposta.setHeader("Content-Security-Policy", csp);
  resposta.end('<script type="module" src="/cena.js"></script>');
});

export const arquivos = http.createServer((pedido, resposta) => {
  if (pedido.url.startsWith("/liberado")) resposta.setHeader("Access-Control-Allow-Origin", "http://127.0.0.1:5201");
  resposta.setHeader("Content-Type", "image/png");
  fs.createReadStream("folha.png").pipe(resposta);
});
```

A página tenta três coisas: as duas texturas, e um pedaço de WebAssembly:

```js cena.js
import * as THREE from "./three.js";

const leitor = new THREE.TextureLoader();
for (const pasta of ["sem-permissao", "liberado"]) {
  try {
    const textura = await leitor.loadAsync(`http://127.0.0.1:5202/${pasta}/folha.png`);
    console.log(pasta, "-> chegou, com", textura.image.width, "pixels");
  } catch {
    console.log(pasta, "-> não carregou");
  }
}
try {
  await WebAssembly.compile(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]));
  console.log("WebAssembly -> pode");
} catch (erro) {
  console.log("WebAssembly ->", erro.message.match(/violates.*?policy/i)[0]);
}
console.log("fim");
```

No console:

```text console
ERRO Access to image at 'http://127.0.0.1:5202/sem-permissao/folha.png' from origin 'http://127.0.0.1:5201' has been blocked by CORS policy
sem-permissao -> não carregou
liberado -> chegou, com 256 pixels
WebAssembly -> violates the following Content Security policy
```

A primeira textura foi recusada pelo **CORS**, a segunda passou, e o WebAssembly parou na **CSP**. São três resultados, e três consertos em lugares diferentes.

## CORS: quem guarda, autoriza

A linha vai na resposta do servidor dos arquivos:

```text cabecalho
Access-Control-Allow-Origin: https://www.exemplo.com.br
```

| Dúvida comum | Resposta |
| --- | --- |
| A imagem aparece no `<img>`, e não na textura | O `<img>` só mostra; o WebGL poderia **ler** os pixels, e por isso exige permissão |
| Posso usar `*`? | Em arquivo público, sim |
| Dá para resolver do meu lado? | Não. Peça ao dono, ou copie o arquivo para o seu servidor, se a licença deixar |
| Uso cookies ou login no pedido | Aí o `*` não vale; precisa do endereço exato |

O caso geral está em [Mesma origem e CORS](/conceitos/same-origin-policy-e-cors).

## CSP: a sua lista

A política abaixo cobre uma cena com glTF, Draco e KTX2, com os arquivos em outro domínio:

```text csp
default-src 'self';
script-src 'self' 'wasm-unsafe-eval';
worker-src 'self' blob:;
img-src 'self' blob: data: https://arquivos.exemplo.com.br;
connect-src 'self' blob: data: https://arquivos.exemplo.com.br;
style-src 'self' 'unsafe-inline'
```

| Linha | Por que o 3D precisa |
| --- | --- |
| `'wasm-unsafe-eval'` | Draco, KTX2, Meshopt e Rapier usam WebAssembly |
| `worker-src blob:` | O `DRACOLoader` e o `KTX2Loader` criam workers de um texto |
| `img-src blob:` | Texturas dentro de um `.glb` viram endereços `blob:` |
| `connect-src` | O modelo é baixado com `fetch` |
| `style-src 'unsafe-inline'` | O `lil-gui` e alguns ajudantes escrevem estilo na página |

O nome `'wasm-unsafe-eval'` assusta, e libera **só** o WebAssembly. O `'unsafe-eval'`, sem o `wasm`, libera executar qualquer texto como código. Não use esse para resolver um problema de Draco.

O mapa de imports escrito no HTML conta como script embutido, e também é barrado. Dê a ele um `nonce`, ou use um empacotador, que dispensa o mapa.

## Ligar sem quebrar o site

**Uma CSP nova, com calma**

```fluxo
Comece com Content-Security-Policy-Report-Only
Navegue pelo site inteiro, em cada cena
Leia no console o que seria barrado
Acrescente só o que reconhece
Troque para o cabeçalho que vale
```

## Dois cabeçalhos especiais

Para usar `SharedArrayBuffer`, que alguns motores de física com várias threads pedem, a página precisa ficar **isolada**:

```text isolamento
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Com eles, todo arquivo de fora precisa autorizar o uso, e janelas de pagamento ou de login de terceiros podem parar. Ligue só se precisar.

Para AR e VR dentro de um `iframe`, quem embute precisa liberar: `allow="xr-spatial-tracking"`.

> [!nao] A textura fica preta, sem erro vermelho
>
> Alguém carregou a imagem por conta própria, com `new Image()`, e entregou ao Three.js. Sem `crossOrigin = "anonymous"` **antes** do `src`, a imagem vem sem permissão. O `TextureLoader` já cuida disso.

> [!atencao] Não copie a política de outro site
>
> Uma lista com `https:` ou `*` no `script-src` não protege nada. Escreva a sua a partir do que a página realmente usa, e releia a cada biblioteca nova.
