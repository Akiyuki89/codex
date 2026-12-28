> [!definicao]
>
> O **Angular** é um **framework** (um conjunto de ferramentas com um jeito de trabalhar) para construir aplicações web. Ele é mantido por um time do Google, usa **TypeScript** e já traz pronto quase tudo o que uma aplicação grande precisa.

> [!analogia] A casa com a chave na mão
>
> Você pode comprar o terreno, escolher um pedreiro, depois um eletricista, depois um encanador. Ou pode contratar uma **construtora** que entrega a casa com água, luz e manual. As duas casas ficam de pé. Na segunda, os canos foram pensados junto com as paredes. O Angular é a construtora.

```animacao
chave-na-mao-angular
```

## O problema que ele resolve

Com JavaScript puro, você muda o dado **e** precisa lembrar de mudar a tela em cada lugar que o mostra. No Angular, você escreve a ligação uma vez:

```ts contador-de-visitas.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-contador-de-visitas',
  template: `<button (click)="somar()">Visitas: {{ visitas() }}</button>`,
})
export class ContadorDeVisitas {
  protected readonly visitas = signal(0);

  protected somar() {
    this.visitas.update((v) => v + 1);
  }
}
```

- **`@Component`** diz ao Angular que esta classe é um pedaço de tela.
- **`selector`** é o nome da etiqueta HTML que você ganha: `<app-contador-de-visitas />`.
- **`signal(0)`** cria um dado que o Angular vigia. Começa em zero.
- **`{{ visitas() }}`** mostra o dado, e **`(click)`** diz o que fazer no clique.

Depois de dois cliques:

```html
<button>Visitas: 2</button>
```

Ninguém mandou trocar o texto. O dado mudou, e a tela acompanhou.

## O que vem no pacote

| Você precisa de | No Angular |
| --- | --- |
| Dividir a tela em peças | [Componentes](/conceitos/componentes-no-angular) |
| Dados que atualizam a tela | [Signals](/conceitos/signals-no-angular) |
| Várias páginas | [Rotas](/conceitos/rotas-no-angular) |
| Formulários com validação | [Signal Forms](/conceitos/signal-forms) |
| Falar com o servidor | [HttpClient](/conceitos/httpclient-no-angular) |
| Compartilhar código e dados | [Serviços e injeção de dependência](/conceitos/servicos-no-angular) |
| Criar, testar e publicar | [Angular CLI](/conceitos/angular-cli) |

Em outros ecossistemas, cada linha dessa tabela costuma ser uma escolha sua. Aqui, já foi feita, e as peças mudam de versão juntas.

## Quando usar

> [!sim] Bom para
>
> Sistemas grandes e duradouros: painel de empresa, banco, hospital, loja com muitas telas. Também para times em que todos precisam escrever do mesmo jeito.

> [!nao] Talvez não precise
>
> Uma página de texto vive bem só com [HTML](/tecnologias/html) e [CSS](/tecnologias/css). Para um pedacinho interativo numa página pronta, algo menor resolve.

O preço do pacote completo é a **subida inicial**: há mais nomes para aprender antes de se sentir em casa. A comparação com os vizinhos está em [Angular, React ou Vue](/conceitos/angular-react-ou-vue).

## O que saber antes

HTML, CSS e [JavaScript](/tecnologias/javascript) no básico, e um pouco de [TypeScript](/tecnologias/typescript): tipos, interfaces e classes. O resto é explicado no caminho. Os exemplos montam, aos poucos, o sistema de uma clínica veterinária, a **Bicho Bom**.

> [!atencao] Cuidado com material antigo
>
> O Angular mudou muito. Se um tutorial fala em `NgModule`, `*ngIf` ou `app.component.ts`, ele descreve versões anteriores. O código ainda funciona, mas não é como se começa hoje. E **AngularJS**, com JS no fim, é [outro produto](/conceitos/angularjs-e-angular), encerrado em 2021.
