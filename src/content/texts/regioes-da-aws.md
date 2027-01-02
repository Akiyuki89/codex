> [!definicao]
>
> Uma **região** é um lugar do mundo onde a AWS tem um conjunto completo de datacenters. Cada uma tem um código, como `sa-east-1` (São Paulo), e funciona **separada das outras**.

> [!analogia] Lojas que não dividem estoque
>
> A Jandira abriu uma quitanda em São Paulo e outra em Recife. Mesma placa, mesmos produtos, **estoques separados**. Se a geladeira de Recife queima, a de São Paulo nem percebe. E uma caixa de São Paulo só aparece em Recife se alguém a colocar no caminhão.

```animacao
lojas-sem-estoque-comum-aws
```

## Ler o código

```text sa-east-1, pedaço por pedaço
sa  - east -  1
|      |      |
|      |      número, porque pode haver mais de uma
|      lado do continente
continente (south america)
```

Alguns que você vai ver sempre:

| Código | Onde | Observação |
|---|---|---|
| `sa-east-1` | São Paulo | 3 zonas; a mais perto de quem está no Brasil |
| `us-east-1` | Virgínia | a mais antiga e a que recebe novidade primeiro |
| `us-east-2` | Ohio | vizinha da Virgínia, com preço parecido |
| `mx-central-1` | México | nova, precisa ser ativada |
| `eu-central-1` | Frankfurt | comum para dados da Europa |

## Quantas são

Em janeiro de 2027, a documentação lista **34 regiões** para uma conta comum. A página de infraestrutura fala em 40 regiões e 127 zonas, porque conta também as de governo, da China e outras separadas.

Das 34, **17 já vêm ligadas** e 17 precisam ser **ativadas** na conta. Região desligada não aceita nada, o que é uma proteção: ninguém cria máquina escondida em Jacarta.

```bash
aws account list-regions --region-opt-status-contains ENABLED_BY_DEFAULT \
  --query 'Regions[].RegionName' --output text
```

## O que "independente" significa

- Um recurso criado em uma região **não aparece** na outra.
- Uma [cota](/conceitos/o-que-sao-as-cotas-na-aws) vale para uma região.
- Dado só atravessa se você configurar: [cópia do S3](/conceitos/replicacao-e-eventos-do-s3), [tabela global](/conceitos/tabelas-globais-no-dynamodb), backup em outra região.
- A travessia é [cobrada por gigabyte](/conceitos/pagar-pelo-uso-na-aws).

Essa separação é de propósito. Um erro da AWS em uma região não deve derrubar as outras. Para a maioria dos serviços funciona assim, e há exceções que [valem estudar](/conceitos/a-queda-da-us-east-1-em-outubro-de-2025-na-aws): alguns serviços globais têm a administração na Virgínia.

## Uma região basta?

Para quase todo sistema, sim: **uma região com três zonas**. Duas regiões dobram o custo e a dificuldade, e fazem sentido quando parar por algumas horas é inaceitável ou quando há clientes em dois continentes. O assunto volta em [Multi-AZ e Multi-Region](/conceitos/o-que-cada-um-protege-na-aws).

> [!atencao] O certificado na região errada
>
> O CloudFront só aceita certificados criados em `us-east-1`, mesmo que todo o resto more em São Paulo. Você cria em São Paulo, e ele não aparece na lista. É a exceção em que todo mundo tropeça uma vez.
