> [!definicao]
>
> Há dois jeitos de mudar de tela. **`routerLink`** é um link no HTML, para quando a pessoa **clica para ir**. **`router.navigate()`** é uma ordem no código, para quando a ida **depende de algo**: salvou, entrou, desistiu.

> [!analogia] A escada e o alto-falante
>
> No shopping, a **escada rolante** está sempre ali: você vê, escolhe e sobe. Já o **alto-falante** diz “cliente da Marina, dirija-se ao caixa” quando a compra ficou pronta. O link é a escada; a navegação por código é o alto-falante.

```animacao
escada-e-alto-falante-angular
```

## Links

```ts menu.ts
import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-menu',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a routerLink="/pets" routerLinkActive="ativo" ariaCurrentWhenActive="page">Pets</a>
    <a [routerLink]="['/pets', id()]">Ficha</a>
    <a routerLink="/pets" [queryParams]="{ especie: 'gato' }" fragment="lista">Gatos</a>
  `,
})
export class Menu {
  protected readonly id = signal(7);
}
```

O roteador preenche o `href` de cada um:

```text Endereços gerados
/pets
/pets/7
/pets?especie=gato#lista
```

Como o `href` existe, funciona tudo o que um link faz: abrir em outra aba, copiar o endereço, usar o teclado.

A forma de **lista**, `['/pets', id()]`, evita montar texto na mão e já converte espaços e acentos.

## Marcar a página atual

**`routerLinkActive`** acrescenta uma classe quando o endereço combina. Ele aceita os filhos: em `/pets/7`, o link `/pets` também acende. Para exigir igualdade, junte `[routerLinkActiveOptions]="{ exact: true }"`, quase sempre necessário no link do início.

O **`ariaCurrentWhenActive="page"`** diz o mesmo a quem usa leitor de tela, que não vê a cor.

## Absoluto ou relativo

Estando em `/pets/7`:

| Escrita | Vai para |
| --- | --- |
| `/agenda` | `/agenda` |
| `exames` | `/pets/7/exames` |
| `../8` | `/pets/8` |

Com a barra, começa da raiz. Sem ela, parte da **rota em que o componente está**.

## Navegar por código

```ts novo-pet.ts
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Pets } from './pets';

@Component({
  selector: 'app-novo-pet',
  template: `<button (click)="salvar()">Salvar</button>`,
})
export class NovoPet {
  private readonly router = inject(Router);
  private readonly pets = inject(Pets);

  protected async salvar() {
    const id = await this.pets.criar('Pipoca');
    await this.router.navigate(['/pets', id], { replaceUrl: true });
  }
}
```

O **`replaceUrl`** troca o endereço atual no histórico em vez de somar um. Assim, o botão Voltar não devolve a pessoa a um formulário já enviado.

| Método | Recebe |
| --- | --- |
| `navigate(['/pets', 7])` | Uma lista de pedaços |
| `navigateByUrl('/pets/7?aba=exames')` | O endereço pronto |

Os dois devolvem uma Promise: `true` se foi, `false` se algo barrou.

> [!nao] `navigate(['exames'])` foi para a raiz
>
> No código, o caminho parte da **raiz**, mesmo sem a barra. Para partir da tela atual, passe `{ relativeTo: inject(ActivatedRoute) }`, guardado num campo.

## Botão ou link?

> [!sim] Vai para um endereço? É link
>
> Mesmo que o desenho pareça um botão.

> [!nao] `<button (click)="ir()">` só para trocar de tela
>
> Perde a nova aba, o endereço ao passar o mouse e o anúncio correto no leitor de tela.

> [!atencao] Saber o que está acontecendo
>
> `router.currentNavigation` é um signal: vale `null` quando está parado. Com ele, uma barra de progresso no topo cabe em uma linha: `@if (router.currentNavigation()) { … }`.
