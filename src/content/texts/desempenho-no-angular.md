> [!definicao]
>
> “Está lento” pode ser duas coisas. **Demora para abrir**: arquivos demais para baixar. **Trava durante o uso**: trabalho demais a cada clique. Os remédios são diferentes, e por isso a **medida** vem antes.

> [!analogia] O médico que examina primeiro
>
> Você chega com dor, e o médico não sai receitando. Ele pergunta onde dói, pede um exame, e só então trata. Tomar remédio de outra doença não cura e ainda faz mal. Aqui, o exame é a **medição**.

```animacao
medico-que-examina-angular
```

## O exame certo para cada queixa

| Queixa | Ferramenta | O que olhar |
| --- | --- | --- |
| Demora para abrir | Lighthouse, no navegador | [LCP](/conceitos/core-web-vitals), a hora em que o principal aparece |
| Baixa arquivos demais | A tabela do `ng build` | A coluna *Estimated transfer size* |
| Trava ao clicar ou digitar | Aba Profiler do Angular DevTools | O componente com a barra maior |
| Trava, e não parece ser o Angular | Aba Performance do navegador | Tarefas longas |

> [!nao] Medir com `ng serve`
>
> O modo de desenvolvimento faz verificações extras e não encolhe os arquivos. Rode `ng build` e sirva a pasta `dist` para ter números de verdade.

Na aba Performance, digite `ng.enableProfiling()` no console antes de gravar, em desenvolvimento. Aparece uma **trilha do Angular**, com o nome dos componentes.

## Se demora para abrir

**Do mais barato para o mais caro**

```fluxo
Telas em rotas com `loadComponent`
Imagens com `ngSrc`, na medida certa
Pedaços pesados da tela em `@defer`
Bibliotecas grandes trocadas ou adiadas
HTML pronto no servidor
```

Cada passo tem o seu artigo: [rotas sob demanda](/conceitos/carregamento-sob-demanda-no-angular), [imagens](/conceitos/imagens-no-angular), [@defer](/conceitos/defer-no-angular), [tamanho](/conceitos/tamanho-do-pacote-no-angular) e [SSR](/conceitos/ssr-no-angular).

## Se trava durante o uso

A [detecção de mudanças](/conceitos/deteccao-de-mudancas-no-angular) do Angular atual já visita pouca coisa. Quando trava, a causa costuma ser uma destas:

| Causa | Remédio |
| --- | --- |
| Função pesada chamada no template | Um [computed](/conceitos/computed-no-angular), que guarda o resultado |
| `track` por índice, ou por objeto refeito | `track` pelo [id](/conceitos/for-e-track-no-angular) |
| Milhares de linhas na tela | Paginar, ou [rolagem virtual](/conceitos/angular-cdk) |
| Uma busca a cada tecla | [`debounceTime`](/conceitos/operadores-do-rxjs) |
| Ouvir `scroll` e gravar um signal a cada pixel | `IntersectionObserver`, ou CSS |

A diferença do `computed` é fácil de ver:

```ts estoque.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-estoque',
  template: `
    <button (click)="cliques.set(cliques() + 1)">Cliques: {{ cliques() }}</button>
    <p>Função: {{ somar() }}</p>
    <p>Computed: {{ total() }}</p>
  `,
})
export class Estoque {
  readonly cliques = signal(0);
  readonly itens = signal([3, 4, 5]);
  contas = { funcao: 0, computed: 0 };

  protected somar() {
    this.contas.funcao++;
    return this.itens().reduce((a, b) => a + b, 0);
  }

  protected readonly total = computed(() => {
    this.contas.computed++;
    return this.itens().reduce((a, b) => a + b, 0);
  });
}
```

Clicar no botão não muda os itens. Mesmo assim, a função **refaz a soma** a cada clique. O `computed` somou uma vez só.

## Conta pesada fora da tela

O navegador tem **uma** linha de trabalho para desenhar a tela e rodar o seu código. Uma conta de dois segundos congela tudo por dois segundos. O **web worker** é um ajudante em outra linha:

```bash
ng generate web-worker relatorio
```

```ts relatorio.worker.ts
addEventListener('message', ({ data }: MessageEvent<number[]>) => {
  const total = data.reduce((a, b) => a + b, 0);
  postMessage(total);
});
```

```ts calcular.ts
export function calcular(valores: number[]): Promise<number> {
  const ajudante = new Worker(new URL('./relatorio.worker', import.meta.url));
  return new Promise<number>((resolve, reject) => {
    ajudante.onmessage = ({ data }: MessageEvent<number>) => resolve(data);
    ajudante.onerror = reject;
    ajudante.postMessage(valores);
  }).finally(() => ajudante.terminate());
}
```

O ajudante não enxerga a tela: só troca mensagens. E os dados são **copiados** na ida e na volta, então não compensa para conta pequena.

> [!atencao] Pare quando estiver bom
>
> Melhorar o que ninguém percebe custa clareza no código. Tenha uma meta, como “abrir em até 2,5 segundos num celular comum”, e pare ao chegar lá.
