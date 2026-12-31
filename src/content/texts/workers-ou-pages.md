> [!definicao]
>
> **Pages** e **Workers** são dois produtos da Cloudflare que publicam sites. O Pages nasceu para sites prontos em arquivos. O Workers nasceu para rodar código e, depois, **aprendeu a entregar arquivos também**. Em dezembro de 2026, a documentação manda começar projetos novos no **Workers**.

> [!analogia] O prédio antigo e o prédio novo
>
> A mesma construtora tem dois prédios. O antigo é bom, tem morador feliz e **manutenção em dia**. O novo tem tudo o que o antigo tem, mais garagem, elevador grande e gerador. Quem já mora no antigo não precisa sair correndo. Quem vai alugar hoje **escolhe o novo**.

```animacao
predio-novo-cloudflare
```

## A resposta curta

```ramos
Onde publicar?
Responda de cima para baixo
Vou começar um site hoje -> Workers
Tenho um site no Pages e está tudo bem -> fique e planeje a mudança com calma
Tenho um site no Pages e preciso de tarefa com horário -> hora de mudar
Achei um tutorial de Pages -> procure a versão para Workers
```

## O que muda entre os dois

| | Pages | Workers |
| --- | --- | --- |
| Entregar HTML, CSS e imagens | De graça e sem limite | De graça e sem limite |
| Rodar código | *Pages Functions*, na pasta `functions/` | O próprio Worker |
| Preço do código | Igual ao do Workers | [A tabela do Workers](/conceitos/limites-e-preco-dos-workers) |
| Publicar pelo Git | Sim | [Sim](/conceitos/deploy-pelo-git-na-cloudflare) |
| Endereço de teste por branch | Sim | [Sim, com variáveis e segredos próprios](/conceitos/preview-por-branch-na-cloudflare) |
| [Tarefas com horário](/conceitos/cron-em-workers) | Não | Sim |
| [Durable Objects](/conceitos/durable-objects) e [Workflows](/conceitos/cloudflare-workflows) | Só ligando a um Worker separado | Sim |
| [Contêineres](/conceitos/containers-na-cloudflare) | Não | Sim |
| [Logs guardados](/conceitos/logs-de-workers) | Só ao vivo | Sim |
| Domínio com o DNS **fora** da Cloudflare | Sim, em subdomínio | Não: o domínio precisa estar na sua conta |
| Adivinha se o site é de uma página só | Sim | Não: você escreve na configuração |
| Endereço de testes | `projeto.pages.dev` | `projeto.conta.workers.dev` |

## Site, API e tarefa no mesmo projeto

É isso que o Workers ganhou e que explica a recomendação. Um projeto pequeno, com três coisas dentro:

```html publico/index.html
<!doctype html>
<title>Feira da praça</title>
<h1>Feira da praça</h1>
```

```js index.js
export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/barracas") return Response.json({ barracas: 14 });
    return new Response("não achei\n", { status: 404 });
  },
  async scheduled(evento) {
    console.log("tarefa das 6h: conferir quem pagou a barraca");
  },
};
```

```json wrangler.jsonc
{
  "name": "feira",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "assets": { "directory": "./publico" },
  "triggers": { "crons": ["0 9 * * *"] }
}
```

Rodando no computador com o `wrangler dev`, que usa o mesmo motor da Cloudflare:

```text a página, a API e a tarefa
GET /
<h1>Feira da praça</h1>

GET /api/barracas
{"barracas":14}

chamando a tarefa na mão
tarefa das 6h: conferir quem pagou a barraca
```

A página saiu **sem rodar código**. Só a API e a tarefa acordaram o Worker. O horário `0 9` está em UTC, que são 6h em Brasília.

## Quanto custa

Os números são de **dezembro de 2026**.

| | Plano grátis | Plano pago do Workers |
| --- | --- | --- |
| Pedidos a arquivos | Sem limite, de graça | Sem limite, de graça |
| Pedidos ao código | 100 mil por dia | 10 milhões por mês nos US$ 5 |
| Arquivos por versão | 20 mil | 100 mil |
| Tamanho de cada arquivo | 25 MiB | 25 MiB |
| Montagem pelo Git no Workers | 3.000 minutos por mês | 6.000 minutos por mês |

No Pages, a conta do Git é feita em **quantidade de montagens**: 500 por mês no plano grátis.

## E o tutorial que eu estava seguindo

Muito material na internet ainda ensina Pages. Dá para traduzir de cabeça:

| No tutorial está | No Workers vira |
| --- | --- |
| `npx wrangler pages deploy dist` | `npx wrangler deploy` |
| `npx wrangler pages dev dist` | `npx wrangler dev` |
| `pages_build_output_dir` | `assets.directory` |
| pasta `functions/` | um arquivo `index.js` com `fetch` |
| `_headers` e `_redirects` | [os mesmos arquivos](/conceitos/redirects-e-headers-em-workers) |

> [!nao] O Pages não foi desligado
>
> Em dezembro de 2026, não há data de fim anunciada na documentação. O que existe é a orientação de começar no Workers e um guia de mudança. Site parado, que funciona, pode ficar onde está.

> [!atencao] Não abra dois projetos para um site só
>
> É comum ver o site no Pages e a API num Worker à parte. Aí aparecem dois endereços, dois deploys e o problema de CORS. No Workers, [os dois moram juntos](/conceitos/front-e-api-no-mesmo-worker).
