> [!definicao]
>
> A **camada anticorrupção** é um tradutor na fronteira entre dois sistemas. De um lado ficam os códigos do antigo, do outro as palavras do novo, e **nenhum atravessa sem tradução**. O nome vem do *Domain-Driven Design*: o que ela impede de se corromper é o modelo novo.

> [!analogia] A letra do médico aposentado
>
> O posto herdou vinte anos de fichas escritas à mão pelo doutor Anselmo. “PA 9” não é pressão nove: é “paciente ausente”. Só a dona Teresa, que trabalhou com ele, sabe ler. Em vez de ensinar a letra a todos os médicos novos, o posto pede que **ela passe cada ficha a limpo** quando alguém precisar.

```animacao
letra-do-medico-sebo
```

## O arquivo que sabe ler

```ts src/infra/tradutor.ts
// O único arquivo que entende os códigos da loja antiga. Quando ela morrer, ele morre junto.
import type { Pedido } from "../aplicacao/portas.ts";
import type { Livro } from "../dominio/cotacao.ts";
import { deReais, emReais } from "../dominio/dinheiro.ts";

export type Prod = { cod: number; descr: string; vl: number; peso: number; sit: string };
export type Movto = { id: number; dt: string; cli: string; cod_prod: number; vl: number; frete: number; uf: string; st: number };

export const livroDoAntigo = (p: Prod): Livro => ({
  codigo: p.cod,
  titulo: p.descr,
  preco: deReais(p.vl),
  gramas: p.peso === 0 ? null : p.peso, // zero queria dizer "ninguém pesou"
  disponivel: p.sit === "D",
});

const SITUACAO: Record<number, string> = { 1: "aberto", 2: "pago", 9: "cancelado" };
export function pedidoDoAntigo(m: Movto) {
  const situacao = SITUACAO[m.st], data = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(m.dt);
  if (!situacao || !data) throw new Error(`Pedido ${m.id} não faz sentido: st=${m.st} dt=${m.dt}`);
  return [m.id, m.cli, m.cod_prod, m.uf, deReais(m.vl), deReais(m.frete), situacao, `${data[3]}-${data[2]}-${data[1]}`] as const;
}

const dois = (n: number) => String(n).padStart(2, "0");
export const pedidoParaOAntigo = (p: Pedido) => [
  `${dois(p.quando.getDate())}/${dois(p.quando.getMonth() + 1)}/${p.quando.getFullYear()}`,
  p.cliente, p.codigo, emReais(p.cotacao.valor), emReais(p.cotacao.frete), p.uf, 1,
] as const;
```

Compare os dois lados. `sit: "D"` vira `disponivel: true`. `st: 9` vira `"cancelado"`. `03/02/2015` vira `2015-02-03`, que se ordena sozinha. E `peso: 0` vira `null`, que quer dizer **não sabemos**. Zero grama e “não sabemos” são coisas diferentes, e o banco velho usava o mesmo número para as duas.

Quando algo não faz sentido, o tradutor **reclama** em vez de chutar. Uma situação 7, que não existe na tabela, vira um erro com o número do pedido.

```ts src/infra/estante-do-antigo.ts
import type { DatabaseSync } from "node:sqlite";
import type { Estante } from "../aplicacao/portas.ts";
import { livroDoAntigo, type Prod } from "./tradutor.ts";

export function estanteDoAntigo(banco: DatabaseSync): Estante {
  const um = banco.prepare("select * from prod where cod = ?");
  const varios = banco.prepare("select * from prod where sit = 'D' and descr like ? limit 20");
  return {
    livro: (codigo) => { const p = um.get(codigo) as Prod | undefined; return p ? livroDoAntigo(p) : null; },
    procurar: (texto) => (varios.all(`%${texto}%`) as Prod[]).map(livroDoAntigo),
  };
}
```

Este é o adaptador da porta `Estante`. Ele lê o banco velho e entrega livros já traduzidos.

## A primeira versão estava errada

Lendo a loja antiga com pressa, a primeira versão do domínio tratou o livro sem peso como tendo zero grama. Era assim:

```ts
const gramas = livro.gramas ?? 0;
```

Os testes passavam, porque quem escreveu o código também escreveu os testes, com o **mesmo engano**. A sombra, não. Repetimos aquela versão no laboratório, com 2.000 cotações, e a portaria contou:

```text
{ igual: 1920, centavo: 29, diferente: 51 }
```

Cinquenta e uma linhas são cansativas de ler. Um programa pequeno junta as parecidas:

```ts portaria/relatorio.ts
// uso: node portaria/relatorio.ts diferencas.jsonl loja.db
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const [arquivo = "diferencas.jsonl", loja = "loja.db"] = process.argv.slice(2);
const banco = new DatabaseSync(loja, { readOnly: true });
const linhas = readFileSync(arquivo, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { url: string; antiga: string; nova: string });

// Junta as diferenças do mesmo tamanho e mostra um exemplo de cada, com a linha do livro.
const grupos = Map.groupBy(linhas, ({ antiga, nova }) => `frete ${(JSON.parse(nova).frete - JSON.parse(antiga).frete).toFixed(2)}`);
for (const [diferenca, casos] of grupos) {
  const codigos = new Set(casos.map((c) => new URL(c.url, "http://x").searchParams.get("codigo")));
  const { url, antiga, nova } = casos[0]!;
  console.log(`${diferenca}: ${casos.length} vezes, ${codigos.size} livros\n  ${url}\n  antiga ${antiga}\n  nova   ${nova}`);
  console.log("  no banco", { ...banco.prepare("select * from prod where cod = ?").get([...codigos][0]!) });
}
```

```text
frete -3.50: 51 vezes, 51 livros
  /frete?codigo=261&uf=AM&cliente=cliente52
  antiga {"valor":234.69,"frete":35.5}
  nova   {"valor":234.69,"frete":32}
  no banco {
  cod: 261,
  descr: 'Botânica do sertão, vol. 261',
  vl: 234.69,
  peso: 0,
  sit: 'V'
}
```

Todas as diferenças têm **o mesmo tamanho**, e o livro do exemplo tem peso zero. Voltando à loja antiga, lá está, em uma linha pela qual todo mundo passou os olhos: `p.peso || 600`. Alguém, há onze anos, decidiu que livro não pesado paga frete de 600 gramas.

Agora a regra tem nome, `PESO_DE_QUEM_NAO_FOI_PESADO`, e um teste. Repetida a mudança com a versão corrigida, as diferenças foram a zero.

## O centavo que aceitamos

Ainda sobra a coluna `centavo`. O desconto de 10% às vezes cai exatamente no meio de dois centavos, e a conta com vírgula flutuante arredonda **ora para cima, ora para baixo**. A nova usa inteiros e sempre arredonda para cima. Copiar o defeito exigiria copiar a imprecisão. Perguntamos ao dono da loja (inventado, como ela), e um centavo foi aceito por escrito.

> [!nao] Diferença aceita precisa de limite.
>
> É tentador aceitar “pequenas diferenças” e parar de olhar. Aqui o limite é de exatamente um centavo, e o teste reprova se mais de 2% das cotações caírem nele. Se um dia forem 30%, a causa será outra, e alguém precisa ver.

> [!atencao] Só vê o que passa por ela
>
> A sombra só encontra o que **passa por ela**. Um estado para o qual ninguém pediu frete naquela semana não foi comparado. Por isso, no artigo dos testes, provocamos 2.400 cotações, com cinco estados e livros de todo tipo. E ela mostra que os dois lados discordam, não qual está certo: às vezes o defeito é do antigo, e alguém do negócio decide.
