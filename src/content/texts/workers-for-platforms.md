> [!definicao]
>
> O **Workers for Platforms** permite que a **sua plataforma** publique Workers escritos **pelos seus clientes**, aos milhares, sem que um enxergue o outro. É a peça por trás de criadores de site, lojas com scripts próprios e ferramentas em que uma IA escreve o aplicativo.

> [!analogia] A feira livre
>
> A prefeitura cede a rua, marca os quadrados no chão e fixa a hora de fechar. Cada feirante monta a **própria barraca**, com os próprios produtos. O fiscal na entrada aponta: "peixe é ali". Se uma barraca pega fogo, as outras seguem vendendo.

```animacao
feira-livre-cloudflare
```

## Quando faz sentido

```ramos
Quem escreve o código?
Só a sua equipe -> Workers comuns
Clientes ou uma IA, em aplicativos que ficam no ar -> Workers for Platforms
Uma IA, para rodar uma vez e jogar fora -> Sandboxes ou carga dinâmica
O cliente só muda cor e logotipo -> um banco com as preferências
```

## As peças

- **Dispatch namespace**: a rua da feira. Guarda os Workers de todos os clientes. A documentação pede **um** para produção, e não um por cliente.
- **Worker de cliente** (user Worker): a barraca.
- **Worker distribuidor** (dynamic dispatch): o fiscal. É seu, e todo pedido passa por ele.
- **Worker de saída** (outbound), opcional: vigia o que os clientes chamam na internet.

## O distribuidor

```js index.js
const PLANOS = {
  gratis: { cpuMs: 10, subRequests: 5 },
  pago: { cpuMs: 50, subRequests: 50 },
};
const clientes = { ana: "pago", beto: "gratis" }; // viria do KV ou do D1

export default {
  async fetch(pedido, env) {
    const nome = new URL(pedido.url).hostname.split(".")[0];
    const plano = clientes[nome];
    if (!plano) return new Response("Site não encontrado", { status: 404 });

    try {
      const app = env.APPS.get(nome, {}, { limits: PLANOS[plano] });
      const resposta = await app.fetch(pedido);
      const saida = new Response(resposta.body, resposta);
      saida.headers.set("x-plataforma", plano);
      return saida;
    } catch (erro) {
      if (erro.message.startsWith("Worker not found")) {
        return new Response("Este site ainda não foi publicado", { status: 404 });
      }
      console.error({ cliente: nome, erro: erro.message });
      return new Response("O site deste cliente falhou", { status: 500 });
    }
  },
};
```

O distribuidor faz o que o cliente não pode fazer sozinho: conferir o plano, impor limite e **não deixar** o erro de um virar tela feia para outro.

```js ana.js
export default { fetch: () => new Response("Doces da Ana: pudim hoje!") };
```

O namespace **não roda** no `wrangler dev`: a ferramenta avisa e pede a versão remota. Aqui, troquei-o por uma **imitação** com dois Workers locais. O distribuidor é o mesmo código acima; os limites de CPU não são testados.

```text imitação local do distribuidor
Doces da Ana: pudim hoje!  [200]
Este site ainda não foi publicado  [404]
Site não encontrado  [404]
```

Ana tem site no ar, Beto é cliente e ainda não publicou, e Carla não existe.

## Publicar o código do cliente

Sua plataforma recebe o texto do código e chama a API para gravar no namespace, com o nome do cliente. Para testes à mão, existe `wrangler deploy --dispatch-namespace producao`. O cliente nunca tem acesso à sua conta.

## O isolamento

Por padrão, os Workers de clientes rodam em **modo não confiável**: não dividem cache e não leem `request.cf`. Dê a cada um só os bindings dele. Um banco D1 por cliente é mais seguro que um banco com uma coluna `cliente` que alguém pode esquecer de filtrar.

> [!nao] Não passe a sua chave
>
> O código é de um estranho. Tudo o que você puser no `env` dele, ele lê e envia para onde quiser. Precisa oferecer um serviço com chave? Ponha um Worker seu no meio, por [service binding](/conceitos/service-bindings), e entregue só a função.

## Preço

Em dezembro de 2026, o plano custava **US$ 25 por mês**, com 20 milhões de pedidos, 60 milhões de ms de CPU e mil scripts. Depois: US$ 0,30 por milhão de pedidos, US$ 0,02 por milhão de ms e US$ 0,02 por script. A passagem do distribuidor para o cliente conta como **um** pedido só.

Para o cliente usar o domínio dele, junte com [SSL for SaaS](/conceitos/ssl-for-saas).

> [!atencao] Uma rua, muitas barracas
>
> Um namespace, um distribuidor seu na entrada, limite por plano e nada de segredo no `env` dos outros.
