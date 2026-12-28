> [!definicao]
>
> A **regra da dependência** diz para onde os `import` podem apontar: **para dentro**, na direção das regras do negócio. A tela e os dados conhecem a aplicação e o domínio. O domínio não conhece ninguém. Assim, trocar um detalhe não obriga a mexer na regra.

> [!analogia] Os planetas em volta do sol
>
> A Terra gira em torno do sol. Se um dia a Terra sumisse, o **sol continuaria lá**, igual. O contrário não vale: sem o sol, a Terra sai voando. No aplicativo, o domínio é o sol. Tela, banco e servidor giram em volta. Dá para trocar um planeta sem que o sol perceba.

```animacao
planetas-rn
```

## Quem pode importar quem

| De ↓ para → | domínio | aplicação | dados | tela |
| --- | --- | --- | --- | --- |
| **domínio** | sim | não | não | não |
| **aplicação** | sim | sim | não | não |
| **dados** | sim | sim | sim | não |
| **tela** | sim | sim | não | sim |

Repare: a tela **não** importa os dados. No [artigo anterior](/conceitos/dominio-aplicacao-dados-e-tela-no-react-native), o botão importava `favoritasNoAparelho` direto, para caber em uma leitura. Quem liga os dois sem quebrar a regra é a [montagem](/conceitos/injecao-de-dependencia-sem-biblioteca-no-react-native).

## O nó: a aplicação precisa dos dados

Para listar barracas, a aplicação chama a rede. Mas ela não pode importar os dados. Como fazer?

```text Do jeito que quebra a regra
aplicacao/barracas-abertas.ts   →  importa  →  dados/api.ts
```

A saída é a aplicação dizer **do que precisa**, sem dizer quem entrega:

```ts src/barracas/aplicacao/barracas-abertas.ts
import { estaAberta, type Barraca } from '../dominio/barraca';

export interface FonteDeBarracas {
  listar(): Promise<Barraca[]>;
}

export async function barracasAbertas(fonte: FonteDeBarracas, agora: Date): Promise<Barraca[]> {
  const todas = await fonte.listar();
  return todas.filter((barraca) => estaAberta(barraca, agora));
}
```

```ts src/barracas/dominio/barraca.ts
export type Barraca = { id: string; nome: string; abreAs: number; fechaAs: number };

export function estaAberta(barraca: Barraca, agora: Date): boolean {
  const hora = agora.getHours();
  return hora >= barraca.abreAs && hora < barraca.fechaAs;
}
```

Agora são os **dados** que importam a `FonteDeBarracas` para cumpri-la:

```text Com a direção certa
dados/barracas-pela-api.ts  →  importa  →  aplicacao/barracas-abertas.ts  →  importa  →  dominio/barraca.ts
```

Na hora de rodar, a aplicação chama a rede, como antes. No código, a seta virou. O nome disso é **inversão de dependência**, o D do [SOLID](/conceitos/solid).

## A fronteira que mais vaza

O servidor manda os dados do jeito dele:

```json GET /barracas (trecho)
{ "id_barraca": 7, "ds_nome": "Banca da Zuleide", "hr_abre": "07:00", "hr_fecha": "13:00" }
```

Se esse formato chegar à tela, `ds_nome` aparece em trinta componentes. O dia em que o servidor renomear o campo vira uma semana. Traduza na porta de entrada:

```ts src/barracas/dados/barracas-pela-api.ts
import { z } from 'zod';
import type { FonteDeBarracas } from '../aplicacao/barracas-abertas';
import type { Barraca } from '../dominio/barraca';

const BarracaDaApi = z.object({
  id_barraca: z.number(),
  ds_nome: z.string(),
  hr_abre: z.string(),
  hr_fecha: z.string(),
});

const hora = (texto: string) => Number.parseInt(texto, 10);

const traduzir = (b: z.infer<typeof BarracaDaApi>): Barraca => ({
  id: String(b.id_barraca),
  nome: b.ds_nome,
  abreAs: hora(b.hr_abre),
  fechaAs: hora(b.hr_fecha),
});

export const barracasPelaApi = (endereco: string): FonteDeBarracas => ({
  async listar() {
    const resposta = await fetch(`${endereco}/barracas`);
    if (!resposta.ok) throw new Error(`Barracas: ${resposta.status}`);
    return z.array(BarracaDaApi).parse(await resposta.json()).map(traduzir);
  },
});
```

O nome `BarracaDaApi` não sai deste arquivo: nem é exportado. O resto do projeto conhece só `Barraca`. Se o servidor mudar, muda **este** arquivo, e o Zod acusa a diferença na hora em que ela aparece.

## Três sinais de seta ao contrário

> [!nao] O domínio importa `date-fns`, `react` ou `expo-…`
>
> Uma biblioteca pequena de contas é discutível. React e Expo, não. Passe o valor pronto, como `agora: Date`.

> [!nao] O tipo da API aparece na tela
>
> Procure o nome do tipo no projeto. Se ele está fora de `dados`, vazou.

> [!nao] `import type` “não conta”
>
> O tipo some no aplicativo, mas não no seu dia a dia: mudou lá, quebrou aqui. Vale a mesma regra.

> [!sim] Deixar a máquina vigiar
>
> Ninguém confere direção de seta em toda revisão. O ESLint confere. Veja [regras de importação](/conceitos/regras-de-importacao-com-eslint-no-react-native).

> [!atencao] `new Date()` também é um detalhe
>
> Relógio, sorteio e identificador novo vêm **de fora** do domínio. Se `estaAberta` chamasse `new Date()` por dentro, o teste passaria de manhã e falharia à tarde. Receba `agora` como argumento.
