> [!definicao]
>
> O **AWS Support** é a assistência técnica. Toda conta tem o plano gratuito. Os pagos dão acesso a **engenheiros** e prazos de resposta menores.

> [!analogia] O contrato do freezer
>
> O freezer da quitanda veio com **garantia**: troca de peça com defeito, e mais nada. A Jandira paga também um **contrato de manutenção**, porque, se ele parar em pleno sábado, ela precisa de alguém em uma hora, e não na terça. Para a batedeira de casa, a garantia basta.

```animacao
contrato-do-freezer-aws
```

## Os planos

Os nomes mudaram. Textos antigos falam em *Developer* e *Business*; em janeiro de 2027, a página oficial lista:

| Plano | Para quem | O que acrescenta |
|---|---|---|
| **Basic** | todos, sem custo | conta, fatura, aumento de limite, documentação, fórum |
| **Business Support+** | sistemas com cliente usando | engenheiros a qualquer hora, [Trusted Advisor](/conceitos/recomendacoes-do-trusted-advisor) completo |
| **Enterprise Support** | sistemas de que o negócio depende | um contato dedicado que conhece a sua arquitetura |
| **Unified Operations** | operações que não podem parar | o nível mais alto de acompanhamento |

O preço é um valor mínimo ou uma porcentagem do gasto, **o que for maior**. Confira na página de preços antes de contratar, porque a porcentagem pesa quando a conta cresce.

```ramos
Preciso pagar suporte?
Estou estudando -> Não, o Basic serve
Tenho cliente e perco dinheiro se parar -> Business Support+ na conta de produção
Várias contas, equipe grande, sistema crítico -> Enterprise, por organização
```

Dá para assinar **um mês** na véspera de uma migração e cancelar depois.

## Gravidade

Ao abrir um chamado, você escolhe a gravidade. Quanto mais alta, mais rápida a primeira resposta:

| Gravidade | Use quando |
|---|---|
| Orientação geral | dúvida, sem pressa |
| Sistema prejudicado | funciona mal, há um contorno |
| Produção prejudicada | cliente sentindo |
| Produção parada | ninguém consegue comprar |

Marcar tudo como "produção parada" queima a sua palavra quando for verdade.

## Um chamado que anda

```text Modelo de chamado
O que acontece: 12% dos pedidos à fila quitanda-pedidos voltam com erro 503
Desde quando: 2027-01-02 14:10 UTC, sem publicação nossa nas últimas 48 h
Onde: conta 123456789012, sa-east-1, SQS
Identificadores: RequestId de três falhas, com horário
O que já testamos: outra função, outra fila (funciona), cota em 30%
O que precisamos: saber se há limite do nosso lado ou problema do serviço
```

O **RequestId** vem em toda resposta da AWS, inclusive nos erros. É o número do protocolo: com ele, o engenheiro acha o seu pedido entre bilhões. Grave-o no log do seu sistema.

## Sem plano pago

- **AWS re:Post**: fórum oficial, com respostas de funcionários e da comunidade.
- **AWS Health Dashboard**: mostra se [o problema é da AWS](/conceitos/avisos-que-afetam-a-sua-conta-na-aws).
- **Documentação**: cada serviço tem uma página *Troubleshooting*, que pouca gente abre.

> [!atencao] Contratar no meio do incêndio
>
> Dá para assinar o plano durante uma queda, e muita gente faz isso. Só que o engenheiro vai conhecer o seu sistema **naquela hora**. Se a loja vive da internet, assine antes e faça um chamado de teste.
