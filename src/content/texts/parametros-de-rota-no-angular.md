> [!definicao]
>
> Um **parâmetro** é um pedaço do endereço que **varia**. Em `path: 'pets/:id'`, o `:id` aceita qualquer valor: `/pets/7`, `/pets/12`. Uma rota só atende todas as fichas.

> [!analogia] O número do apartamento
>
> O prédio tem um endereço, e o carteiro lê **o número da porta** para saber a quem entregar. A planta de todos os apartamentos é a mesma; muda **quem mora**. O `:id` é o número na porta.

```animacao
numero-do-apartamento-angular
```

## Declarar e receber

```ts app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { Ficha } from './ficha';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([{ path: 'pets/:id', component: Ficha }], withComponentInputBinding()),
  ],
};
```

O **`withComponentInputBinding()`** entrega os parâmetros como [entradas](/conceitos/input-no-angular) do componente, pelo **nome**:

```ts ficha.ts
import { httpResource } from '@angular/common/http';
import { Component, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-ficha',
  imports: [RouterLink],
  template: `
    @if (pet.hasValue()) {
      <h1>{{ pet.value().nome }}</h1>
    }
    <a [routerLink]="['/pets', id() + 1]">Próximo</a>
  `,
})
export class Ficha {
  readonly id = input.required({ transform: numberAttribute });
  protected readonly pet = httpResource<{ nome: string }>(() => `/api/pets/${this.id()}`);
}
```

O endereço é sempre **texto**. O `numberAttribute` transforma `'7'` em `7`; sem ele, `id() + 1` daria `'71'`.

> [!nao] Esquecer o `withComponentInputBinding()`
>
> O componente abre e quebra ao ler `id`: `NG0950`, entrada obrigatória sem valor. O nome trocado, como `:petId` na rota e `id` no componente, dá o mesmo erro.

## O componente é reaproveitado

De `/pets/7` para `/pets/8`, a rota é a mesma. O Angular **não destrói** a ficha: só troca o `id`. Isso é rápido, e tem uma consequência:

> [!sim] Ligar a busca ao signal
>
> O `httpResource` acima lê `id()` e busca de novo sozinho.

> [!nao] Buscar no `ngOnInit`
>
> Ele roda **uma vez**. Clicou em “Próximo”, o endereço muda, e a tela continua com o pet antigo.

## O outro jeito: ActivatedRoute

Em código existente, você verá o serviço **`ActivatedRoute`**:

```ts ficha-classica.ts
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Component({ selector: 'app-ficha-classica', template: `Pet {{ id() }}` })
export class FichaClassica {
  private readonly rota = inject(ActivatedRoute);
  protected readonly id = toSignal(this.rota.paramMap.pipe(map((p) => p.get('id'))));
}
```

| Leitura | Acompanha a mudança? |
| --- | --- |
| `input()` com o binding ligado | Sim |
| `rota.paramMap` | Sim, é um fluxo |
| `rota.snapshot.paramMap` | Não: é uma foto do momento |

O `snapshot` é a origem clássica do “só atualiza se eu recarregar”.

## O que mais chega como entrada

Com o binding ligado, três coisas viram entradas: os parâmetros do caminho, os [parâmetros de busca](/conceitos/filtros-na-url-com-angular), depois do `?`, e o que vier de `data` e `resolve`. Uma tela assim nem sabe que existe um roteador: num [teste](/conceitos/testar-componentes-no-angular), você só passa o `id`.

Desde a versão 22, uma tela filha também recebe os parâmetros das rotas **acima** dela.

> [!atencao] Confira o que veio
>
> O endereço é escrito por qualquer pessoa. `/pets/abc` vira `NaN` no `numberAttribute`. O servidor vai responder 404 ou 400, então trate o erro na tela.
