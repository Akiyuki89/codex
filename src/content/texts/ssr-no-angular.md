> [!definicao]
>
> **SSR** (*server-side rendering*) é rodar o Angular **no servidor** para montar o HTML pronto. A pessoa vê o conteúdo assim que a página chega, antes de o JavaScript rodar. Buscadores e prévias de link também.

> [!analogia] O prato pronto
>
> Sem SSR, o restaurante entrega em casa os ingredientes e a receita: você só come depois de cozinhar. Com SSR, chega o **prato montado**. A receita vem junto, para você mexer depois, mas dá para começar a comer agora.

```animacao
prato-pronto-angular
```

## Ligar

```bash
ng new clinica --ssr
ng add @angular/ssr
```

O primeiro é para projeto novo; o segundo, para um que já existe. Aparecem quatro arquivos:

| Arquivo | Papel |
| --- | --- |
| `main.server.ts` | A entrada do lado do servidor |
| `server.ts` | Um servidor [Express](/tecnologias/express), pronto para editar |
| `app.config.server.ts` | Configuração que só vale no servidor |
| `app.routes.server.ts` | [Como cada rota é montada](/conceitos/modos-de-renderizacao-no-angular) |

## A diferença, na prática

Este componente não tem nada de especial:

```ts agenda.ts
import { httpResource } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { ENDERECO_API } from './endereco-api';

@Component({
  selector: 'app-agenda',
  template: `
    <h1>Agenda de hoje</h1>
    @if (consultas.hasValue()) {
      <ul>
        @for (c of consultas.value(); track c.id) {
          <li>{{ c.hora }}: {{ c.pet }}</li>
        }
      </ul>
    } @else if (consultas.error()) {
      <p>A agenda não abriu.</p>
    } @else {
      <p>Buscando…</p>
    }
  `,
})
export class Agenda {
  private readonly api = inject(ENDERECO_API);
  protected readonly consultas = httpResource<{ id: number; hora: string; pet: string }[]>(
    () => `${this.api}/consultas`,
  );
}
```

```ts endereco-api.ts
import { InjectionToken } from '@angular/core';

export const ENDERECO_API = new InjectionToken('ENDERECO_API', {
  factory: () => 'http://127.0.0.1:4555',
});
```

O que o servidor respondeu, sem navegador nenhum:

```text curl, só o trecho do componente, sem os comentários do Angular
<h1>Agenda de hoje</h1><ul><li>9h: Pipoca</li><li>10h: Mingau</li></ul>
```

O Angular **esperou a busca terminar** antes de enviar. No servidor, use endereço completo: lá não existe “este site” para completar um `/api`.

## O pedido não se repete

Junto com o HTML, vai uma caixinha com as respostas das buscas. No navegador, o `HttpClient` a encontra e **não pede de novo**. Vale para `GET` sem cookie nem cabeçalho de autorização: dado de uma pessoa não entra nessa caixa.

**A mesma página, passo a passo**

```fluxo
O servidor busca as consultas
Ele monta o HTML e guarda a resposta na caixinha
O navegador mostra a página
O JavaScript chega e lê a caixinha
Nenhum pedido novo à API
```

## Os domínios permitidos

Na primeira vez em produção, muita gente vê isto:

```text Resposta 400
URL with hostname "127.0.0.1" is not allowed.
```

É uma **proteção**: sem ela, um pedido com o domínio falsificado faria o seu servidor buscar coisas em outro lugar. Diga quais são os seus, no `angular.json`, em `security`:

```json
{
  "security": { "allowedHosts": ["bichobom.example", "*.bichobom.example"] }
}
```

Ou na variável de ambiente `NG_ALLOWED_HOSTS`, separados por vírgula. Não use `*` para calar o erro.

## Vale para você?

> [!sim] Loja, blog, página de serviço
>
> O conteúdo é público, precisa aparecer em busca e abrir rápido.

> [!nao] Painel atrás de login
>
> Ninguém busca, e a pessoa abre uma vez por dia. O servidor extra é custo sem ganho.

> [!atencao] O preço
>
> O seu código passa a rodar em **dois lugares**, e no servidor não existe `window`. A [hidratação](/conceitos/hidratacao-no-angular) mostra como escrever para os dois.
