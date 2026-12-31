> [!definicao]
>
> No **Angular**, a cena do Three.js costuma morar em um **componente comum**. Ele entrega o próprio elemento, cria o renderizador quando a página já existe, e desfaz tudo ao sair. Os **signals** fazem a ponte: mudou o valor na tela, muda a propriedade na cena.

> [!analogia] O food truck no estacionamento
>
> O estacionamento cede uma vaga, e o caminhão chega com cozinha, gás e gerador próprios. Quem cuida do estacionamento não frita nada: só diz **onde parar** e **a que horas sair**. O Angular é o estacionamento. A cena do Three.js é o caminhão, com a sua própria cozinha.

```animacao
food-truck-na-vaga-threejs
```

## O componente inteiro

```bash no terminal
npm install three
npm install -D @types/three
```

Os botões trocam o signal `cor`, e a cena acompanha:

```ts vitrine.component.ts
import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, signal } from "@angular/core";
import * as THREE from "three";

@Component({
  selector: "app-vitrine",
  template: `
    @for (opcao of opcoes; track opcao) {
      <button (click)="cor.set(opcao)">{{ opcao }}</button>
    }
  `,
  styles: `:host { display: block; height: 380px; position: relative; } button { position: relative; margin: 8px; }`,
})
export class Vitrine {
  readonly opcoes = ["tomato", "gold", "seagreen"];
  readonly cor = signal("tomato");

  private readonly lugar: HTMLElement = inject(ElementRef).nativeElement;
  private readonly material = new THREE.MeshStandardMaterial({ roughness: 0.3 });

  constructor() {
    effect(() => { this.material.color.set(this.cor()); });

    const aoSair = inject(DestroyRef);
    afterNextRender(() => {
      const desligar = this.montar();
      aoSair.onDestroy(desligar);
    });
  }

  private montar() {
    const { clientWidth: largura, clientHeight: altura } = this.lugar;
    const cena = new THREE.Scene();
    cena.background = new THREE.Color("#dfe8f3");
    const sol = new THREE.DirectionalLight("white", 3);
    sol.position.set(3, 5, 4);
    const geometria = new THREE.TorusKnotGeometry(0.8, 0.28, 128, 24);
    const peca = new THREE.Mesh(geometria, this.material);
    cena.add(sol, new THREE.HemisphereLight("white", "gray", 1.5), peca);

    const camera = new THREE.PerspectiveCamera(45, largura / altura, 0.1, 50);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(largura, altura);
    renderer.domElement.style.cssText = "position: absolute; inset: 0";
    this.lugar.prepend(renderer.domElement);
    renderer.setAnimationLoop((tempo) => {
      peca.rotation.y = tempo / 2000;
      renderer.render(cena, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      geometria.dispose();
      this.material.dispose();
      renderer.dispose();
      console.log("vitrine desligada");
    };
  }
}
```

Para testar a entrada e a saída, a raiz do aplicativo mostra e esconde a vitrine:

```ts main.ts
import "@angular/compiler";
import { Component, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { Vitrine } from "./vitrine.component";

@Component({
  selector: "app-root",
  imports: [Vitrine],
  template: `
    @if (aberta()) { <app-vitrine /> }
    <button id="fechar" (click)="aberta.set(!aberta())">Abrir ou fechar</button>
  `,
})
class App {
  readonly aberta = signal(true);
}

bootstrapApplication(App);
```

Um clique na segunda cor, e outro em fechar. No console:

```text console
vitrine desligada
```

A linha do `@angular/compiler` só serve para rodar sem o Angular CLI, como neste teste. Em um projeto criado com `ng new`, apague.

## Passo a passo

**A vida do componente**

```fluxo
Constructor: cria o material e o effect
afterNextRender: elemento na página, monta a cena
effect: a cor mudou, muda o material
onDestroy: para o laço e devolve a memória
```

- **`afterNextRender`** não roda no servidor. Quem usa SSR não ganha um "document is not defined".
- **`effect`** lê o signal e roda de novo quando ele muda. O material é criado antes da cena, então a cor já está certa no primeiro quadro.
- **`DestroyRef`** substitui o `ngOnDestroy`, e deixa a limpeza perto da montagem.

## O laço e o zone.js

Projetos mais antigos usam o **zone.js**, que avisa o Angular a cada evento, e um quadro conta como evento. A cena faz o Angular conferir a página sessenta vezes por segundo. Nesse caso, monte fora da zona:

```ts no Angular
private readonly zona = inject(NgZone);

afterNextRender(() => this.zona.runOutsideAngular(() => this.montar()));
```

Projetos novos já nascem [sem o zone.js](/conceitos/angular-sem-zonejs), e o problema não existe.

## E o angular-three?

Existe uma ponte com tags, a **angular-three**, na linha do React Three Fiber: `<ngts-canvas>`, `<ngt-mesh>`, e um pacote de peças prontas. Ela é boa, e mantida por poucas pessoas.

Em dezembro de 2026, a versão 5.5 dela pede um Three.js **anterior** ao r188. Quem quer a versão mais nova do Three.js espera, ou fica com o componente acima. Antes de adotar, confira o que ela pede:

```bash no terminal
npm view angular-three peerDependencies
```

```ramos
Three.js puro ou angular-three?
Uma ou duas cenas no site -> Three.js puro em um componente
Cena grande, com muitas peças que mudam -> angular-three
Precisa do Three.js mais novo -> Three.js puro
Só girar um modelo pronto -> model-viewer
```

> [!nao] A cena fica com altura zero
>
> Um componente do Angular é um elemento `inline`, sem altura. O `:host { display: block; height: 380px; }` resolve. Sem ele, `clientHeight` é zero, e a câmera nasce com uma proporção impossível.

> [!atencao] Separe a cena do componente
>
> Quando o `montar` passar de uma tela, leve para um arquivo sem nada de Angular, que recebe o elemento e devolve funções como `trocarCor` e `desligar`. Fica mais curto de ler, e dá para testar sozinho.
