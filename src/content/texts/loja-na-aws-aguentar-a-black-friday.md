> [!definicao]
>
> No pico, a loja recebe 40 vezes o movimento normal **em poucos minutos**. A escala automática leva minutos para reagir. Preparar é deixar pronto antes, aliviar o ponto que trava e ter como dizer "espere um instante" sem cair.

> [!analogia] O portão do estádio
>
> O estádio não deixa 50 mil pessoas correrem juntas para a catraca. Há um **portão** antes, que abre aos poucos. Quem já passou circula à vontade. Na rua há fila, mas **ninguém** é esmagado. E as catracas extras foram montadas na véspera, e não com o povo na porta.

```animacao
portao-do-estadio-aws
```

## As camadas de alívio

**Cada camada segura uma parte**

```fluxo
CloudFront | imagens, arquivos e páginas iguais para todos: a maior parte
Sala de espera | dosa quem entra na parte pesada
Valkey | vitrine e busca, sem ir ao banco
Contêineres | já ligados desde a véspera
Aurora | só fica com quem está comprando
```

## O produto que todos querem

Com mil produtos vendendo um pouco, o banco divide bem o trabalho. Com **um** produto em promoção, todas as vendas disputam a **mesma linha** da tabela. Uma espera a outra terminar:

$$\text{vendas por segundo} \le \frac{1}{\text{duração da transação}}$$

Se a transação segura a linha por 5 milésimos de segundo, o teto é $1 \div 0{,}005 = 200$ vendas por segundo. Não adianta ter mais servidor.

A saída é dividir as 10 mil cestas em **dez linhas** de mil. Cada venda sorteia uma. Medido em um PostgreSQL, com 32 clientes e transações de 5 milissegundos:

```text saída
uma linha de estoque       156 vendas por segundo   espera média 204 ms
dez linhas de estoque     1623 vendas por segundo   espera média  19 ms
```

O número exato depende da máquina. A proporção é a lição: perto de dez vezes mais, porque são dez filas no lugar de uma. Quando a parte sorteada estiver vazia, tente as outras antes de dizer "esgotado".

## A sala de espera

```js infra/fila.js
import cf from "cloudfront";

const regras = cf.kvs();

// roda na borda, antes de qualquer servidor nosso
async function handler(event) {
  const pedido = event.request;
  const protegido = pedido.uri.startsWith("/api/") || pedido.uri === "/promocao";
  if (!protegido || pedido.cookies.passe) return pedido; // quem já entrou continua

  const porCento = Number(await regras.get("entrada_por_cento").catch(() => "100"));
  if (Math.random() * 100 < porCento) return pedido;

  return {
    statusCode: 503,
    statusDescription: "Service Unavailable",
    headers: { "retry-after": { value: "15" }, "cache-control": { value: "no-store" }, "content-type": { value: "text/html; charset=utf-8" } },
    body: "<meta http-equiv=refresh content=15><h1>A loja está cheia</h1><p>Você entra em instantes. Esta página se atualiza sozinha.</p>",
  };
}
```

Ela roda na borda, **antes** de qualquer servidor nosso. O valor `entrada_por_cento` fica em um cadastro do CloudFront e muda em segundos, sem publicar nada:

```bash deixar entrar 20 de cada 100
aws cloudfront-keyvaluestore put-key --kvs-arn "$CADASTRO" --key entrada_por_cento --value 20 --if-match "$ETAG"
```

```text 10.000 visitas em cada regulagem
entrada em 100%: de 10.000 visitas, entraram 10000
entrada em  20%: de 10.000 visitas, entraram 2030
entrada em   0%: de 10.000 visitas, entraram 0
já tinha o passe: entrou | foto da vitrine: entrou
```

O cookie `passe` é dado pela loja a quem entrou: quem está com o carrinho na mão **não volta** para a fila. Um visitante esperto pode inventar o cookie. Esta fila é organização, e não segurança: contra robôs, a defesa é o [WAF](/conceitos/aws-waf) com limite por endereço.

Ela também não respeita ordem de chegada: a cada 15 segundos há um novo sorteio. Para venda de ingressos, em que a ordem importa, existem serviços de fila virtual feitos para isso.

## O que preparar, e quando

| Quando | O quê |
|---|---|
| 6 semanas antes | teste de carga com 2 vezes o pico esperado; corrija o que travar; repita |
| 4 semanas | pedir aumento de limites: tarefas do Fargate, execuções da Lambda, envios do SES |
| 1 semana | congelar mudanças; só conserto entra |
| Véspera | subir o mínimo: 12 tarefas por serviço, Aurora com mínimo de 8 ACU |
| No dia | uma pessoa olha o painel, outra decide, e as duas têm o roteiro |
| Dia seguinte | voltar o mínimo ao normal. Ponha no calendário: isso se esquece |

Subir o mínimo do **Aurora** importa porque ele cresce mais rápido quando já está grande. Saindo de 1 ACU, levaria mais tempo para chegar a 32.

## Desligar o que não vende

Combine antes uma lista do que apagar se apertar: recomendações, avaliações, "quem viu também viu". Cada uma com uma chave que o plantão vira sem publicar. A loja fica mais feia e continua vendendo.

## Como ensaiar

O teste precisa imitar gente: 90% olhando, 9% no carrinho, 1% pagando, com pausas entre os cliques. Mil robôs batendo só na página inicial provam que o CloudFront funciona, e mais nada. Use produtos de teste e o ambiente de teste do provedor de pagamento. Avise a AWS e o provedor se o volume for grande, e leia a política de testes de carga antes.

A seguir, [custo e operação](/conceitos/loja-na-aws-custo-por-mes-e-operacao).

> [!atencao] Confiar só na escala automática
>
> Às 20h00 em ponto entram 50 mil pessoas. A métrica é medida a cada minuto, o alarme dispara, as tarefas nascem, passam na checagem: **três ou quatro minutos**. Nesse tempo, as poucas tarefas que existiam já caíram. Escala automática cuida de ondas. Para um muro, suba antes.
