> [!definicao]
>
> **`linkedSignal`** é um signal **editável que tem uma origem**. O valor inicial vem de uma conta. A pessoa pode trocá-lo à vontade. Mas, se a origem mudar, ele **volta a ser calculado**.

> [!analogia] O assento do avião
>
> A companhia marca um lugar para você, e você troca pela **janela**. Tudo certo, até que o avião é substituído. No novo, aquele lugar pode nem existir, então ela **marca outro**. A sua escolha valia enquanto o avião era o mesmo.

```animacao
assento-do-aviao-angular
```

## O problema

Uma lista de horários, com o primeiro já escolhido. A pessoa escolhe outro. Depois muda o dia, e os horários são **outros**. Com um `signal` comum, a escolha antiga ficaria apontando para um horário que não existe mais. Com um `computed`, a pessoa não poderia escolher.

```ts escolha-de-horario.ts
import { Component, computed, linkedSignal, signal } from '@angular/core';

const AGENDA: Record<string, string[]> = {
  segunda: ['9h', '10h', '11h'],
  terca: ['14h', '15h'],
};

@Component({
  selector: 'app-escolha-de-horario',
  template: `
    <button type="button" (click)="dia.set('terca')">Mudar para terça</button>
    @for (h of horarios(); track h) {
      <button type="button" [aria-pressed]="h === escolhido() ? 'true' : 'false'" (click)="escolhido.set(h)">
        {{ h }}
      </button>
    }
    <p>Escolhido: {{ escolhido() }}</p>
  `,
})
export class EscolhaDeHorario {
  protected readonly dia = signal('segunda');
  protected readonly horarios = computed(() => AGENDA[this.dia()]);
  protected readonly escolhido = linkedSignal(() => this.horarios()[0]);
}
```

Começa em **9h**. A pessoa clica em 11h, e fica **11h**. Muda para terça, e vira **14h**, o primeiro do novo dia.

## Manter a escolha, se ainda valer

Às vezes a origem muda, mas a escolha continua possível. A forma longa recebe o valor **anterior**:

```ts plano.ts
import { linkedSignal, signal } from '@angular/core';

interface Plano {
  id: number;
  nome: string;
}

const planos = signal<Plano[]>([
  { id: 1, nome: 'Básico' },
  { id: 2, nome: 'Ouro' },
]);

const escolhido = linkedSignal<Plano[], Plano>({
  source: planos,
  computation: (lista, anterior) => lista.find((p) => p.id === anterior?.value.id) ?? lista[0],
});

escolhido.set(planos()[1]);
planos.set([
  { id: 3, nome: 'Família' },
  { id: 2, nome: 'Ouro' },
]);
console.log(escolhido().nome);

planos.set([{ id: 3, nome: 'Família' }]);
console.log(escolhido().nome);
```

```text Saída
Ouro
Família
```

- **`source`** é a origem vigiada.
- **`computation`** recebe a origem nova e o `anterior`, que traz `value` e `source`.
- Os dois tipos entre `< >` são o da origem e o do resultado. Eles são necessários quando você usa o `anterior`.

## Escrever de volta na origem

Desde a 22.1, você pode dizer o que acontece no `set`. Útil quando dois valores são o **mesmo dado** em formas diferentes:

```ts temperatura.ts
import { linkedSignal, signal } from '@angular/core';

const celsius = signal(38);
const fahrenheit = linkedSignal(() => (celsius() * 9) / 5 + 32, {
  set: (f) => celsius.set(((f - 32) * 5) / 9),
});

fahrenheit.set(104);
console.log(celsius(), fahrenheit());
```

```text Saída
40 104
```

## Qual dos três?

| O valor | Use |
| --- | --- |
| Não depende de nada | `signal` |
| Sempre é o resultado da conta | `computed` |
| É o resultado da conta **até a pessoa mudar** | `linkedSignal` |

> [!sim] Bons casos
>
> Item selecionado numa lista, quantidade que volta a 1 ao trocar de produto, rascunho de um campo que veio de uma [entrada](/conceitos/input-no-angular).

> [!nao] Rascunho que não pode se perder
>
> Se a origem se atualiza sozinha de tempos em tempos, a digitação da pessoa seria apagada no meio. Aí, copie o valor uma vez e guarde num `signal`.

> [!atencao] Substitui um effect famoso
>
> O código `effect(() => this.escolhido.set(this.horarios()[0]))` aparece em muitos projetos. O `linkedSignal` faz o mesmo em uma linha, sem o instante em que a tela mostra um valor vencido.
