> [!definicao]
>
> Um **pipe** (lê-se “paipe”, cano em inglês) **transforma** um valor na hora de mostrar. A barra `|` leva o dado para dentro dele: `{{ preco | currency }}`. O dado original **não muda**.

> [!analogia] O coador de café
>
> A água com pó entra por cima e o café sai por baixo. O coador não muda o pó do pote: ele só cuida do que **passa por ele**. Dá até para pôr dois em sequência. O pipe é o coador entre o dado e a tela.

```animacao
coador-de-cafe-angular
```

## Antes de tudo: português do Brasil

O Angular vem de fábrica no formato **en-US**. Para ver `R$ 1.234,50` e `27/12/2026`, configure uma vez:

```ts app.config.ts
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ApplicationConfig, DEFAULT_CURRENCY_CODE, LOCALE_ID } from '@angular/core';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'BRL' },
  ],
};
```

`registerLocaleData` traz os nomes de meses e as regras de pontuação. `LOCALE_ID` diz qual usar.

## Os mais usados

```ts recibo.ts
import { CurrencyPipe, DatePipe, DecimalPipe, PercentPipe, UpperCasePipe } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-recibo',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, PercentPipe, UpperCasePipe],
  template: `
    <p>{{ total | currency }}</p>
    <p>{{ quando | date: 'shortDate' }}</p>
    <p>{{ quando | date: "d 'de' MMMM, HH:mm" }}</p>
    <p>{{ peso | number: '1.1-2' }} kg</p>
    <p>{{ desconto | percent }}</p>
    <p>{{ pet | uppercase }}</p>
  `,
})
export class Recibo {
  protected readonly total = 1234.5;
  protected readonly quando = new Date(2026, 11, 27, 14, 30);
  protected readonly peso = 12.345;
  protected readonly desconto = 0.15;
  protected readonly pet = 'Pipoca';
}
```

```text Na tela
R$ 1.234,50
27/12/2026
27 de dezembro, 14:30
12,35 kg
15%
PIPOCA
```

Cada pipe entra no `imports` do componente, como qualquer peça.

## Opções com dois-pontos

O que vem depois de `:` são **opções**. Em `number: '1.1-2'`, a leitura é: pelo menos 1 algarismo inteiro, no mínimo 1 e no máximo 2 decimais. Em `date`, vale um nome pronto, como `'short'`, ou um desenho com letras.

| Letra | Mostra |
| --- | --- |
| `dd` / `MM` / `yyyy` | 27 / 12 / 2026 |
| `EEEE` | domingo |
| `HH:mm` | 14:30, no relógio de 24 horas |
| `hh:mm a` | 02:30 PM, no relógio de 12 horas |

> [!nao] `YYYY` no lugar de `yyyy`
>
> O `Y` maiúsculo é o ano **da semana**. Perto da virada, ele pode mostrar o ano errado. Use `yyyy`.

## Encadear

```html
{{ quando | date: 'EEEE' | uppercase }}
```

Lê-se da esquerda para a direita: `DOMINGO`.

> [!nao] Pipe com `? :`
>
> O pipe se agarra ao que está **mais perto**. Em `{{ ok ? 'sim' : 'não' | uppercase }}`, só o “não” é transformado. Use parênteses: `{{ (ok ? 'sim' : 'não') | uppercase }}`.

## Outros da caixa

| Pipe | Para quê |
| --- | --- |
| `json` | Ver um objeto inteiro enquanto investiga |
| `keyvalue` | Percorrer um objeto no `@for` |
| `slice` | Mostrar só um pedaço da lista ou do texto |
| `i18nPlural` | “1 pet”, “2 pets” |
| `async` | Ler um [Observable ou Promise](/conceitos/inscricoes-no-angular) |

## Quando não usar

> [!sim] Aparência do valor
>
> Data, dinheiro, número, maiúsculas.

> [!nao] Filtrar e ordenar listas
>
> Faça num [computed](/conceitos/computed-no-angular): ele guarda o resultado, e você consegue testar.

> [!atencao] Fora do template
>
> Numa classe, não injete o pipe. Use as funções `formatDate`, `formatCurrency` e `formatNumber`, de `@angular/common`, que fazem a mesma conta.
