> [!definicao]
>
> O navegador deixa criar **etiquetas novas**, os *custom elements*. O pacote **`@angular/elements`** embrulha um componente Angular numa delas. A página que a usa **não sabe** que há Angular ali.

> [!analogia] O food truck
>
> A cozinha do restaurante, inteira, cabe num caminhão. Ele para na praça, na feira ou na porta do estádio, abre a janela e vende. Quem compra não precisa saber de fogão. Mas o caminhão **carrega a cozinha** aonde for.

```animacao
food-truck-angular
```

## Fazer

```bash
npm install @angular/elements
```

```ts contador-de-vagas.ts
import { Component, input, numberAttribute, output } from '@angular/core';

@Component({
  selector: 'app-contador-de-vagas',
  template: `
    <p>{{ clinica() }}: {{ vagas() }} vagas hoje</p>
    <button type="button" (click)="reservar.emit(clinica())">Reservar</button>
  `,
})
export class ContadorDeVagas {
  readonly clinica = input('Bicho Bom');
  readonly vagas = input(0, { transform: numberAttribute });
  readonly reservar = output<string>();
}
```

```ts main.ts
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { ContadorDeVagas } from './contador-de-vagas';

createApplication({ providers: [] }).then(({ injector }) => {
  customElements.define('bicho-vagas', createCustomElement(ContadorDeVagas, { injector }));
});
```

O **`createApplication`** prepara o Angular **sem** montar tela. Os serviços que o componente usa vão nos `providers`, como no [app.config](/conceitos/inicializacao-do-angular).

## Usar, em qualquer página

```html
<script type="module" src="/vagas/main.js"></script>

<bicho-vagas clinica="Bicho Bom Centro" vagas="3"></bicho-vagas>

<script>
  document.querySelector('bicho-vagas').addEventListener('reservar', (e) => {
    console.log('Reservar em', e.detail);
  });
</script>
```

| No componente | Na página |
| --- | --- |
| Entrada `vagas` | Atributo `vagas` |
| Entrada `horaDeAbrir` | Atributo `hora-de-abrir` |
| Saída `reservar` | Evento `reservar`, com o valor em `detail` |

Atributo de HTML é sempre **texto**. O `numberAttribute` transforma `"3"` em `3`; para verdadeiro ou falso, há o `booleanAttribute`.

> [!nao] Usar o **seletor** do componente como nome da etiqueta
>
> O Angular criaria dois: um dele e um do navegador, no mesmo lugar. Use outro nome, sempre com **hífen**.

## Estilo

O CSS da página de fora **entra** na sua etiqueta, como em qualquer HTML. Para fechar a porta, use `encapsulation: ViewEncapsulation.ShadowDom`. E ofereça [variáveis CSS](/conceitos/estilos-de-componente-no-angular) para quem quiser combinar as cores.

## O peso

O Angular viaja junto. Um componente pequeno como esse leva dezenas de kB, comprimidos, só de motor. Se a página tiver cinco etiquetas, faça **um** pacote com as cinco, e o motor vem uma vez.

## Quando usar

> [!sim] Site em WordPress ou em outra tecnologia
>
> A agenda da clínica entra na página pronta com uma linha.

> [!sim] Trocar um sistema antigo aos poucos
>
> Uma tela de cada vez, sem parar tudo.

> [!sim] Conteúdo que vem de um editor
>
> O redator escreve `<bicho-vagas>` no meio do texto, e a peça funciona.

> [!nao] Dentro de outra aplicação Angular
>
> Importe o componente direto. É menor, e o compilador confere os tipos.

> [!nao] Um botão bonito para todo mundo
>
> O Angular inteiro por um botão não compensa. Uma etiqueta escrita sem framework, ou com uma biblioteca mínima, é bem menor.

> [!atencao] Também há o caminho contrário
>
> O Angular **usa** etiquetas feitas por outros. Inclua `schemas: [CUSTOM_ELEMENTS_SCHEMA]` no componente, para o compilador aceitar o nome que não conhece.
