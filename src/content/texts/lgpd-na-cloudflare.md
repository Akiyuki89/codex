> [!definicao]
>
> Quando o seu site passa pela Cloudflare, ela **trata dados pessoais por você**: no mínimo, o endereço IP de cada visitante. Pela LGPD, você é o **controlador**, quem decide o motivo. A Cloudflare, nessa parte, é a **operadora**, quem executa. As duas têm deveres, e a pessoa vai procurar **você**.

> [!analogia] A gráfica dos convites
>
> Você manda a lista de convidados para a gráfica imprimir. Ela vê nomes e endereços, e só pode usar para **imprimir os seus convites**. Se a lista vazar, o convidado reclama com quem o convidou. Por isso você escolhe bem a gráfica, combina por escrito e **não manda o que ela não precisa**.

```animacao
grafica-dos-convites-cloudflare
```

> [!nao] Este texto não é parecer jurídico
>
> Ele explica a parte técnica, em dezembro de 2026. A base legal, o contrato e a política de privacidade precisam de alguém da área.

## O inventário

Comece listando que dado passa por onde:

| Onde | Dado pessoal que pode aparecer | O que fazer |
| --- | --- | --- |
| Rede e WAF | IP, navegador | dizer na política |
| [Logs de Workers](/conceitos/logs-de-workers) | o que o **seu código** escrever | não escrever dado pessoal |
| [Logpush](/conceitos/logpush) | IP, endereço completo, cookies | escolher poucos campos |
| D1, KV, R2 | tudo o que você guardar | prazo e acesso |
| [Workers AI](/conceitos/workers-ai) e IA de fora | o texto da conversa | avisar e reduzir |
| Turnstile e robôs | sinais do navegador | dizer na política |

## Cookies que a Cloudflare põe

Alguns aparecem sem você pedir, conforme o que está ligado. A documentação os chama de estritamente necessários e recomenda **contar ao visitante**:

- `__cf_bm`: distingue pessoa de robô; vence após 30 minutos parado;
- `cf_clearance`: lembra que a pessoa passou no desafio;
- `__cflb`: mantém no mesmo servidor, no balanceamento;
- `__cfwaitingroom`: guarda o lugar na fila.

Ponha na lista de cookies do site só os que você realmente usa.

## O dado sai do Brasil?

Provavelmente sim, em parte. A rede atende de muitos países, e dados de uso podem ir para os Estados Unidos, segundo a própria documentação. A LGPD **permite** transferência internacional, com regras e contrato. O contrato de tratamento de dados (DPA) da Cloudflare e a página dela sobre a lei brasileira, no Trust Hub, são os documentos a mostrar ao seu jurídico.

Em dezembro de 2026, escolher **onde** guardar tinha estas opções:

- D1 e Durable Objects: jurisdição **União Europeia**, **Estados Unidos** ou FedRAMP. **Não havia uma do Brasil**;
- a **Data Localization Suite**, que limita onde o tráfego é aberto e os registros ficam, era um adicional do plano Enterprise.

Se o contrato exige dado **só no Brasil**, guarde o banco num provedor com região aqui e deixe a Cloudflare na frente.

## Guardar menos

A melhor proteção é não ter o dado. Dois truques para os seus registros. Primeiro, **cortar o IP**. Segundo, trocar a pessoa por um **código** que só você consegue refazer:

```js index.js
const cortaIp = (ip) =>
  ip.includes(":") ? ip.split(":").slice(0, 3).join(":") + "::" : ip.replace(/\.\d+$/, ".0");

async function codigo(texto, segredo) {
  const enc = new TextEncoder();
  const chave = await crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const assinado = await crypto.subtle.sign("HMAC", chave, enc.encode(texto));
  return new Uint8Array(assinado).slice(0, 6).toHex();
}

export default {
  async fetch(pedido, env) {
    const { email } = await pedido.json();
    const ip = pedido.headers.get("x-ip-de-teste"); // no ar: cf-connecting-ip
    const mes = "2026-12"; // no ar: o mês atual
    console.log(JSON.stringify({
      evento: "compra",
      cliente: await codigo(email, env.SEGREDO + mes),
      rede: cortaIp(ip),
    }));
    return new Response("ok");
  },
};
```

```text simulação local: o que fica no registro
{"evento":"compra","cliente":"0341d8a9f792","rede":"203.0.113.0"}
{"evento":"compra","cliente":"77eab02d2196","rede":"2001:db8:12::"}
{"evento":"compra","cliente":"0341d8a9f792","rede":"198.51.100.0"}
```

Dá para ver que **a mesma cliente** comprou duas vezes, sem o e-mail dela no registro. O mês na conta faz o código mudar em janeiro.

Cuidado com a palavra "anônimo": quem tem o segredo ainda consegue ligar o código à pessoa. Pela LGPD, isso é **pseudônimo**, e continua sendo dado pessoal. O risco cai, e o dever permanece.

## Atender um pedido

Uma pessoa pode pedir para ver, corrigir ou apagar os dados dela. Teste o caminho antes:

**Apagar uma pessoa de verdade**

```fluxo
Ache os dados dela: banco, arquivos, KV, filas, vetores
Apague ou anonimize no banco
Apague as fotos no R2 e limpe o cache do endereço
Confira prazos dos logs e das cópias de segurança
Registre que foi feito, sem guardar o dado de novo
```

O cache é o esquecido da lista. A foto apagada do bucket pode seguir na borda até vencer. Use a [limpeza por endereço](/conceitos/limpar-o-cache-da-cloudflare).

## Se algo vazar

A [auditoria](/conceitos/auditoria-na-cloudflare) mostra quem mexeu na conta. Guarde o que aconteceu, com horários, e chame o jurídico **no mesmo dia**: há prazo para comunicar a autoridade e as pessoas.

> [!atencao] Menos dado, menos risco
>
> Liste o que passa, corte o que não usa, dê prazo ao que fica e conte a verdade na política.
