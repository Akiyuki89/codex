> [!definicao]
>
> Em **Signal Forms**, os dados do formulário moram num **signal seu**. A função **`form()`** cria uma **árvore de campos** com o mesmo desenho, e a diretiva **`[formField]`** liga cada campo da tela a um galho dessa árvore.

> [!analogia] O espelho
>
> Você levanta a mão, e o reflexo levanta junto. Ninguém copia nada: são **a mesma coisa** vista de dois lados. Digitou no campo, o signal mudou. Mudou o signal, o campo mostra. Não há duas versões para ficarem diferentes.

```animacao
espelho-de-corpo-inteiro-angular
```

## O primeiro formulário

```ts ficha.ts
import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';

@Component({
  selector: 'app-ficha',
  imports: [FormField],
  template: `
    <form novalidate>
      <label>Nome <input [formField]="ficha.nome" /></label>
      <label>Peso <input type="number" [formField]="ficha.peso" /></label>
      <label>
        Espécie
        <select [formField]="ficha.especie">
          <option value="gato">Gato</option>
          <option value="cachorro">Cachorro</option>
        </select>
      </label>
      <label><input type="checkbox" [formField]="ficha.castrado" /> Castrado</label>
      <label>Tutora <input [formField]="ficha.tutora.nome" /></label>
    </form>
    <p>{{ dados().nome }}, {{ dados().peso }} kg</p>
    <button (click)="exemplo()">Preencher exemplo</button>
  `,
})
export class Ficha {
  protected readonly dados = signal({
    nome: '',
    peso: null as number | null,
    especie: 'gato',
    castrado: false,
    tutora: { nome: '' },
  });

  protected readonly ficha = form(this.dados);

  protected exemplo() {
    this.ficha.nome().value.set('Pipoca');
    this.dados.update((d) => ({ ...d, peso: 12, tutora: { nome: 'Marina' } }));
  }
}
```

Os dois caminhos do `exemplo` funcionam: mudar **um campo** ou mudar **o signal inteiro**. A tela acompanha nos dois.

O tipo vem dos dados. `ficha.raca` não compila, porque não existe `raca` no signal. E o campo numérico entrega **número**, não texto.

## Com ou sem parênteses

Esta é a parte que mais confunde no começo:

| Escrita | O que é |
| --- | --- |
| `ficha.nome` | O **caminho** até o campo. É o que o `[formField]` pede |
| `ficha.nome()` | O **estado** do campo |
| `ficha.nome().value()` | O valor dele |
| `ficha()` | O estado do formulário inteiro |

Pense assim: sem parênteses você **aponta** para o campo; com parênteses, **abre** o campo.

## O que o estado conta

| Signal | Verdadeiro quando |
| --- | --- |
| `touched()` | A pessoa entrou no campo e saiu |
| `dirty()` | Ela mudou o valor |
| `valid()` / `invalid()` | As regras passaram ou falharam |
| `errors()` | A lista do que falhou |
| `pending()` | Uma conferência no servidor está em curso |
| `disabled()` / `readonly()` / `hidden()` | O campo não está disponível |

O estado do **pai resume o dos filhos**: `ficha().dirty()` fica verdadeiro se qualquer campo mudou.

## Cuidados com os dados

> [!nao] Um campo ausente ou `undefined`
>
> Ele **não entra** na árvore, e `ficha.telefone` não existe. Comece textos com `''` e números com `null`.

> [!nao] `null` num campo de texto
>
> `<input type="text">` não aceita `null`. Use `''`.

> [!nao] Classe, `Map` ou `Set` no meio dos dados
>
> A árvore só anda por **objetos e listas simples**. Uma classe perde os métodos na primeira edição. Converta antes de entregar ao formulário.

## Recomeçar

`ficha().reset()` devolve `touched` e `dirty` ao começo. Para limpar também os valores, passe os iniciais: `ficha().reset({ … })`.

> [!atencao] Os nomes batem
>
> `<input name>` é preenchido pelo Angular, com um nome que não se repete. Você não precisa escrever `name` nem `id` para o formulário funcionar; o `id` só faz falta se o rótulo estiver longe do campo.
