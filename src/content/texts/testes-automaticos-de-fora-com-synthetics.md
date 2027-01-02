> [!definicao]
>
> Os [alarmes](/conceitos/alarmes-do-cloudwatch) olham o sistema por dentro. Às 4h da manhã ninguém compra, nenhum erro aparece, e o site pode estar fora do ar há duas horas. O **CloudWatch Synthetics** roda um robô, chamado **canário**, que entra no site como um cliente faria e conta se conseguiu.

> [!analogia] O cliente oculto
>
> A rede de supermercados contrata uma pessoa para entrar na loja, pegar um carrinho, passar no caixa e anotar tudo. O gerente não fica sabendo qual cliente é. Ela vai às terças e também no domingo às 7h, quando a loja está vazia. Se o caixa não abriu, **ela descobre antes da fila**.

```animacao
cliente-oculto-aws
```

## De onde vem o nome

Mineiros levavam um canário para a mina. O pássaro sentia o gás antes das pessoas. O robô tem a mesma função: sofrer primeiro.

Por baixo, um canário é uma **função Lambda** com um navegador dentro, um horário marcado e um lugar no S3 para guardar as fotos da tela.

## O que ele confere

O pior teste é "a página inicial respondeu 200". Uma página de erro bonita também responde 200. Confira o **conteúdo** e siga o caminho do dinheiro. O miolo do teste é uma função comum, e dá para rodar no seu computador antes:

```js conferir.js
export async function conferir(base) {
  const ini = Date.now();
  const vitrine = await fetch(`${base}/cestas`);
  if (vitrine.status !== 200) throw new Error(`vitrine respondeu ${vitrine.status}`);

  const cestas = await vitrine.json();
  if (cestas.length === 0) throw new Error("vitrine vazia");
  if (cestas.some((c) => !(c.preco > 0))) throw new Error("cesta sem preço");

  const carrinho = await fetch(`${base}/carrinho`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-teste": "canario" },
    body: JSON.stringify({ cesta: cestas[0].id }),
  });
  if (carrinho.status !== 201) throw new Error(`carrinho respondeu ${carrinho.status}`);
  if (Date.now() - ini > 3000) throw new Error("demorou mais de 3 segundos");
}
```

```text contra três sites de mentira, no computador
site bom: passou
preço sumiu do banco: FALHOU, cesta sem preço
carrinho quebrado: FALHOU, carrinho respondeu 500
```

Nos três casos a página inicial responderia 200.

## Virar canário

No Synthetics, cada etapa ganha nome, tempo e foto:

```js canario.js
import { synthetics } from "@aws/synthetics-playwright";

export async function handler() {
  try {
    const navegador = await synthetics.launch();
    const pagina = await synthetics.getPage(await navegador.newContext());

    await synthetics.executeStep("abrir-vitrine", async () => {
      await pagina.goto("https://quitanda.example/", { waitUntil: "load" });
      await pagina.getByText("Cesta da semana").first().waitFor({ timeout: 5000 });
    });
    await synthetics.executeStep("por-no-carrinho", async () => {
      await pagina.getByRole("button", { name: "Comprar" }).first().click();
      await pagina.getByText("1 item no carrinho").waitFor({ timeout: 5000 });
    });
  } finally {
    await synthetics.close();
  }
}
```

Esse arquivo roda só dentro do serviço, com a biblioteca da AWS, e aqui não foi executado. Em janeiro de 2027 a versão do ambiente para Playwright é a `syn-nodejs-playwright-9.0`.

```hcl main.tf
resource "aws_synthetics_canary" "compra" {
  name                 = "compra"
  artifact_s3_location = "s3://quitanda-canarios/compra"
  execution_role_arn   = aws_iam_role.canario.arn
  handler              = "canario.handler"
  runtime_version      = "syn-nodejs-playwright-9.0"
  zip_file             = "canario.zip"
  start_canary         = true

  schedule { expression = "rate(5 minutes)" }
}

resource "aws_cloudwatch_metric_alarm" "compra" {
  alarm_name          = "loja-nao-vende"
  namespace           = "CloudWatchSynthetics"
  metric_name         = "SuccessPercent"
  dimensions          = { CanaryName = aws_synthetics_canary.compra.name }
  statistic           = "Average"
  period              = 300
  evaluation_periods  = 3
  datapoints_to_alarm = 2
  threshold           = 100
  comparison_operator = "LessThanThreshold"
  treat_missing_data  = "breaching"
  alarm_actions       = [aws_sns_topic.plantao.arn]
}
```

```text terraform validate
Success! The configuration is valid.
```

O `breaching` importa: se o canário **parar de rodar**, o alarme também toca.

## Sem navegador

Se você só precisa saber se uma API responde, há o modelo *multi checks*: até dez conferências de HTTP, DNS, certificado e porta em um arquivo JSON, sem escrever código. Ele cobra uma execução pelas dez.

## Quanto custa

Cada execução custa US$ 0,0022 em São Paulo, em janeiro de 2027. As cem primeiras do mês são grátis.

```py conta.py
for minutos in (1, 5, 15, 60):
    n = 30 * 24 * 60 // minutos
    print(f"a cada {minutos:>2} min: {n:>6} execuções  US$ {max(0, n - 100) * 0.0022:>6.2f}")
```

```text um canário, um mês
a cada  1 min:  43200 execuções  US$  94.82
a cada  5 min:   8640 execuções  US$  18.79
a cada 15 min:   2880 execuções  US$   6.12
a cada 60 min:    720 execuções  US$   1.36
```

Some a Lambda, os logs e as fotos no S3. De minuto em minuto, só as execuções já chegam perto de cem dólares. Cinco minutos atendem quase toda loja.

## De vários lugares

O canário pode rodar em várias regiões ao mesmo tempo, administrado de uma só. Serve para separar "o site caiu" de "a rota entre a Virgínia e São Paulo está ruim". Coloque pelo menos uma cópia **fora** da região do sistema: se São Paulo tiver problema, um canário que mora lá cai junto e não avisa.

```ramos
Quem deve fazer este teste?
Site público, caminho de compra -> Synthetics
Painel interno, dentro da VPC -> Synthetics ligado à VPC
Saber se a porta responde, sem mais nada -> Verificação de saúde do Route 53
Teste a cada mudança de código -> O seu CI, antes de publicar
```

> [!atencao] O pedido de mentira que vira verdade
>
> Um canário que termina a compra cria 288 pedidos por dia. Eles vão para o relatório de vendas, baixam o estoque e chegam ao galpão. Marque os pedidos de teste desde a entrada, como o `x-teste` do exemplo, ou pare um passo antes de pagar. E nunca deixe senha de cliente real dentro do código do robô.
