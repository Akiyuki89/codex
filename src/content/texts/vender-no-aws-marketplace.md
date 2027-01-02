> [!definicao]
>
> O **AWS Marketplace** é uma loja de programas dentro da AWS. Quem compra paga junto com a fatura da nuvem. Quem vende chega a empresas que já têm contrato com a AWS, e por isso pulam boa parte da burocracia de cadastrar um fornecedor.

> [!analogia] O quiosque no shopping
>
> A Jandira pode abrir uma loja na rua ou um **quiosque no shopping**. No shopping, o público já está lá e o estacionamento também. Em troca, ela paga uma **porcentagem**, segue as regras de vitrine e passa as vendas pelo sistema do shopping. E o shopping só aceita lojista com os documentos que ele reconhece.

```animacao
quiosque-no-shopping-aws
```

## Antes de tudo: quem pode vender

Para **produto pago**, a AWS exige que o vendedor seja residente, cidadão ou empresa de um dos países da lista oficial. Em janeiro de 2027, a lista traz Estados Unidos, União Europeia, Reino Unido, Índia, Japão, Colômbia e outros. **O Brasil não está nela.**

Empresas brasileiras que vendem ali costumam fazê-lo por uma empresa aberta em um país da lista. Isso tem custo e efeito em impostos, e é conversa para contador e advogado. Confira a lista antes de investir meses na integração, porque ela muda.

## Por que alguém compra por lá

- **Uma fatura só.** O setor de compras não cadastra fornecedor novo.
- **Contrato já aprovado.** Há um modelo padrão que muitas empresas aceitam.
- **Compromisso de gasto.** Quem prometeu gastar um valor com a AWS pode, em certos casos, abater compras feitas ali.

O terceiro motivo move vendas grandes. Para uma assinatura de vinte dólares, nenhum deles pesa: use um cartão comum.

## Quanto fica com a AWS

| Tipo de venda | Taxa |
|---|---|
| SaaS, oferta pública | 3% |
| Imagem de máquina ou contêiner, oferta pública | 20% |
| Oferta privada, até 1 milhão de dólares | 3% |
| Oferta privada, de 1 a 10 milhões | 2% |
| Oferta privada, acima disso, e renovações | 1,5% |

São os valores da página oficial em janeiro de 2027, e há adicionais por país e por revendedor. A **oferta privada** é um preço combinado com um cliente só.

## O caminho da compra

**Do botão ao primeiro acesso**

```fluxo
Assinar | a pessoa compra no Marketplace
Voltar ao seu site | o navegador dela chega com um código temporário
Trocar o código | o seu servidor chama ResolveCustomer
Identidade | você recebe a conta AWS e a licença de quem comprou
Cadastrar | a pessoa preenche nome e e-mail, e o processo começa
Cobrar o uso | de hora em hora, você envia quanto ela usou
```

O código chega em um `POST`, no campo `x-amzn-marketplace-token`. Ele é temporário: troque na hora, antes de mostrar o formulário.

```js retorno.mjs
import { MarketplaceMeteringClient, ResolveCustomerCommand } from "@aws-sdk/client-marketplace-metering";

const mkt = new MarketplaceMeteringClient({ region: "us-east-1" });

export async function retornoDoMarketplace(formulario) {
  const RegistrationToken = formulario.get("x-amzn-marketplace-token");
  if (!RegistrationToken) return { status: 400 };
  const r = await mkt.send(new ResolveCustomerCommand({ RegistrationToken }));
  return { status: 200, conta: r.CustomerAWSAccountId, licenca: r.LicenseArn };
}
```

Textos antigos guardam o campo `CustomerIdentifier`. Nas integrações novas ele **vem vazio**: use a conta e a licença.

## Enviar o uso

A chamada `BatchMeterUsage` aceita até 25 registros por vez. Duas regras evitam prejuízo:

- o uso precisa ser enviado em **menos de 24 horas**; depois disso, ele é recusado e você não recebe;
- repetir a mesma chamada, com os mesmos dados, não cobra de novo. Na dúvida, reenvie.

Guarde em uma tabela o que foi enviado, com a hora e a resposta. Alarme se passar de três horas sem um envio aceito.

## Saber quando muda

Assinatura nova, renovada ou encerrada chega como evento no **EventBridge**. Quem se cadastrou como vendedor depois de julho de 2026 usa só ele; o aviso antigo, por SNS, ficou para os demais. Ligue o evento de encerramento à suspensão do cliente, ou alguém vai usar de graça por meses.

## Vale para você?

```ramos
Quem é o seu cliente?
Empresas médias e grandes, que já usam AWS -> vale estudar
Pessoas e pequenos negócios -> cartão e boleto no seu site
Contrato de seis dígitos parado no setor de compras -> é o caso clássico
Você ainda não tem dez clientes -> venda primeiro
```

O código deste artigo segue a documentação e **não foi executado**: a chamada só responde a quem tem um produto cadastrado.

> [!atencao] O Marketplace não vende por você
>
> Muita empresa publica, espera e não recebe nenhuma visita. Ele funciona como **caixa registradora** para uma venda que já estava andando. Conte com ele para fechar mais rápido, e não para achar clientes.
