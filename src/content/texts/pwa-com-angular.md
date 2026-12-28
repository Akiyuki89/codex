> [!definicao]
>
> Um **PWA** é um site que se **instala** como aplicativo e abre **sem internet**. Quem faz isso é o *service worker*, um ajudante que fica entre o site e a rede e responde com o que guardou.

> [!analogia] A lanterna a pilha
>
> A luz da casa vem da rua, e é melhor. Mas quem tem uma **lanterna na gaveta** não fica no escuro quando ela acaba. Só não adianta lembrar da pilha na hora do apagão: é preciso guardar **antes**.

```animacao
lanterna-a-pilha-angular
```

## Ligar

```bash
ng add @angular/pwa
```

| Aparece | Para quê |
| --- | --- |
| `manifest.webmanifest` | Nome, cor e ícones do aplicativo instalado |
| Pasta `icons` | Ícones do Angular: **troque pelos seus** |
| `ngsw-config.json` | O que guardar |
| `provideServiceWorker` | Liga o ajudante, só em produção |

Para ver funcionando, sirva o build. No `ng serve` comum, ele fica desligado de propósito:

```bash
ng build
npx http-server dist/clinica/browser -p 8080 -c-1
```

Abra, espere alguns segundos, corte a rede nas ferramentas do navegador e recarregue. O site abre.

## O que guardar

```json ngsw-config.json
{
  "index": "/index.html",
  "assetGroups": [
    {
      "name": "app",
      "installMode": "prefetch",
      "resources": { "files": ["/index.html", "/*.css", "/*.js"] }
    },
    {
      "name": "assets",
      "installMode": "lazy",
      "updateMode": "prefetch",
      "resources": { "files": ["/**/*.(svg|jpg|png|webp|avif|woff2)"] }
    }
  ],
  "dataGroups": [
    {
      "name": "agenda",
      "urls": ["/api/agenda"],
      "cacheConfig": { "strategy": "freshness", "maxSize": 20, "maxAge": "1d", "timeout": "3s" }
    }
  ]
}
```

- `prefetch` guarda **já**; `lazy` guarda quando alguém pedir.
- `assetGroups` é o site. `dataGroups` é o que vem da API.

Para os dados, há duas estratégias:

| `strategy` | Pergunta primeiro | Bom para |
| --- | --- | --- |
| `freshness` | À rede, e usa a cópia se demorar mais que o `timeout` | Agenda, saldo |
| `performance`, o padrão | À cópia, até ela vencer | Lista de raças, foto de perfil |

> [!nao] Guardar a resposta de quem está logado e esquecer dela no logout
>
> Num computador dividido, a próxima pessoa pode ver a agenda da anterior. Deixe dado pessoal fora do `dataGroups`, ou limpe no `sair`.

## A versão nova que não aparece

Você publica, abre o site e vê o **antigo**. Não é defeito: o ajudante entrega na hora o que tem, e baixa a novidade por trás, para a próxima abertura. Quem deixa a aba aberta por dias não vê nada. Por isso, avise:

```ts nova-versao.ts
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SwUpdate } from '@angular/service-worker';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-nova-versao',
  template: `
    <p role="status">
      @if (pronta()) {
        Há uma versão nova.
        <button type="button" (click)="recarregar()">Atualizar</button>
      }
    </p>
  `,
})
export class NovaVersao {
  protected readonly pronta = toSignal(
    inject(SwUpdate).versionUpdates.pipe(
      filter((aviso) => aviso.type === 'VERSION_READY'),
      map(() => true),
    ),
    { initialValue: false },
  );

  protected recarregar() {
    document.location.reload();
  }
}
```

> [!nao] Recarregar sozinho, sem perguntar
>
> A pessoa perde o formulário que estava preenchendo.

## Vale a pena?

> [!sim] Uso em campo, com sinal ruim
>
> Uma veterinária que atende na fazenda.

> [!sim] Uso diário
>
> O ícone na tela inicial e a abertura instantânea.

> [!nao] Site visitado uma vez
>
> Ninguém instala, e você ganhou uma camada de cache para explicar.

> [!atencao] Para desligar um dia
>
> Apagar o código **não** remove o ajudante de quem já o tem. Publique o `safety-worker.js`, que vem no pacote, no lugar do `ngsw-worker.js`: ele se desinstala sozinho.
