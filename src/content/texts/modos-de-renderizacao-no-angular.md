> [!definicao]
>
> Com SSR ligado, cada rota escolhe **quando** o HTML nasce: no **build**, a **cada visita** ou só **no navegador**. O arquivo `app.routes.server.ts` guarda essa escolha.

> [!analogia] O pão
>
> Pão de forma: feito **ontem**, igual para todos, é só pegar na prateleira. Pão na chapa: feito **na hora**, do seu jeito, e você espera um pouco. Mistura para bolo: você leva e **faz em casa**. A padaria vende os três, e cada um serve para uma fome.

```animacao
tres-tipos-de-pao-angular
```

## Os três modos

```ts app.routes.server.ts
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: 'servicos/:nome',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => [{ nome: 'banho' }, { nome: 'vacina' }],
  },
  { path: 'conta', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
```

| Modo | O HTML nasce | Bom para |
| --- | --- | --- |
| `Prerender` | No `ng build` | Início, artigo, página de serviço |
| `Server` | A cada visita | Agenda do dia, busca, preço que muda |
| `Client` | No navegador | Área logada, painel |

As rotas são as mesmas do `app.routes.ts`. Aqui você só diz o **modo**. Um projeto novo com SSR começa com tudo em `Prerender`.

## O que o build produz

```text Fim do ng build
Prerendered 3 static routes.
```

```arvore
dist/clinica/
  browser/
    index.html
    index.csr.html
    servicos/
      banho/
        index.html
      vacina/
        index.html
  server/
    server.mjs
```

Os três `index.html` já têm o conteúdo. O `index.csr.html` é a casca vazia que as rotas `Client` recebem.

## Rota com parâmetro

O build não adivinha quais serviços existem. O **`getPrerenderParams`** entrega a lista, que pode vir de um banco ou de uma API. Dentro dele, o `inject` só vale **antes** do primeiro `await`.

E se alguém abrir `/servicos/raio-x`, que não estava na lista? O `fallback` decide:

| `fallback` | O que acontece |
| --- | --- |
| `PrerenderFallback.Server`, o padrão | O servidor monta na hora |
| `PrerenderFallback.Client` | O navegador monta |
| `PrerenderFallback.None` | O Angular não atende |

## Conferindo no ar

```bash
NG_ALLOWED_HOSTS=localhost node dist/clinica/server/server.mjs
```

| Pedido, no projeto de exemplo | Veio | Tamanho do HTML |
| --- | --- | --- |
| `/` | Pronto, do build | 1719 bytes |
| `/agenda` | Montado na hora | 2216 bytes |
| `/conta` | Só a casca, sem `<h1>` | 502 bytes |
| `/nada` | Resposta 404 | 143 bytes |

O 404 de verdade é um ganho do SSR. Numa aplicação só de navegador, o endereço errado responde 200, e o buscador guarda uma página que não existe.

## Sem servidor nenhum

Se nenhuma rota precisa de `Server`, troque no `angular.json`:

```json
{ "outputMode": "static" }
```

O build entrega só a pasta `browser`, e qualquer [hospedagem de arquivos](/conceitos/deploy-do-angular) serve.

## Erros comuns

> [!nao] `Prerender` em página com dado que muda
>
> O preço fica congelado no dia do build. Publique de novo a cada mudança, ou use `Server`.

> [!nao] `Prerender` em página de pessoa logada
>
> No build não existe “quem está logado”. Use `Client`.

> [!nao] Dez mil páginas no build
>
> O `ng build` passa a demorar muito. Gere as mais visitadas e deixe o resto para o `fallback`.

> [!atencao] Cabeçalho por rota
>
> Cada item aceita `headers` e `status`. Um `Cache-Control` numa rota `Server` deixa a rede de entrega guardar a página por alguns minutos, e o servidor descansa.
