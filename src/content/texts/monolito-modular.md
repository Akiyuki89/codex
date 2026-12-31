> [!definicao]
>
> **Monolito modular** é um programa publicado de uma vez, organizado em **módulos** que só conversam pelas portas combinadas. Tem a ordem dos serviços separados, sem a rede no meio.

> [!analogia] O apartamento com paredes
>
> Uma família em um **galpão sem paredes** se desentende: a TV de um é o barulho do outro. A solução imediata não é comprar quatro casas. É levantar paredes e pôr portas. Continua uma conta de luz só, e cada um dorme em paz. Se um dia alguém se mudar, basta levar o quarto.

```animacao
galpao-com-paredes-arq
```

## As três regras

| Regra | No código |
| --- | --- |
| Uma porta por módulo | Só se importa `frete/index.mjs` |
| Dados têm dono | Só o frete lê as tabelas `frete_*` |
| Sem volta em círculo | Se pedido usa frete, frete não usa pedido |

```arvore
src/
├── frete/             # módulo
│   ├── index.mjs      # a porta: o que os outros podem usar
│   └── tabela.mjs     # de dentro: ninguém de fora importa
└── pedido/            # módulo
    ├── index.mjs      # a porta dele
    └── fechar.mjs     # usa a porta do frete
```

## Uma regra que se defende sozinha

Combinado de boca dura duas semanas. Este fiscal lê os arquivos e acusa quem pulou a parede:

```js monta.mjs
import fs from "node:fs";
const arquivos = {
  "src/frete/index.mjs": `import { precoPorKm } from "./tabela.mjs";\nexport const calcula = (km) => 5 + km * precoPorKm;`,
  "src/frete/tabela.mjs": `export const precoPorKm = 1.5;`,
  "src/pedido/index.mjs": `import { calcula } from "../frete/index.mjs";\nexport const total = (v, km) => v + calcula(km);`,
  "src/pedido/relatorio.mjs": `import { precoPorKm } from "../frete/tabela.mjs";\nexport const custo = (km) => km * precoPorKm;`,
};
for (const [f, t] of Object.entries(arquivos)) { fs.mkdirSync(f.replace(/\/[^/]+$/, ""), { recursive: true }); fs.writeFileSync(f, t); }
```

```js fiscal.mjs
import fs from "node:fs";
import path from "node:path";
const arquivos = fs.globSync("src/**/*.mjs"), modulo = (f) => f.split(path.sep)[1], usa = {};
let erros = 0;
for (const f of arquivos.sort()) for (const [, alvo] of fs.readFileSync(f, "utf8").matchAll(/from "(\..+?)"/g)) {
  const destino = path.join(path.dirname(f), alvo), [de, para] = [modulo(f), modulo(destino)];
  if (de === para) continue;                              // dentro de casa pode
  (usa[de] ??= new Set()).add(para);
  if (!destino.endsWith("index.mjs")) { erros++; console.log(`pulou a parede: ${f} usa ${destino}`); }
}
for (const a in usa) for (const b of usa[a]) if (a < b && usa[b]?.has(a)) { erros++; console.log(`círculo: ${a} e ${b}`); }
console.log(erros ? `${erros} problema(s)` : "paredes em ordem");
process.exit(erros ? 1 : 0);
```

```bash
node monta.mjs
node fiscal.mjs
```

```text saída
pulou a parede: src/pedido/relatorio.mjs usa src/frete/tabela.mjs
1 problema(s)
```

O relatório foi direto à gaveta do frete. No dia em que o preço por quilômetro virar uma tabela por bairro, ele quebra, e ninguém do frete saberia por quê. Com o fiscal no [CI](/conceitos/estrategias-de-deploy), esse código nem entra.

Existem ferramentas prontas para isso: ArchUnit (Java), dependency-cruiser (JavaScript), Deptrac (PHP).

## Da bagunça às paredes

**Em uma parte por vez**

```fluxo
Junte os arquivos do assunto em uma pasta
Escreva a porta, com as funções que os outros usam
Troque os atalhos pela porta, um por commit
Ligue o fiscal só para essa pasta
Separe as tabelas: só o dono escreve
```

## E parar por aqui?

```ramos
Preciso separar em serviços?
Uma equipe, até umas dez pessoas -> Não: o monolito modular é o destino
Um módulo precisa de muito mais máquina que os outros -> Separe só aquele
Equipes diferentes brigam pelo dia do deploy -> Comece a separar
Todo mundo está separando -> Isso não é motivo
```

> [!sim] Dê nome de negócio
>
> `frete`, `cardapio`, `cobranca`. Pastas chamadas `services`, `utils` e `helpers` separam por **tipo de arquivo**, e o assunto continua espalhado.

> [!nao] Um módulo `comum`
>
> Ele começa com uma função de data e termina com metade do sistema dentro, com todos dependendo dele. Mantenha minúsculo ou não tenha.

> [!atencao] É o melhor ensaio
>
> Se você não consegue levantar a parede com tudo no mesmo programa, com a rede no meio vai ser muito pior.
