> [!definicao]
>
> Um **Worker** é um programa seu que roda **nos centros de dados da Cloudflare**. Chega um pedido, a sua função é chamada, ela devolve uma resposta. Não há servidor para instalar, ligar ou atualizar.

> [!analogia] O food truck da rede
>
> Uma lanchonete comum tem um endereço, e o cliente atravessa a cidade. A rede de food trucks tem **a mesma receita em centenas de esquinas**. Você cria a receita uma vez. Quem chega é atendido pelo caminhão mais perto, e ninguém precisa saber qual foi.

```animacao
food-truck-cloudflare
```

## O menor Worker possível

```js index.js
export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/ola") return new Response("Olá! Eu rodei na borda.\n");
    return new Response("Não achei essa página.\n", { status: 404 });
  },
};
```

O nome `fetch` é obrigatório: é ele que a Cloudflare chama quando chega um pedido. O resto é JavaScript comum.

As saídas deste módulo são do **`workerd`**, o mesmo motor de código aberto que a Cloudflare usa, rodando na nossa máquina com o `wrangler dev`. É uma **simulação local**, e nada foi publicado.

```text dois pedidos
Olá! Eu rodei na borda.
Não achei essa página.
(código 404)
```

## Onde ele entra no caminho

**A vida de um pedido**

```fluxo
A pessoa abre ola.exemplo.com.br
O pedido chega ao centro de dados mais próximo
A Cloudflare acha o Worker ligado a esse endereço
A função fetch roda
A resposta volta dali mesmo
```

O Worker pode responder sozinho. Pode também buscar algo em outro servidor, mudar e devolver. Os dois usos são comuns.

## Para que serve

| Uso | Exemplo |
| --- | --- |
| Site completo | Páginas e API no mesmo lugar |
| API | O [Hono](/conceitos/hono-em-workers) respondendo JSON |
| Porteiro | Conferir o login antes de chegar ao servidor antigo |
| Tradutor | [Mudar o HTML](/conceitos/htmlrewriter) que passa |
| Tarefa com hora marcada | [Cron](/conceitos/cron-em-workers) todo dia às 6h |
| IA | Chamar um modelo do [Workers AI](/conceitos/workers-ai) |

## Worker, servidor ou Lambda?

| | Servidor seu | Função na nuvem comum | Worker |
| --- | --- | --- | --- |
| Você cuida do sistema | Sim | Não | Não |
| Onde roda | Numa cidade | Numa região | Na rede inteira |
| Começa do zero em | Já está ligado | De décimos a segundos | Milésimos |
| Parado, custa | O mês inteiro | Nada | Nada |
| Guarda arquivos no disco | Sim | Só por instantes | Só por instantes |
| Roda qualquer programa | **Sim** | Quase tudo | JavaScript, Python, WebAssembly |

A última linha é a troca principal. Um programa antigo em PHP não vira Worker. Para isso existem os [Containers](/conceitos/containers-na-cloudflare).

## O que muda na sua cabeça

- **Nada fica guardado entre pedidos.** Uma variável pode sumir a qualquer momento. Guarde em [KV](/conceitos/workers-kv), [D1](/conceitos/d1-sql-na-borda) ou [R2](/conceitos/r2-da-cloudflare).
- **Não existe "a máquina".** O próximo pedido pode cair em outro país.
- **O tempo de processamento é curto.** Esperar por um banco não conta; fazer contas pesadas conta.

```ramos
Um Worker resolve o meu caso?
Pense no que o programa precisa fazer
Responder páginas e APIs -> sim
Rodar uma tarefa curta de hora em hora -> sim
Converter um vídeo de uma hora -> não, use Stream ou Containers
Rodar um programa que já existe em Java -> não, use Containers
```

> [!nao] Worker da Cloudflare e web worker
>
> O navegador tem uma coisa chamada *web worker*, que roda código em segundo plano na página. O nome é parecido porque os dois seguem os mesmos padrões da web, mas o da Cloudflare roda **no servidor**.

> [!atencao] Perto do cliente, longe do banco
>
> Um Worker em Lisboa que faz dez consultas a um banco em São Paulo cruza o oceano dez vezes. Se o seu banco está num lugar só, leia sobre [Smart Placement](/conceitos/smart-placement) antes de concluir que "a borda é lenta".
