> [!definicao]
>
> O **fluxo de um time** é o caminho que uma mudança percorre: nasce num ramo, passa pelas conferências, se junta ao trabalho dos outros e sai numa versão. Um bom fluxo também responde, dois anos depois, **quem mudou aquilo e por quê**.

> [!analogia] A colcha de retalhos
>
> Seis costureiras fazem uma colcha gigante. Cada uma trabalha no seu pedaço, na sua casa. No dia de juntar, um retalho torto **puxa a colcha inteira**. A oficina organizada confere cada retalho na chegada, costura um de cada vez e escreve no verso quem fez. Se um canto desfiar daqui a dois anos, basta virar o pano.

```animacao
colcha-de-retalhos-git
```

## A história

Uma rede de clínicas veterinárias tem um site, uma agenda de vacinas e um sistema de balcão. Os três usam as mesmas contas de data e de preço, então vivem num [monorepo](/conceitos/monorepo-no-git): um repositório só, com vários projetos.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Mudanças que brigam | Cada uma passa nos testes, e juntas quebram | Uma fila que testa a soma |
| Defeito antigo | Ninguém sabe quando a conta estragou | Um caçador que testa 7 versões, e não 2.600 |
| Clone pesado | Quem mexe na agenda baixa todas as fotos | Baixar só as pastas de que precisa |
| Regra furada | Alguém usa `--no-verify` com pressa | A mesma regra também no servidor |
| Versão misturada | A nota da agenda fala do site | Uma versão e uma nota por projeto |

## O caminho de uma mudança

**Do ramo à entrega**

```fluxo
Clonar só o que interessa e abrir um ramo
O commit passa pela conferência da mesa
O envio passa pelo portão do servidor
Uma pessoa revisa o pull request
A fila testa a soma com quem está na frente
A main anda para a frente
A agenda ganha a versão dela
```

## As pastas

```arvore
clinica/
├── mapa.txt  # quem depende de quem
├── apps/
│   ├── agenda/
│   ├── balcao/
│   └── site/
├── libs/
│   ├── datas/
│   └── precos/
├── ferramentas/  # regras e tarefas do time
├── .githooks/  # conferência na mesa
├── servidor/  # portão e fila
├── .github/  # os mesmos papéis, no GitHub
├── laboratorio/  # história de treino e medições
└── testes/
```

Os aplicativos são pequenos de propósito. O projeto é o que existe **em volta** deles. Comece pelas duas bibliotecas:

```js libs/datas/datas.mjs
// Soma meses sem pular para o mês seguinte: 31/01 + 1 mês = 28/02.
export function somarMeses(data, meses) {
  const [ano, mes, dia] = data.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(ano, mes + meses, 0)).getUTCDate();
  const d = new Date(Date.UTC(ano, mes - 1 + meses, Math.min(dia, ultimoDia)));
  return d.toISOString().slice(0, 10);
}
```

```js libs/datas/datas.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { somarMeses } from "./datas.mjs";

test("soma meses", () => assert.equal(somarMeses("2026-03-10", 2), "2026-05-10"));
```

```js libs/precos/precos.mjs
// Dinheiro em centavos inteiros. Vírgula só na hora de mostrar.
export const emReais = (centavos) => `R$ ${(centavos / 100).toFixed(2).replace(".", ",")}`;
export const comDesconto = (centavos, porcento) => Math.round((centavos * (100 - porcento)) / 100);
```

```js libs/precos/precos.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { comDesconto, emReais } from "./precos.mjs";

test("mostra em reais", () => assert.equal(emReais(8990), "R$ 89,90"));
test("desconto arredonda o centavo", () => assert.equal(comDesconto(999, 10), 899));
```

A agenda e o balcão usam as datas. O balcão e o site usam os preços:

```js apps/agenda/agenda.mjs
import { somarMeses } from "../../libs/datas/datas.mjs";

const REFORCO = { raiva: 12, v10: 1, giardia: 12 };

export const proximaDose = (vacina, ultima) => somarMeses(ultima, REFORCO[vacina]);
```

```js apps/agenda/agenda.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { proximaDose } from "./agenda.mjs";

test("reforço da raiva em um ano", () => assert.equal(proximaDose("raiva", "2026-02-10"), "2027-02-10"));
```

```js apps/balcao/balcao.mjs
import { somarMeses } from "../../libs/datas/datas.mjs";
import { emReais } from "../../libs/precos/precos.mjs";

export const recibo = (itens, hoje) => ({
  total: emReais(itens.reduce((soma, item) => soma + item.centavos, 0)),
  retorno: somarMeses(hoje, 1),
});
```

```js apps/balcao/balcao.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { recibo } from "./balcao.mjs";

test("recibo soma e marca o retorno", () =>
  assert.deepEqual(recibo([{ centavos: 12000 }, { centavos: 3550 }], "2026-04-05"), {
    total: "R$ 155,50",
    retorno: "2026-05-05",
  }));
```

```js apps/site/site.mjs
import { comDesconto, emReais } from "../../libs/precos/precos.mjs";

export const ofertaDeBanho = (centavos) => `Banho às terças: ${emReais(comDesconto(centavos, 20))}`;
```

```js apps/site/site.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { ofertaDeBanho } from "./site.mjs";

test("oferta de terça", () => assert.equal(ofertaDeBanho(8000), "Banho às terças: R$ 64,00"));
```

## O que você precisa

Git 2.49 ou mais novo, bash, Python 3 e Node.js 24. Usamos o Git 2.53, e não há pacote para instalar. **Não é preciso conta no GitHub**: um repositório numa pasta ao lado faz o papel do servidor, com portão e fila de verdade. Nos arquivos do próprio GitHub, dizemos o que não pudemos executar.

## Aonde queremos chegar

| Situação | Jeito comum | Este projeto |
| --- | --- | --- |
| Tamanho do que se baixa | 161 MB | 13 MB |
| Cinco mudanças na fila | 15,4 s | 3,1 s |
| Versões testadas para achar um defeito | até 2.637, uma a uma | 7 |

[No artigo de desempenho](/conceitos/clinica-no-git-desempenho) está o programa que mediu os clones.

> [!nao] Copiar um fluxo de uma empresa gigante
>
> Se vocês são três pessoas e fazem dois merges por dia, ramo curto, revisão e testes no pull request bastam. A fila e o clone parcial entram quando a espera começa a doer.

> [!atencao] Leia na ordem
>
> O ramo do primeiro artigo é o mesmo que chega à versão no último. No fim, [um só teste](/conceitos/clinica-no-git-testes-e-entrega) percorre esse caminho e provoca os cinco perigos.
