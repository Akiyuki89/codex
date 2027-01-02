> [!definicao]
>
> **Pública**: a infraestrutura é da AWS e atende muitos clientes, cada um isolado. **Privada**: a infraestrutura atende uma empresa só. **Híbrida**: as duas ligadas, trabalhando juntas.

> [!analogia] Apartamento, casa e chácara
>
> Morar em **prédio** é dividir o terreno, o porteiro e a caixa-d'água. Ninguém entra no seu apartamento por causa disso. Uma **casa** é só sua, e o telhado que pinga também. Muita família tem **os dois**: o apartamento na cidade e a casa dos avós, com uma estrada no meio.

```animacao
apartamento-e-casa-aws
```

## Comparando

| | Pública (AWS) | Privada | Híbrida |
|---|---|---|---|
| De quem é a máquina | da AWS | sua ou alugada só para você | dos dois |
| Comprar antes | não | sim | uma parte |
| Crescer em minutos | sim | até o limite do que comprou | sim, no lado público |
| Exige equipe de datacenter | não | sim | sim |

## "Pública" assusta à toa

Pública quer dizer que **qualquer um pode contratar**, e não que qualquer um pode ver. Cada conta é isolada, e um bucket novo nasce fechado. Os vazamentos que saem no jornal são, quase sempre, de alguém que **abriu** uma porta. De quem é essa responsabilidade está em [o que a AWS cuida e o que você cuida](/conceitos/o-que-a-aws-cuida-e-o-que-voce-cuida).

## Por que ficar com os dois

```ramos
Por que a empresa ainda precisa do próprio prédio?
A lei ou um contrato exige que o dado fique ali -> Híbrida, com esses dados em casa
A máquina da fábrica não pode esperar a internet -> Híbrida, com processamento local
A mudança vai levar dois anos -> Híbrida por um tempo, com data para acabar
Ninguém sabe dizer -> Talvez não precise
```

As peças da AWS para isso:

- uma [VPN](/conceitos/aws-site-to-site-vpn) ou um [cabo dedicado](/conceitos/aws-direct-connect) fazem a estrada;
- o [Storage Gateway](/conceitos/tipos-de-storage-gateway) mostra o S3 como se fosse um disco do escritório;
- o [Outposts](/conceitos/outposts-wavelength-e-local-zones) é um armário da AWS **dentro do seu prédio**;
- o [Systems Manager](/conceitos/run-command-no-systems-manager) cuida de máquinas dos dois lados.

## E várias nuvens?

**Multicloud** é usar AWS e outra ao mesmo tempo. Acontece muito por acidente: a empresa comprou outra empresa. Como escolha, costuma dobrar o que a equipe precisa saber, e a estrada entre nuvens cobra por gigabyte. Faz sentido quando uma delas tem algo que a outra não tem, ou quando um contrato obriga. "Para não ficar preso" costuma ser um motivo mais fraco do que parece, e há [formas mais baratas](/conceitos/sair-da-aws-como-nao-ficar-preso).

> [!atencao] Híbrida sem prazo
>
> A migração para no meio: metade do sistema foi, metade ficou, e cada pedido do cliente atravessa a estrada cinco vezes. A empresa paga os dois lados e a lentidão. Migre **sistemas inteiros**, um por vez, e escreva a data em que o prédio antigo fecha.
