> [!definicao]
>
> Os três montam telas com **componentes** e atualizam só o que mudou. A diferença maior não é técnica: é **quanto já vem decidido**. O Angular entrega o conjunto completo, o React entrega o núcleo, e o Vue fica entre os dois.

> [!analogia] O pacote de viagem e o mochilão
>
> No pacote, voo, hotel e passeio já estão marcados: você chega e segue o roteiro. No mochilão, cada noite é **uma escolha**, e a liberdade custa pesquisa. O Vue é a viagem com hotel reservado e os dias livres. Todos chegam à praia.

```animacao
pacote-ou-mochilao-angular
```

## O mesmo botão nos três

```ts contador.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-contador',
  template: `<button (click)="n.set(n() + 1)">{{ n() }}</button>`,
})
export class Contador {
  protected readonly n = signal(0);
}
```

```tsx React
export function Contador() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
```

```vue Vue
<script setup>
const n = ref(0);
</script>

<template>
  <button @click="n++">{{ n }}</button>
</template>
```

No React, a função **inteira roda de novo** a cada mudança. No Angular e no Vue, a classe ou o script roda uma vez, e só o que depende do dado é refeito.

## Lado a lado

| | Angular | React | Vue |
| --- | --- | --- | --- |
| O que é | Framework completo | Biblioteca de interface | Framework que cresce aos poucos |
| Linguagem | TypeScript, sempre | JavaScript ou TypeScript, com JSX | JavaScript ou TypeScript, com template |
| Estado na tela | [Signals](/conceitos/signals-no-angular) | [Hooks](/conceitos/o-que-e-o-react) | [`ref`](/conceitos/ref-no-vue) |
| Rotas | Oficial | De terceiros, como o [React Router](/conceitos/o-que-e-o-react-router) | [Oficial](/conceitos/vue-router) |
| Formulários | Oficial | De terceiros | `v-model`, e terceiros para validar |
| Pedidos HTTP | Oficial | De terceiros | De terceiros |
| Injeção de dependência | Oficial, em tudo | Contexto, só na árvore | [`provide`](/conceitos/provide-e-inject), só na árvore |
| Servidor | Pacote oficial | [Next.js](/tecnologias/nextjs) e outros | [Nuxt](/tecnologias/nuxtjs) e outros |
| Celular nativo | De terceiros, como o Ionic | React Native | De terceiros |

## Onde cada um brilha

> [!sim] Angular
>
> Sistema grande, de muitos anos, com times que mudam. Todo projeto Angular é **parecido**: quem chega já sabe onde está cada coisa. Um comando atualiza tudo.

> [!sim] React
>
> O maior número de bibliotecas e de vagas, e o mesmo jeito de pensar no celular, com React Native. Bom para quem quer **escolher** cada peça.

> [!sim] Vue
>
> A entrada mais suave, sobretudo para quem já sabe HTML. Bom para time pequeno e para melhorar **aos poucos** uma página que já existe.

## Onde cada um cobra

> [!nao] Angular
>
> Muitos nomes no começo: serviço, injeção, RxJS, CLI. Um site pequeno carrega conceitos de que não precisa.

> [!nao] React
>
> Dois projetos React podem ser irreconhecíveis entre si. Alguém precisa escolher, e **manter**, o conjunto.

> [!nao] Vue
>
> O mercado é menor que o do React em muitos lugares, e algumas bibliotecas chegam depois.

## E a velocidade?

Os três são rápidos o bastante para quase tudo. Um site lento costuma ser lento por **imagem pesada**, pacote grande ou consulta demorada, e isso acontece com qualquer um. O núcleo do Angular pesa mais que o do Vue num site mínimo, e a diferença some à medida que a aplicação cresce.

> [!nao] Escolher por um teste que cria dez mil linhas
>
> Sua tela tem quarenta.

## Decidir

```ramos
O que pesa no seu caso?
  O time já domina um deles
    Use esse
  Sistema grande, muita gente, muitos anos
    Angular
  Também haverá aplicativo de celular
    React
  Time pequeno, ou página que já existe
    Vue
```

Se ainda empatar, faça a **mesma tela** nos dois finalistas, com formulário e busca, em um dia para cada. A resposta aparece.

> [!atencao] Aprender um ensina os outros
>
> Componente, entrada, evento, estado, rota: as ideias são as mesmas. A comparação dos dois vizinhos está em [Vue ou React](/conceitos/vue-ou-react).
