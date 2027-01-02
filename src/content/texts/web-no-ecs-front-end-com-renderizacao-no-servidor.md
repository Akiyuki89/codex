> [!definicao]
>
> O serviço **front** roda o Next.js. Quando alguém abre o site, ele busca as cestas na API, **monta o HTML** e manda a página pronta. O navegador já mostra preço e estoque antes de baixar qualquer JavaScript.

> [!analogia] O balconista que já traz pronto
>
> Em uma quitanda ruim, o cliente recebe uma **caixa vazia e um bilhete**: "vá buscar as frutas lá atrás". Na da Jandira, o balconista vai ao estoque, monta a cesta e entrega **cheia**. O cliente anda menos, e o estoque nunca vê a cara dele.

```animacao
balconista-traz-pronto-aws
```

## A página

```tsx app/page.tsx
import { Comprar } from "./comprar";

type Cesta = { id: number; nome: string; preco_centavos: number; estoque: number };

// a página é montada no servidor a cada visita
export const dynamic = "force-dynamic";

async function buscarCestas(): Promise<Cesta[]> {
  // http://api:8080 só existe dentro da rede: o navegador nunca vê este endereço
  const resposta = await fetch(`${process.env.API_URL}/api/cestas`, { signal: AbortSignal.timeout(2000) });
  if (!resposta.ok) throw new Error(`a API respondeu ${resposta.status}`);
  return resposta.json();
}

export default async function Pagina() {
  const cestas = await buscarCestas();
  return (
    <main>
      <h1>Cestas de hoje</h1>
      <ul>
        {cestas.map((c) => (
          <li key={c.id}>
            {c.nome}: R$ {(c.preco_centavos / 100).toFixed(2).replace(".", ",")}
            <Comprar cesta={c.id} acabou={c.estoque === 0} />
          </li>
        ))}
      </ul>
    </main>
  );
}
```

Três detalhes que só aparecem em produção:

- `API_URL` é `http://api:8080`, um nome que **só existe dentro da rede**, criado pelo [Service Connect](/conceitos/service-connect-e-descoberta-de-servicos-no-ecs).
- `AbortSignal.timeout(2000)`: se a API travar, a página desiste em 2 segundos. Sem isso, as visitas se empilham até o front cair junto.
- `force-dynamic`: a página tem estoque, e estoque de ontem não serve.

## O botão

Este pedaço roda no navegador e chama `/api/pedidos`, **no mesmo endereço do site**:

```tsx app/comprar.tsx, o essencial
async function comprar() {
  chave.current ??= crypto.randomUUID();
  setAviso("enviando…");
  const resposta = await fetch("/api/pedidos", {
    method: "POST",
    headers: { "content-type": "application/json", "idempotency-key": chave.current },
    body: JSON.stringify({ cesta, quantidade: 1 }),
  });
  const corpo = await resposta.json();
  if (resposta.ok) chave.current = null;
  setAviso(resposta.ok ? `pedido ${corpo.pedido}` : corpo.erro);
}
```

A `chave` é o que impede a cobrança dupla. Se a internet falhar e a pessoa clicar de novo, a mesma chave vai junto, e a API [reconhece o pedido repetido](/conceitos/web-no-ecs-back-end-no-ecs).

## A prova

Front e API rodando juntos, com um PostgreSQL de verdade atrás. O que o servidor manda ao navegador:

```html resposta
<h1>Cestas de hoje</h1><ul>
  <li>Cesta pequena: R$ 39,90<button>comprar</button> </li>
  <li>Cesta média: R$ 64,90<button>comprar</button> </li>
  <li>Cesta grande: R$ 99,90<button>comprar</button> </li>
</ul>
```

A lista já vem com nomes e preços. Agora a API é desligada, com o front ainda de pé:

```text Com a API fora do ar
GET /       → 500
GET /saude  → 200
```

A página falha, e mostra o aviso de `error.tsx`. A **saúde** continua boa, e isso é de propósito.

## A saúde não pergunta pelos outros

```ts app/saude/route.ts
// responde sem falar com a API: se a API cair, o front continua de pé
export const dynamic = "force-static";
export const GET = () => Response.json({ ok: true });
```

Se `/saude` consultasse a API, uma queda da API faria o balanceador declarar **todos os fronts** doentes e reiniciá-los sem parar. Um problema viraria dois. A checagem responde só a uma pergunta: *este contêiner está vivo?*

## A imagem

```dockerfile Dockerfile
FROM public.ecr.aws/docker/library/node:24-alpine AS pacotes
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM public.ecr.aws/docker/library/node:24-alpine AS montagem
WORKDIR /app
COPY --from=pacotes /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM public.ecr.aws/docker/library/node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=montagem /app/.next/standalone ./
COPY --from=montagem /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

- `output: "standalone"`, no `next.config.ts`, gera uma pasta só com o que o servidor usa. A imagem perde centenas de MB, e a tarefa nova fica pronta antes.
- A base vem de `public.ecr.aws`, e não do Docker Hub, que limita downloads anônimos. Um limite desses, no meio de um pico, impede a escala.
- `USER node`: o processo não é administrador dentro do contêiner.
- A montagem é em ARM, a mesma arquitetura do Fargate escolhido.

## A tarefa

```hcl ecs.tf, trecho da tarefa do front
resource "aws_ecs_task_definition" "front" {
  family                   = "quitanda-front"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 512
  memory                   = 1024
  execution_role_arn       = aws_iam_role.preparo.arn
  task_role_arn            = aws_iam_role.front.arn
  runtime_platform {
    cpu_architecture        = "ARM64"
    operating_system_family = "LINUX"
  }
  container_definitions = jsonencode([{
    name         = "front"
    image        = "${aws_ecr_repository.imagem["front"].repository_url}:${var.versao_front}"
    essential    = true
    stopTimeout  = 30
    portMappings = [{ name = "front", containerPort = 3000 }]
    environment = [
      { name = "API_URL", value = "http://api:8080" },
      { name = "HOSTNAME", value = "0.0.0.0" }
    ]
    # … registros, como na API
  }])
}
```

`HOSTNAME = 0.0.0.0` parece bobagem. Sem ela, o servidor do Next.js pode escutar só no nome do contêiner, e o balanceador não chega até ele. É uma tarde perdida por uma variável.

A seguir, [o back-end](/conceitos/web-no-ecs-back-end-no-ecs).

> [!atencao] Variável pública com segredo
>
> No Next.js, toda variável que começa com `NEXT_PUBLIC_` é **escrita dentro do JavaScript** que vai para o navegador. Chave de pagamento com esse prefixo está publicada. E ela é fixada na montagem da imagem: mudar no ECS não muda nada.
