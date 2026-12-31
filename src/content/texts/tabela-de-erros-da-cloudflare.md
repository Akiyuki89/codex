> [!definicao]
>
> As páginas de erro da Cloudflare mostram um **número**. Ele diz em que ponto do caminho o pedido parou. Procure com Ctrl+F e vá ao primeiro passo.

## Sou visitante, e agora?

```ramos
O que o visitante pode fazer?
Erro 52x ou 1033 -> esperar; o site está com problema
Erro 1015 -> parar de recarregar e esperar alguns minutos
Erro 1020 ou 1010 -> desligar VPN ou extensão; se continuar, mandar o Ray ID ao site
Desafio que nunca termina -> atualizar o navegador e liberar JavaScript
```

## De quem é a culpa?

| Família | Quem parou o pedido |
| --- | --- |
| **500, 502, 503, 504** com a cara do seu site | O seu servidor |
| **500, 502, 503, 504** com o nome da Cloudflare | A borda; veja o status |
| **520 a 526** | A conversa entre a borda e a origem |
| **530** | Vem junto de um 1xxx: leia o segundo número |
| **1000 a 1099** | DNS, regra ou configuração |
| **1100 em diante** | O Worker |

## 52x: o servidor

| Erro | O que houve | Primeiro passo |
| --- | --- | --- |
| **520** | Resposta vazia ou estranha | Log do programa na hora exata |
| **521** | Conexão recusada | O serviço está de pé? O firewall recusa? |
| **522** | Ninguém atendeu a tempo | Firewall barrando a Cloudflare, ou IP errado |
| **523** | Sem caminho até o IP | Conferir o IP; falar com a hospedagem |
| **524** | Conectou e demorou demais | Mandar o trabalho para uma [fila](/conceitos/cloudflare-queues) |
| **525** | A criptografia não fechou | A origem fala HTTPS na 443? |
| **526** | Certificado inválido, em Full (strict) | Renovar, ou corrigir o nome |

## 1xxx: DNS e configuração

| Erro | O que houve | Primeiro passo |
| --- | --- | --- |
| **1000** | O DNS aponta para a própria Cloudflare | Pôr o IP da origem |
| **1001** | O nome não leva a lugar nenhum | Conferir o destino do CNAME |
| **1003** | Abriram um IP da Cloudflare direto | Usar o nome do site |
| **1016** | O destino não existe no DNS | Corrigir ou apagar o registro |
| **1033** | O túnel está desligado | Ligar o [`cloudflared`](/conceitos/diagnosticar-o-tunnel) |
| **1034** | IP reservado no registro | Usar o IP do servidor |

## 1xxx: alguém barrou

| Erro | O que houve | O dono olha |
| --- | --- | --- |
| **1006, 1007, 1008, 1106** | IP banido | Eventos de segurança |
| **1010** | Não parece um navegador | Browser Integrity Check |
| **1015** | Pedidos demais | A regra de [limite](/conceitos/limite-de-pedidos-na-cloudflare) |
| **1020** | Uma regra negou | O [Ray ID nos eventos](/conceitos/ver-o-que-foi-bloqueado) |

## Workers

| Erro | O que houve | Primeiro passo |
| --- | --- | --- |
| **1027** | Acabaram os pedidos do dia, no Free | Esperar a virada (UTC) ou assinar |
| **1101** | O código quebrou | [`wrangler tail`](/conceitos/wrangler-tail) |
| **1102** | Passou do processador ou da memória | Fazer menos por pedido |

## Outros números que confundem

| Número | Onde aparece | Quer dizer |
| --- | --- | --- |
| **403** com desafio | Site | Turnstile ou WAF, e não o seu login |
| **413** | Envio de arquivo | Passou do tamanho do plano: 100 MB no Free e no Pro |
| **429** | API da Cloudflare | Passou de 1.200 pedidos em 5 minutos |
| **9422** | Images | Acabaram as transformações grátis do mês |
| **10000** | API e Wrangler | Token inválido ou sem permissão |

## O programa que lê o número

Para um sistema que consome APIs atrás da Cloudflare, vale separar o que adianta tentar de novo:

```js decide.mjs
const REPETE = new Set([429, 502, 503, 504, 520, 521, 522, 523, 524]);

export function decide(codigo, metodo, retryAfter) {
  if (codigo < 400) return "ok";
  if (!REPETE.has(codigo)) return "não repita; corrija";
  if (metodo !== "GET" && codigo !== 429) return "cuidado: pode ter sido feito";
  return `espere ${retryAfter ?? "um pouco, dobrando a cada vez"}${retryAfter ? " s" : ""} e repita`;
}

for (const [c, m, r] of [[522, "GET"], [429, "GET", 30], [524, "POST"], [526, "GET"], [403, "GET"]])
  console.log(c, m.padEnd(5), decide(c, m, r));
```

```text cinco respostas
522 GET   espere um pouco, dobrando a cada vez e repita
429 GET   espere 30 s e repita
524 POST  cuidado: pode ter sido feito
526 GET   não repita; corrija
403 GET   não repita; corrija
```

O terceiro caso é traiçoeiro. O 524 diz que a borda **cansou de esperar**; o servidor pode ter terminado a compra. Repetir um `POST` assim cobra duas vezes.

> [!nao] Trocar o número esconde o problema
>
> Uma [página de erro própria](/conceitos/paginas-de-erro-proprias) é gentil com o visitante. Mas mantenha o código e o Ray ID nela. Sem eles, o suporte não tem por onde começar.

> [!atencao] A dica de ouro
>
> Todo erro da borda traz `cf-ray` no cabeçalho. Se o erro **não** tem `cf-ray`, o pedido nem passou pela Cloudflare.
