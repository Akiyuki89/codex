> [!definicao]
>
> Um template pode ter **dois tipos de variável**: **`@let`**, que dá nome a um **valor**, e **`#nome`**, que dá apelido a um **elemento** ou componente da página.

> [!analogia] Etiqueta e crachá
>
> No pote de vidro, você cola a etiqueta **“feijão, terça”**. Ela diz o que há dentro. Na reunião, cada pessoa usa um **crachá**: ele não descreve um conteúdo, ele aponta para alguém com quem você pode falar. O `@let` é a etiqueta. O `#nome` é o crachá.

```animacao
etiqueta-e-cracha-angular
```

## @let: dar nome a um valor

```ts resumo-da-consulta.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-resumo-da-consulta',
  template: `
    @let tutor = consulta().pet.tutor;
    @let valor = consulta().valor;
    @let final = tutor.fidelidade ? valor * 0.9 : valor;

    <h2>{{ tutor.nome }}</h2>
    <p>Telefone: {{ tutor.telefone }}</p>
    <p>A pagar: {{ final }}</p>
  `,
})
export class ResumoDaConsulta {
  protected readonly consulta = signal({
    valor: 200,
    pet: { nome: 'Pipoca', tutor: { nome: 'Marina', telefone: '1111-2222', fidelidade: true } },
  });
}
```

Sem o `@let`, `consulta().pet.tutor` apareceria três vezes. A linha termina com **ponto e vírgula**, e cada `@let` cria **uma** variável.

Quando a consulta muda, `tutor`, `valor` e `final` mudam junto. Mas você não pode atribuir: `(click)="final = 0"` não monta.

## #nome: apontar para um elemento

```ts nova-observacao.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-nova-observacao',
  template: `
    <input #texto aria-label="Observação" (keydown.enter)="anotar(texto)" />
    <button type="button" (click)="anotar(texto)">Anotar</button>
    <button type="button" (click)="texto.focus()">Ir para o campo</button>
    <p>{{ notas().length }} notas</p>
  `,
})
export class NovaObservacao {
  protected readonly notas = signal<string[]>([]);

  protected anotar(campo: HTMLInputElement) {
    if (!campo.value.trim()) return;
    this.notas.update((lista) => [...lista, campo.value.trim()]);
    campo.value = '';
  }
}
```

O `texto` é o próprio elemento do navegador: tem `value`, `focus()` e tudo o que um `<input>` tem. Se o apelido estiver num **componente seu**, ele aponta para a classe, e você chama os métodos públicos dela.

| O `#nome` está em | Você recebe |
| --- | --- |
| Um elemento comum | O elemento do navegador |
| Um componente | A classe do componente |
| Um `<ng-template>` | O [molde](/conceitos/ng-template-no-angular) |

## Onde cada um vale

Os dois só existem **no bloco em que nasceram** e nos de dentro dele. Um apelido criado dentro de um `@if` não é visto do lado de fora, porque o elemento pode nem estar na tela.

## Quando usar

> [!sim] @let
>
> Um caminho longo repetido, ou um signal lido várias vezes que pode ser nulo. O TypeScript entende o `@if (pet) { … }` quando `pet` é um `@let`.

> [!sim] "#nome"
>
> Focar um campo, ler um valor solto, chamar um método de um componente vizinho.

> [!nao] Lógica inteira em @let
>
> Cinco linhas de conta no HTML pedem um [computed](/conceitos/computed-no-angular): ele guarda o resultado e pode ser testado.

> [!atencao] Do lado da classe
>
> O `#texto` só é visto pelo template. Para alcançar o mesmo elemento no TypeScript, use uma [consulta](/conceitos/consultas-no-angular): `viewChild<ElementRef>('texto')`.
