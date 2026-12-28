> [!definicao]
>
> **`computed`** cria um **valor derivado**: o resultado de uma conta sobre outros signals. Ele descobre sozinho de quem depende, **guarda** o resultado e só refaz a conta se algum deles mudar.

> [!analogia] A balança do mercado
>
> Você põe as bananas, e o visor mostra o **preço**: peso vezes valor do quilo. Tirou uma, o preço muda. Se dez pessoas olharem o visor, ela não pesa dez vezes. E não há botão para digitar o preço final: ele **vem** do peso. O computed é o visor.

```animacao
balanca-do-mercado-angular
```

## A conta da consulta

```ts conta-da-consulta.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-conta-da-consulta',
  template: `
    <ul>
      @for (item of itens(); track item.id) {
        <li>{{ item.nome }}: {{ item.preco }}</li>
      }
    </ul>
    <p>Total: {{ total() }}</p>
    @if (parcela()) {
      <p>Pode parcelar.</p>
    }
    <button type="button" (click)="incluirVacina()">Incluir vacina</button>
  `,
})
export class ContaDaConsulta {
  protected readonly itens = signal([{ id: 1, nome: 'Consulta', preco: 150 }]);
  protected readonly total = computed(() => this.itens().reduce((soma, i) => soma + i.preco, 0));
  protected readonly parcela = computed(() => this.total() >= 200);

  protected incluirVacina() {
    this.itens.update((l) => [...l, { id: l.length + 1, nome: 'Vacina', preco: 80 }]);
  }
}
```

Você não chamou nada para refazer o total. `total` acompanha `itens`, e `parcela` acompanha `total`. Um clique, e os dois se ajustam: 150 vira 230, e o aviso aparece.

## Quantas vezes a conta roda

```ts contagem.ts
import { computed, signal } from '@angular/core';

const peso = signal(2);
let contas = 0;

const preco = computed(() => {
  contas++;
  return peso() * 10;
});

console.log('antes de ler:', contas);
console.log(preco(), preco(), preco(), 'contas:', contas);
peso.set(3);
peso.set(4);
console.log(preco(), 'contas:', contas);
```

```text Saída
antes de ler: 0
20 20 20 contas: 1
40 contas: 2
```

Duas lições. Ele é **preguiçoso**: enquanto ninguém lê, não calcula, e por isso o peso 3 nunca foi usado. E ele tem **memória**: três leituras, uma conta.

## Só conta o que foi lido

```ts dependencias.ts
import { computed, signal } from '@angular/core';

const mostrarPreco = signal(false);
const preco = signal(10);
let contas = 0;

const texto = computed(() => {
  contas++;
  return mostrarPreco() ? `Custa ${preco()}` : 'Consulte';
});

texto();
preco.set(20);
texto();
console.log(texto(), contas);
```

```text Saída
Consulte 1
```

O `preco` mudou, mas a conta não leu `preco` da última vez. Nada a refazer. As ligações são refeitas a cada conta.

## O que pôr lá dentro

> [!sim] Contas
>
> Somar, filtrar, ordenar, juntar textos, escolher entre valores.

> [!nao] Ações
>
> Trocar outro signal dentro de um `computed` dá erro na hora: `NG0600`. Salvar e buscar também não cabem. Para isso há o [effect](/conceitos/effect-no-angular) e o [resource](/conceitos/resource-no-angular).

## computed, método ou getter?

| | Guarda o resultado | Avisa quem depende |
| --- | --- | --- |
| `computed` | Sim | Sim |
| Método `total()` | Não: refaz a cada conferência da tela | Pelos signals que ler |
| `get total()` | Não | Pelos signals que ler |

Os três mostram o número certo. O `computed` faz isso sem repetir trabalho.

> [!atencao] E se eu precisar editar o resultado?
>
> O computed não aceita `set`. Quando um valor nasce de outro, mas a pessoa pode mudá-lo, use o [linkedSignal](/conceitos/linked-signal).
