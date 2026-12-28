> [!definicao]
>
> O **Zone.js** é uma biblioteca que **vigiava o navegador inteiro** para avisar o Angular de que algo aconteceu. O Angular **sem Zone.js** (*zoneless*) dispensa essa vigilância: ele atualiza a tela quando recebe um **aviso direto**. É o padrão desde a versão 21.

> [!analogia] O despertador assustado
>
> Imagine um despertador que toca a **cada barulho da rua**: um carro, um latido, uma porta. Você nunca perderia a hora, mas levantaria cem vezes para conferir. O outro toca só quando **alguém o programou**. O Zone.js é o primeiro.

```animacao
despertador-assustado-angular
```

## Como era

O Zone.js trocava funções do navegador, como `setTimeout`, `addEventListener` e `fetch`, por versões próprias. Cada vez que uma terminava, ele dizia: “talvez algo tenha mudado”. E o Angular ia **conferir**.

Prático, mas caro: a maioria dos avisos era à toa. Ele também pesava no pacote e bagunçava as mensagens de erro.

## O que muda na prática

```ts semaforo.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-semaforo',
  template: `<p>{{ comum }} / {{ avisado() }}</p>`,
})
export class Semaforo {
  protected comum = 'vermelho';
  protected readonly avisado = signal('vermelho');

  mudarComum() {
    setTimeout(() => (this.comum = 'verde'), 10);
  }

  mudarAvisado() {
    setTimeout(() => this.avisado.set('verde'), 10);
  }
}
```

| Chamada | Com Zone.js e Eager | Sem Zone.js |
| --- | --- | --- |
| `mudarComum()` | A tela muda | A tela **não** muda |
| `mudarAvisado()` | A tela muda | A tela muda |

Se tudo o que muda é signal, você não nota a diferença. Só ganha.

## Quem avisa agora

- Um **signal** lido num template.
- Um **evento** escrito no template ou no [host](/conceitos/elemento-host-no-angular).
- Uma **entrada** que recebe valor novo.
- O pipe **`async`** e o `markForCheck()`.

Biblioteca de fora que altera dados comuns precisa ser ligada a um desses. O caso mais visto é o dos [formulários reativos](/conceitos/formularios-reativos-no-angular): `setValue` feito pelo código não avisa a tela sozinho.

## Projetos novos e antigos

| Versão | Situação |
| --- | --- |
| 21 em diante | Sem Zone.js de fábrica. Nada a fazer |
| 20 | Ligue com `provideZonelessChangeDetection()` |
| Anteriores | Com Zone.js |

Ao atualizar um projeto antigo, o `ng update` mantém o comportamento dele, com `provideZoneChangeDetection()` na configuração. A mudança é decisão sua.

## O roteiro da troca

**De um projeto com Zone.js para um sem**

```fluxo
Deixe os componentes em OnPush e troque os dados por signals
Procure e remova NgZone.onStable e onMicrotaskEmpty
Tire provideZoneChangeDetection da configuração
Apague zone.js da lista polyfills no angular.json
Rode npm uninstall zone.js
```

O `NgZone.run` e o `runOutsideAngular` podem ficar: eles continuam inofensivos.

> [!sim] Migrar por partes
>
> Uma tela por vez, com testes. Componentes em `OnPush` funcionam nos dois mundos.

> [!nao] Migrar só para acompanhar a moda
>
> Um sistema estável, prestes a ser aposentado, não ganha nada com isso.

## No servidor

Com [renderização no servidor](/conceitos/ssr-no-angular), o Zone.js também avisava quando a página estava **pronta para ser enviada**. O HttpClient e as rotas já avisam sozinhos. Para uma tarefa sua, use o `PendingTasks`:

```ts tarefa-no-servidor.ts
import { Component, inject, PendingTasks, signal } from '@angular/core';

@Component({ selector: 'app-frase', template: `<p>{{ frase() }}</p>` })
export class Frase {
  protected readonly frase = signal('');

  constructor() {
    inject(PendingTasks).run(async () => {
      this.frase.set(await Promise.resolve('Todo bicho é bom.'));
    });
  }
}
```

> [!atencao] Testes mais honestos
>
> O TestBed também roda sem Zone.js por padrão. Se um teste antigo quebrou na atualização, ele pode ter achado um dado que não avisa ninguém. Veja se o componente faz o mesmo na tela antes de forçar o teste a passar.
