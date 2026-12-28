> [!definicao]
>
> Uma **vitrine 3D** é uma página de produto em que a peça pode ser girada e vista de perto. Aqui a peça é uma luminária de mesa, desenhada com **Three.js**, a biblioteca que facilita falar com a placa de vídeo pelo navegador.

> [!analogia] O vendedor de tapetes
>
> Dona Alzira entra numa loja de tapetes. O vendedor não manda esperar até o rolo de quatro metros ser aberto. Ele mostra uma **foto** na hora e conversa. Enquanto isso, o ajudante desenrola o tapete no chão. Se o rolo estiver preso, a venda continua com a foto.

```animacao
tapete-na-loja-threejs
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Tela vazia | O modelo tem 2 MB e a pessoa olha para um buraco | Foto primeiro, peça simples depois, completa por último |
| Aparelho que não mostra 3D | Sem o recurso, a página quebra | As fotos têm todas as opções |
| Desenhos demais | Quatrocentas luminárias viram centenas de pedidos à placa | Uma ordem só para todas as peças iguais |
| Memória que vaza | A placa de vídeo guarda tudo o que recebeu | Descarte escrito, contado por teste |
| Bateria | A cena é redesenhada 60 vezes por segundo, parada | Só desenha quando algo muda |

## As palavras que você vai precisar

- **Forma** (`geometry`): os pontinhos e os triângulos que dão o contorno.
- **Material**: como a superfície reage à luz. Fosca, brilhante, azul.
- **Malha** (`mesh`): uma forma vestida com um material. A luminária tem quatro: base, haste, cúpula e lâmpada.
- **Cena**: a caixa onde ficam as malhas e as luzes.
- **WebGL**: a porta do navegador para a placa de vídeo. O Three.js bate nela por nós.

Cena, câmera e renderizador têm [um artigo próprio](/conceitos/cena-camera-e-renderizador).

## As pastas

```arvore
vitrine/
├── package.json
├── tsconfig.json
├── publico/
│   ├── index.html
│   ├── loja.html
│   ├── estilo.css
│   ├── fotos/  # geradas pela própria cena
│   └── modelos/  # gerados por código
├── src/
│   ├── nucleo/  # escolhas, câmera e nitidez, sem 3D
│   ├── cena/  # tudo o que usa o Three.js
│   └── pagina/  # botões, gestos e avisos
├── ferramentas/  # modelar, construir, fotografar, servir
├── testes/
└── medir/
```

## Preparar

```json package.json
{
  "name": "vitrine",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "modelar": "node ferramentas/modelar.ts",
    "construir": "node ferramentas/construir.ts",
    "fotografar": "node ferramentas/fotografar.ts",
    "tudo": "npm run modelar && npm run construir && npm run fotografar && npm run construir",
    "iniciar": "node ferramentas/servir.ts",
    "tipos": "tsc --noEmit",
    "test": "node --test testes/*.test.ts",
    "medir": "node medir/medir.ts"
  },
  "dependencies": {
    "three": "^0.188.0"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "@types/three": "^0.188.0",
    "esbuild": "^0.28.2",
    "playwright": "^1.66.1",
    "typescript": "^7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2024",
    "lib": ["es2024", "dom", "dom.iterable"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["src", "ferramentas", "testes", "medir"]
}
```

```bash
npm install
npx playwright install chromium
npm run tudo
npm run iniciar
```

O `npm run tudo` modela a luminária, monta o site e tira as fotos. O `npm run iniciar` mostra o endereço para abrir.

```ts ferramentas/construir.ts
import { cpSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'

rmSync('dist', { recursive: true, force: true })
cpSync('publico', 'dist', { recursive: true })
await build({
  entryPoints: { entrada: 'src/pagina/entrada.ts', vitrine3d: 'src/pagina/vitrine3d.ts', loja: 'src/pagina/loja.ts' },
  outdir: 'dist',
  bundle: true,
  splitting: true, // o import() vira um arquivo à parte, baixado só por quem precisa
  format: 'esm',
  minify: true,
})
for (const nome of readdirSync('dist').filter((n) => n.endsWith('.js'))) {
  console.log(nome, gzipSync(readFileSync(`dist/${nome}`)).length, 'bytes com gzip')
}
```

A opção `splitting` é a que separa o 3D do resto da página.

```ts ferramentas/servir.ts
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const tipos: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.glb': 'model/gltf-binary' }

/** Um servidor de arquivos para desenvolver e testar. */
export async function servir(porta = 0) {
  const servidor = createServer(async (pedido, resposta) => {
    const caminho = normalize(new URL(pedido.url ?? '/', 'http://interno').pathname)
    const arquivo = join('dist', caminho === '/' ? 'index.html' : caminho)
    try {
      const dados = await readFile(arquivo)
      resposta.writeHead(200, { 'content-type': tipos[extname(arquivo)] ?? 'application/octet-stream' }).end(dados)
    } catch {
      resposta.writeHead(404).end()
    }
  })
  await new Promise<void>((pronto) => servidor.listen(porta, '127.0.0.1', pronto))
  const { port } = servidor.address() as { port: number }
  return { endereco: `http://127.0.0.1:${port}/`, fechar: () => servidor.close() }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await servir(Number(process.env.PORT ?? 4000))).endereco)
```

## Aonde queremos chegar

| Pergunta | Primeira ideia | Este projeto |
| --- | --- | --- |
| Ver a peça em 3D, numa rede de 1,6 megabit por segundo | 14,7 s | 4,7 s, com a foto em 0,4 s |
| Ordens de desenho para 400 luminárias | 803 | 12 |
| Formas esquecidas na placa depois de 50 trocas | 202 | 6 |
| Quadros desenhados em 3 s com tudo parado | 180 | 0 |

> [!atencao] Leia os números com cuidado
>
> O computador das medidas tem 16 processadores lógicos e **nenhuma placa de vídeo disponível** para o navegador. O processador fez o desenho no lugar dela, o que se chama renderização por software. As contagens não mudam de uma máquina para outra. Os milissegundos mudam muito.
