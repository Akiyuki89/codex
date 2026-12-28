> [!definicao]
>
> **Parâmetros de busca** (*query params*) ficam depois do `?` no endereço: `/pets?especie=gato&pagina=2`. São **opcionais** e não mudam de rota. Servem para filtro, ordem, página e aba aberta.

> [!analogia] As observações do pedido
>
> O pedido é “um lanche”. As observações dizem “sem cebola, bem passado”. Sem elas, o lanche ainda existe. E se você **entregar a comanda** a um amigo, ele recebe o lanche do mesmo jeito que você pediu.

```animacao
observacoes-do-pedido-angular
```

## Por que no endereço

Se o filtro mora num signal comum, ele some quando a pessoa recarrega, volta ou manda o link para alguém. No endereço, tudo isso funciona **de graça**.

```ts pets.ts
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-pets',
  imports: [RouterLink],
  template: `
    <button (click)="filtrar('gato')">Gatos</button>
    <button (click)="filtrar(null)">Todos</button>
    <p>{{ titulo() }}, página {{ pagina() }}</p>
    <a [routerLink]="[]" [queryParams]="{ pagina: pagina() + 1 }" queryParamsHandling="merge">
      Próxima
    </a>
  `,
})
export class Pets {
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);

  readonly especie = input<string>();
  readonly pagina = input(1, { transform: (v: unknown) => numberAttribute(v, 1) });

  protected readonly titulo = computed(() => `Mostrando: ${this.especie() ?? 'todos'}`);

  protected filtrar(especie: string | null) {
    this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: { especie, pagina: null },
      queryParamsHandling: 'merge',
    });
  }
}
```

Com o [withComponentInputBinding](/conceitos/parametros-de-rota-no-angular) ligado, `especie` e `pagina` chegam como **entradas**. O componente não guarda o filtro em lugar nenhum: ele **pede uma mudança de endereço** e lê o resultado.

**O caminho do clique**

```fluxo
A pessoa clica em “Gatos”
O código navega para `?especie=gato`
O roteador atualiza a entrada `especie`
O `computed` recalcula, e a tela muda
```

É uma direção só. Não há dois lugares para ficarem diferentes.

## Os detalhes que importam

| Escrita | Efeito |
| --- | --- |
| `navigate([], …)` | Fica na mesma tela |
| `queryParamsHandling: 'merge'` | Mantém os outros parâmetros |
| `queryParams: { pagina: null }` | Tira a `pagina` do endereço |
| `replaceUrl: true` | Não cria um passo no botão Voltar |

> [!nao] Esquecer o `merge`
>
> Trocar de página apagaria o filtro. Sem essa opção, os parâmetros novos **substituem** todos.

> [!nao] Trocar o filtro e ficar na página 9
>
> O filtro novo talvez só tenha duas. Ao mudar o filtro, volte à primeira, como faz o `pagina: null`.

## Valor padrão

Sem `?especie`, a entrada recebe **`undefined`**. Num `input(1)` comum, isso cobriria o seu 1. Por isso o `transform` acima cuida do padrão: `numberAttribute(v, 1)` devolve 1 quando não há número.

## Junto de uma busca

Num campo de texto, combine com a [espera](/conceitos/busca-com-espera-no-angular): só navegue quando a pessoa parar de digitar, e com `replaceUrl: true`. Senão, cada letra vira um passo no botão Voltar.

## O que não vai para a URL

> [!sim] O que a pessoa gostaria de reencontrar
>
> Filtro, ordem, página, aba, texto da busca.

> [!nao] Dado sensível
>
> O endereço fica no histórico, nos registros do servidor e em quem estiver olhando a tela.

> [!nao] Estado passageiro
>
> Um menu aberto ou um formulário pela metade.

> [!atencao] Vários valores iguais
>
> `queryParams: { raca: ['poodle', 'pug'] }` vira `?raca=poodle&raca=pug`. Na entrada chega uma **lista**. Mas com um valor só chega um **texto**, então normalize no `transform`.
