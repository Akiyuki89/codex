> [!definicao]
>
> Um **guard** (guarda) é uma função que o roteador chama **antes** de abrir uma tela, ou antes de sair dela. Ela responde **sim**, **não** ou **vá para outro endereço**.

> [!analogia] A catraca do metrô
>
> Você encosta o cartão: a catraca **gira**, **trava** ou te manda para a bilheteria. Ela decide **antes** de você entrar na plataforma. Mas não é ela que vigia o trem: quem quiser pular, pula. Por isso o servidor também confere.

```animacao
catraca-do-metro-angular
```

## Só entra quem fez login

```bash
ng generate guard logado
```

```ts logado-guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Sessao } from './sessao';

export const logadoGuard: CanActivateFn = (_, destino) => {
  if (inject(Sessao).pessoa()) return true;
  return inject(Router).createUrlTree(['/entrar'], { queryParams: { voltar: destino.url } });
};
```

```ts app.routes.ts
import { Routes } from '@angular/router';
import { Agenda } from './agenda';
import { Entrar } from './entrar';
import { logadoGuard } from './logado-guard';
import { salvarGuard } from './salvar-guard';

export const routes: Routes = [
  { path: 'entrar', component: Entrar },
  { path: 'agenda', component: Agenda, canActivate: [logadoGuard], canDeactivate: [salvarGuard] },
];
```

Quem não entrou vai para `/entrar?voltar=%2Fagenda`. Depois do login, você usa o `voltar` para levar a pessoa aonde ela queria.

> [!nao] Chamar `router.navigate()` e devolver `false`
>
> São duas navegações brigando. **Devolva** o endereço, com `createUrlTree`, e o roteador faz uma só.

## Os quatro tipos

| Guard | Pergunta | Se disser não |
| --- | --- | --- |
| `canActivate` | Pode abrir esta tela? | Fica onde está |
| `canActivateChild` | Pode abrir alguma filha? | Fica onde está |
| `canMatch` | Esta rota **existe** para você? | Tenta a **próxima** rota da lista |
| `canDeactivate` | Pode sair? | Fica onde está |

## canMatch: a rota some

Com `canMatch`, o roteador nem baixa o código da tela. E dá para ter **duas telas no mesmo endereço**:

```ts paineis.ts
import { inject } from '@angular/core';
import { CanMatchFn, Routes } from '@angular/router';
import { Agenda } from './agenda';
import { Entrar } from './entrar';
import { Sessao } from './sessao';

const veterinaria: CanMatchFn = () => inject(Sessao).pessoa()?.papel === 'veterinaria';

export const paineis: Routes = [
  { path: 'painel', component: Agenda, canMatch: [veterinaria] },
  { path: 'painel', component: Entrar },
];
```

## Avisar antes de perder o texto

O guard de saída recebe o **componente**. O combinado é uma interface:

```ts salvar-guard.ts
import { CanDeactivateFn } from '@angular/router';

export interface PodePerder {
  temMudancas(): boolean;
}

export const salvarGuard: CanDeactivateFn<PodePerder> = (tela) =>
  !tela.temMudancas() || confirm('Sair sem salvar?');
```

> [!nao] Achar que isso cobre tudo
>
> Fechar a aba ou recarregar não passa pelo roteador. Para esses casos, o navegador tem o evento `beforeunload`.

## Perguntar ao servidor

Um guard pode devolver uma Promise ou um Observable, e o roteador **espera**. A tela antiga fica parada nesse meio tempo, então guarde a resposta na sessão em vez de perguntar a cada clique.

Vários guards numa rota começam **ao mesmo tempo**. Todos precisam dizer sim, e vale o primeiro “não” na ordem da lista. Por isso um guard não pode contar com o trabalho do anterior.

## A regra que não se negocia

> [!nao] Guard como segurança
>
> Todo o código do navegador está nas mãos de quem visita. O guard evita uma tela sem sentido, e só. **O servidor precisa conferir** a permissão em cada pedido.

> [!atencao] Classes antigas
>
> Você verá guards como classes com `implements CanActivate`. As funções as substituíram. E o `canLoad` está obsoleto: use `canMatch`.
