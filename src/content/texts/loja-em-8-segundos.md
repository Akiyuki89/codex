> [!definicao]
>
> **Engenharia de performance** é o trabalho de descobrir para onde vai o tempo, mudar uma coisa e **medir de novo**. O tempo que o visitante sente é a soma de várias camadas, e quase nunca o culpado é aquele em que todo mundo aposta.

> [!analogia] De porta a porta
>
> Rosa leva uma hora para chegar ao trabalho. A prefeitura anuncia ônibus mais rápidos, e ela continua levando 57 minutos. Ninguém perguntou para onde ia a hora: são 25 minutos **esperando no ponto**, 20 a pé e só 15 dentro do ônibus. O ônibus rápido mexeu na menor fatia.

```animacao
de-porta-a-porta-loja
```

## O sintoma

É um armarinho, dos que vendem botão, zíper e linha. A página de botões tem uma foto de capa, 48 produtos e uma busca. Montamos esta loja **para ser lenta do jeito que lojas reais ficam lentas**: cada defeito parece razoável quando se olha só para ele. A lentidão não é inventada: tudo foi executado e medido.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Otimizar por palpite | Uma semana gasta na menor fatia | Medir cada camada antes de mudar |
| Banco sem índice | Ler 600 mil avaliações 48 vezes por página | Dois índices e uma consulta |
| Esperar em fila | Um parceiro lento segura a página inteira | Pedidos juntos, com prazo, e resposta guardada |
| Mandar tudo | O visitante baixa 3 MB para ver um botão | Comprimir, dividir e adiar |
| Consertar e perder de novo | Em três meses a loja volta a ser lenta | Um orçamento que reprova a mudança |

## As pastas

```arvore
armarinho/
├── src/
│   ├── dominio/
│   ├── aplicacao/  # montar a vitrine, e as portas
│   ├── infra/  # a versão lenta e a rápida de cada peça
│   ├── http/
│   └── main.ts  # escolhe as peças
├── navegador/
│   ├── lento.js
│   └── rapido.js
├── laboratorio/  # cria o banco, as fotos e os parceiros
├── medir/
└── testes/
```

```json package.json
{
  "name": "armarinho",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "criar": "node laboratorio/criar-loja.ts && node laboratorio/preparar-fotos.ts",
    "medir": "node medir/camadas.ts",
    "test": "node --test --test-concurrency=1 testes/*.test.ts"
  },
  "devDependencies": { "playwright": "1.66.1", "sharp": "0.35.6" }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "lib": ["esnext", "dom"],
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "noUncheckedIndexedAccess": true,
    "types": ["node"]
  },
  "include": ["src", "medir", "laboratorio", "testes"]
}
```

A arquitetura serve ao método. O caso de uso não sabe se a estante é lenta ou rápida:

```ts src/dominio/vitrine.ts
export type Produto = { codigo: number; nome: string; preco: number; nota: number; avaliacoes: number };
export type ItemDeBusca = { codigo: number; nome: string; preco: number; descricao: string };
export type Recado = { entrega: string; promocao: string };
export type Vitrine = { categoria: string; produtos: Produto[]; recado: Recado };

export const SEM_RECADO: Recado = { entrega: "Prazo calculado no carrinho", promocao: "" };
export const moeda = (centavos: number) => `R$ ${(centavos / 100).toFixed(2).replace(".", ",")}`;
```

```ts src/aplicacao/vitrine.ts
import type { ItemDeBusca, Produto, Recado, Vitrine } from "../dominio/vitrine.ts";

export interface Estante {
  maisVendidos(categoria: string, quantos: number): Produto[];
  todos(categoria: string): ItemDeBusca[];
}
export interface Recados { buscar(): Promise<Recado> }
export interface Cronometro { medir<T>(nome: string, trabalho: () => T | Promise<T>): Promise<T> }

export const montarVitrine = ({ estante, recados }: { estante: Estante; recados: Recados }) =>
  async (categoria: string, relogio: Cronometro): Promise<Vitrine> => {
    const recado = await relogio.medir("parceiros", () => recados.buscar());
    const produtos = await relogio.medir("banco", () => estante.maisVendidos(categoria, 48));
    return { categoria, produtos, recado };
  };
```

O `main.ts` lê quais **ajustes** devem estar ligados e escolhe as peças. Assim, a loja lenta e a rápida são o mesmo programa, e dá para ligar um conserto por vez:

```ts src/main.ts
import { DatabaseSync } from "node:sqlite";
import { montarVitrine } from "./aplicacao/vitrine.ts";
import { arquivos } from "./http/arquivos.ts";
import { type Ajustes, servidor } from "./http/servidor.ts";
import { estanteComIndices } from "./infra/estante-com-indices.ts";
import { estanteIngenua } from "./infra/estante-ingenua.ts";
import { guardar } from "./infra/guardar.ts";
import { recadosEmFila, recadosJuntos } from "./infra/recados.ts";

const { AJUSTES = "", PORTA = "28900", PARCEIROS = "http://127.0.0.1:28901", BANCO = "dados/loja.db" } = process.env;
const tem = (nome: string) => AJUSTES === "todos" || AJUSTES.split(",").includes(nome);
const ajustes: Ajustes = { banco: tem("banco"), servidor: tem("servidor"), rede: tem("rede"), navegador: tem("navegador"), imagens: tem("imagens") };

const banco = new DatabaseSync(BANCO);
const estante = ajustes.banco ? estanteComIndices(banco) : estanteIngenua(banco);
const montar = montarVitrine({ estante, recados: ajustes.servidor ? recadosJuntos(PARCEIROS) : recadosEmFila(PARCEIROS) });
const semRelogio = { medir: async <T>(_: string, trabalho: () => T | Promise<T>) => trabalho() };
const vitrineGuardada = guardar((categoria) => montar(categoria, semRelogio), 30_000);
const todosGuardados = guardar(async (categoria) => estante.todos(categoria), 300_000);

const http = servidor({
  ajustes,
  vitrine: ajustes.servidor ? (categoria, relogio) => relogio.medir("guardado", () => vitrineGuardada(categoria)) : montar,
  todos: ajustes.servidor ? todosGuardados : async (categoria) => estante.todos(categoria),
  estaticos: arquivos(ajustes.rede),
}).listen(Number(PORTA), "127.0.0.1", () => console.log(`pronto em ${PORTA}, ajustes: ${AJUSTES || "nenhum"}`));
process.on("SIGTERM", () => { http.closeAllConnections(); http.close(() => process.exit(0)); });
```

## O laboratório

```ts laboratorio/criar-loja.ts
// Cria o banco, as fotos e a biblioteca pesada. Tudo inventado, tudo repetível.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import sharp from "sharp";

let semente = 7;
const sorte = (n: number) => Math.floor(((semente = (semente * 48271) % 2147483647) / 2147483647) * n);
rmSync("dados", { recursive: true, force: true });
mkdirSync("dados/fotos", { recursive: true });

const banco = new DatabaseSync("dados/loja.db");
banco.exec(`
  create table produtos (codigo integer primary key, categoria text, nome text, preco integer, descricao text, vendas integer);
  create table avaliacoes (id integer primary key, produto integer, nota integer, comentario text);
  begin;`);
const [cores, tipos, feitos] = [["azul", "verde", "creme", "coral", "grafite", "vinho"], ["Botão", "Zíper", "Linha", "Fita", "Renda"], ["madrepérola", "madeira", "algodão", "latão", "coco"]];
const produto = banco.prepare("insert into produtos values (?, ?, ?, ?, ?, ?)");
for (let c = 1; c <= 10_000; c++) {
  const nome = `${tipos[c % 5]} ${cores[sorte(6)]} de ${feitos[sorte(5)]} nº ${c}`;
  produto.run(c, ["botoes", "ziperes", "linhas", "fitas", "rendas"][c % 5]!, nome, 90 + sorte(9000), `${nome}. ${"Lavar à mão, secar à sombra. ".repeat(3 + sorte(4))}`, sorte(100_000));
}
const avaliacao = banco.prepare("insert into avaliacoes (produto, nota, comentario) values (?, ?, ?)");
for (let i = 0; i < 600_000; i++) avaliacao.run(1 + sorte(10_000), 1 + sorte(5), "Chegou no prazo e a cor é a da foto. ".repeat(1 + sorte(2)));
banco.exec("commit");
banco.close();

// Fotos com textura, porque uma cor lisa comprimiria bem demais.
async function foto(nome: string, largura: number, altura: number, qualidade: number) {
  const pontos = Buffer.alloc(largura * altura * 3);
  const fase = sorte(100), tom = [sorte(120), sorte(120), sorte(120)];
  for (let i = 0, y = 0; y < altura; y++) for (let x = 0; x < largura; x++)
    for (let c = 0; c < 3; c++) pontos[i++] = 60 + tom[c]! + 40 * Math.sin((x + fase) / (9 + c)) * Math.cos(y / 11) + sorte(24);
  await sharp(pontos, { raw: { width: largura, height: altura, channels: 3 } }).jpeg({ quality: qualidade }).toFile(`dados/fotos/${nome}.jpg`);
}
await foto("capa", 2000, 1000, 82);
for (let i = 0; i < 12; i++) await foto(`p${i}`, 480, 480, 80);

// Faz o papel de uma biblioteca enorme, da qual a loja usa uma função.
const tabela = Array.from({ length: 10_500 }, () => `"${Array.from({ length: 6 }, () => sorte(2 ** 31).toString(36)).join("")}"`);
writeFileSync("dados/biblioteca.js", `window.Tudo=(function(){var t=[${tabela}];return{moeda:function(c){return"R$ "+(c/100).toFixed(2).replace(".",",")},t:t}})();`);
```

São 10 mil produtos, 600 mil avaliações e fotos desenhadas por programa, com textura para não comprimirem demais. A `biblioteca.js` faz o papel daquele pacote enorme que alguém instalou por causa de uma função.

```ts laboratorio/preparar-fotos.ts
import { globSync } from "node:fs";
import sharp from "sharp";

for (const largura of [800, 1600]) await sharp("dados/fotos/capa.jpg").resize(largura).avif({ quality: 50 }).toFile(`dados/fotos/capa-${largura}.avif`);
for (const arquivo of globSync("dados/fotos/p*.jpg")) await sharp(arquivo).resize(240).avif({ quality: 50 }).toFile(arquivo.replace(".jpg", "-240.avif"));
```

```ts laboratorio/parceiros.ts
import { createServer } from "node:http";

// Dois serviços de fora que demoram. Ninguém nesta loja pode apressá-los.
export const ligarParceiros = (porta: number, demoraMs = 300) => createServer((pedido, resposta) => {
  const texto = pedido.url === "/entrega" ? "Entrega em 3 dias úteis" : "Leve 3 botões, pague 2";
  setTimeout(() => resposta.end(texto), demoraMs);
}).listen(porta, "127.0.0.1");
if (import.meta.main) ligarParceiros(28901);
```

Os dois parceiros levam 300 milésimos cada. É o tipo de coisa que você não controla, como o cálculo do prazo de entrega em outra empresa.

```bash
npm install
npx playwright install chromium
npm run criar
npm run medir
npm test
```

> [!nao] “É só colocar um servidor maior”
>
> A resposta comum para um site lento. Neste projeto, o servidor maior mexeria em 1,1 dos 8,59 segundos, e o resto continuaria igual, porque está na rede e no celular de quem visita. A conta maior chegaria todo mês.

> [!atencao] É um laboratório, com um defeito escolhido por camada
>
> Uma loja de verdade tem dezenas de defeitos pequenos e misturados, e raramente cai para meio segundo. O que se leva daqui é a **ordem das perguntas** e o hábito de medir depois de cada mudança, inclusive quando o resultado decepciona.
