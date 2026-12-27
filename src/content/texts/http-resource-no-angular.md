> [!definicao]
>
> **`httpResource`** é o [resource](/conceitos/resource-no-angular) já ligado ao [HttpClient](/conceitos/httpclient-no-angular). Você passa uma **função que devolve o endereço**, e recebe o valor, o erro e o carregamento em signals.

> [!analogia] O GPS que recalcula
>
> Você digita o destino, e ele traça a rota. Virou numa rua diferente? Ele **recalcula sozinho** e joga fora a rota antiga. Você não aperta nada: só muda o caminho, e o mapa acompanha.

```animacao
gps-que-recalcula-angular
```

## Uma lista com filtro

```ts agenda.ts
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Consulta {
  id: number;
  pet: string;
}

@Component({
  selector: 'app-agenda',
  template: `
    <button (click)="dia.set('amanha')">Amanhã</button>

    @if (consultas.error()) {
      <p role="alert">A agenda não abriu.</p>
      <button (click)="consultas.reload()">Tentar de novo</button>
    } @else {
      @for (c of consultas.value(); track c.id) {
        <p>{{ c.pet }}</p>
      } @empty {
        <p>{{ consultas.isLoading() ? 'Abrindo a agenda…' : 'Dia livre.' }}</p>
      }
    }
  `,
})
export class Agenda {
  protected readonly dia = signal('hoje');
  protected readonly consultas = httpResource<Consulta[]>(() => `/api/consultas?dia=${this.dia()}`, {
    defaultValue: [],
  });
}
```

O clique troca o signal. O endereço depende dele, então a busca nova sai **sozinha**. O teste do erro vem primeiro, porque ler `value()` num erro lança uma exceção.

> [!nao] Passar o endereço pronto
>
> `httpResource('/api/pets')` não compila: ele pede uma **função**. É ela que o Angular observa para saber quando buscar de novo.

## Mais que o endereço

Quando precisar de parâmetros ou cabeçalhos, devolva um objeto. E devolva **`undefined`** para não buscar nada:

```ts exames.ts
import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-exames',
  template: `
    @if (exames.hasValue()) {
      {{ exames.value().length }} exames
    }
  `,
})
export class Exames {
  readonly pet = input<number>();
  readonly pagina = input(1);

  protected readonly exames = httpResource<string[]>(() => {
    const pet = this.pet();
    if (!pet) return undefined;
    return { url: `/api/pets/${pet}/exames`, params: { pagina: this.pagina() } };
  });
}
```

## Conferir o que chegou

A opção **`parse`** recebe a resposta crua e devolve o valor final. O tipo sai dela:

```ts peso.ts
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

function lerPeso(cru: unknown): number {
  if (typeof cru === 'object' && cru && 'kg' in cru && typeof cru.kg === 'number') return cru.kg;
  throw new Error('A balança respondeu algo estranho.');
}

@Component({ selector: 'app-peso', template: `{{ peso.error()?.message ?? peso.value() }}` })
export class Peso {
  protected readonly peso = httpResource(() => '/api/balanca', { parse: lerPeso });
}
```

Com uma biblioteca como o Zod, passa-se `parse: esquema.parse`, sem escrever a função à mão.

> [!nao] O `peso.value()` ali não quebra?
>
> Não, porque o `??` só lê o valor quando **não há** erro.

## Qual dos três

| | Melhor para |
| --- | --- |
| `httpResource` | **Ler** da API para mostrar na tela |
| `resource` | Ler de outra fonte que devolva Promise |
| `HttpClient` | **Gravar**, e quando você precisa do fluxo RxJS |

Os três passam pelos mesmos [interceptadores](/conceitos/interceptadores-no-angular), menos o `resource` com `fetch`, que vai por fora.

## Outros formatos

`httpResource.text`, `httpResource.blob` e `httpResource.arrayBuffer` leem texto e arquivos. Os signals `headers()` e `statusCode()` contam o resto da resposta.

> [!atencao] Ele não espera
>
> O `HttpClient` só sai com `subscribe`. O `httpResource` sai assim que o componente nasce. Num componente que fica escondido atrás de um clique, pense se ele já deveria existir.
