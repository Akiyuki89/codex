> [!definicao]
>
> As mensagens do Angular começam com um **código**, como `NG0201`. Cada um tem uma página em `angular.dev/errors`, com causa e conserto. Este artigo junta os que aparecem **toda semana**.

> [!analogia] Os buracos da rua
>
> Quem mora na rua desvia sem pensar. Quem chega fura o pneu no mesmo lugar em que **todos** já furaram. Este é o mapa que o vizinho desenha no guardanapo.

```animacao
buracos-da-rua-angular
```

## Do compilador

Aparecem no terminal e no editor, antes de a tela abrir.

| Mensagem | Quer dizer | Conserto |
| --- | --- | --- |
| `'app-x' is not a known element` (NG8001) | A tela usa um componente que não importou | Ponha a classe no `imports` |
| `Can't bind to 'y' since it isn't a known property` (NG8002) | O nome da entrada está errado, ou falta importar a diretiva | Confira o nome e o `imports` |
| `Object is possibly 'undefined'` | O dado pode não ter chegado | Envolva num [`@if`](/conceitos/if-no-angular), ou use `?.` |
| `Required input 'z' … must be specified` (NG8008) | Faltou uma entrada obrigatória | Passe a entrada na etiqueta |

## De execução

Aparecem no console do navegador.

| Código | Quer dizer | Conserto |
| --- | --- | --- |
| `NG0201` | Ninguém fornece esse serviço ou token | Falta `@Service()`, ou um [`provide…`](/conceitos/providers-no-angular) na configuração |
| `NG0203` | `inject()` chamado tarde demais | Chame no campo da classe, e não dentro do clique ou depois de um `await` |
| `NG0100` | Um valor mudou **enquanto** a tela era desenhada | Calcule com [`computed`](/conceitos/computed-no-angular) |
| `NG0950` | Uma entrada obrigatória foi lida no construtor | Leia num `computed`, ou no [ngOnInit](/conceitos/ciclo-de-vida-no-angular) |
| `NG0600` | Um signal foi alterado dentro de um `computed` ou do template | Mude no evento |

## Sem mensagem nenhuma

Estes são os piores, porque nada reclama.

> [!nao] O dado muda e a tela não
>
> O campo é comum. Sem [Zone.js](/conceitos/angular-sem-zonejs), só um **signal** avisa. O outro suspeito é a lista alterada por dentro, com `push`.

```ts parada.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-parada',
  template: `<p>{{ comum }} e {{ vigiado() }}</p>`,
})
export class Parada {
  comum = 0;
  readonly vigiado = signal(0);

  depois() {
    setTimeout(() => this.comum++, 10);
  }
}
```

Chame `depois()`, e a tela continua em `0 e 0` para sempre.

> [!nao] Aparece `[object Object]`
>
> Você mostrou o objeto. Mostre um campo dele, ou use `| json` para espiar.

> [!nao] Aparece `function` ou `() =>` na tela
>
> Faltaram os parênteses do signal: `{{ nome() }}`. O compilador também avisa.

> [!nao] O `subscribe` roda e nada acontece
>
> O pedido HTTP só sai [quando alguém assina](/conceitos/httpclient-no-angular). Um `get` sozinho não faz nada.

> [!nao] O clique em `Enviar` recarrega a página
>
> O `<form>` fez o papel de sempre. Use o [envio do formulário](/conceitos/envio-com-signal-forms) do Angular.

> [!nao] A rota existe e abre a página errada
>
> A ordem importa. O `**` precisa ser a **última**.

## Do ambiente

| Sintoma | Causa provável |
| --- | --- |
| Funciona no `ng serve`, dá 404 no ar ao recarregar | O servidor não [devolve o index](/conceitos/deploy-do-angular) |
| `window is not defined` | Código de navegador rodando no [servidor](/conceitos/hidratacao-no-angular) |
| Bloqueado por CORS | O servidor da API não autoriza o seu endereço. O conserto é **lá**, ou com um `proxy.conf.json` durante o desenvolvimento |
| Mudança não aparece de jeito nenhum | Cache da CLI: `ng cache clean`, e reinicie |

## Um método, para o que não está aqui

**Do sintoma à causa**

```fluxo
Ler a primeira mensagem inteira
Abrir a página do código do erro
Achar o seu arquivo na pilha
Reduzir ao menor exemplo que falha
Mudar uma coisa por vez
```

> [!atencao] O quarto passo resolve metade
>
> Ao recortar o problema para mostrar a alguém, você costuma achar a causa. Um componente vazio com três linhas diz mais que o projeto inteiro.
