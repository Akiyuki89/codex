> [!definicao]
>
> Escolher a região é decidir **onde o sistema vai morar**. Ela define a demora que o cliente sente, a lei que se aplica, o que está disponível e o preço. Trocar depois é uma migração.

> [!analogia] Onde abrir a loja
>
> O aluguel no bairro vizinho é metade do preço. Mas a clientela da Jandira **vem a pé**. Ela economizaria no aluguel e perderia a freguesia. Já o **depósito**, que nenhum cliente visita, pode ficar no bairro barato.

```animacao
onde-abrir-a-loja-aws
```

## As quatro perguntas

**Na ordem**

```fluxo
Lei ou contrato | o dado pode sair do país?
Distância | onde estão as pessoas?
Serviço | o que eu preciso existe lá?
Preço | quanto muda a conta?
```

**1. Lei.** A LGPD **não obriga** o dado a ficar no Brasil; ela exige condições para mandá-lo para fora. Contratos com bancos, saúde e governo costumam ser mais duros. Pergunte a quem cuida do assunto antes.

**2. Distância.** Cada ida e volta de São Paulo à Virgínia leva mais de 100 milissegundos. Uma tela que faz 6 chamadas em sequência fica quase um segundo mais lenta. Os números estão em [latência entre regiões](/conceitos/latencia-entre-regioes-e-azs-na-aws).

**3. Serviço.** Novidades saem primeiro na Virgínia, e alguns serviços e modelos de IA demoram a chegar a São Paulo. Confira em **AWS Capabilities by Region**, no site Builder Center.

**4. Preço.** Veja abaixo.

## São Paulo e Virgínia em números

Preços da lista oficial em 1º de janeiro de 2027:

| Item | Virgínia | São Paulo | Diferença |
|---|---|---|---|
| Fargate, processador por hora (x86) | US$ 0,0405 | US$ 0,0696 | +72% |
| ALB, por hora | US$ 0,0225 | US$ 0,0340 | +51% |
| DynamoDB, milhão de escritas | US$ 0,625 | US$ 0,9375 | +50% |
| Lambda, milhão de chamadas | US$ 0,20 | US$ 0,20 | igual |
| Lambda, tempo de execução | igual | igual | igual |

O "São Paulo é caro" vale para máquina e banco, e **não vale** para Lambda. Um sistema de funções paga a distância menor quase de graça.

## Dividir o sistema

Nem tudo precisa morar junto:

| Parte | Região |
|---|---|
| O que o cliente espera na tela | São Paulo |
| Relatório da madrugada, treino de modelo | Virgínia ou Ohio, se o dado puder ir |
| Cópia de segurança | uma segunda região |
| Imagens e páginas | borda, com [CloudFront](/conceitos/edge-locations-e-local-zones-na-aws) |

O dado que viaja paga US$ 0,138 por GB ao sair de São Paulo. Se o relatório lê 5 TB por dia, a viagem custa mais que a economia.

> [!atencao] Seguir o tutorial
>
> Quase todo tutorial usa `us-east-1`. A pessoa copia, o sistema nasce na Virgínia, e a lentidão só é notada com cliente reclamando. Ajuste a região **antes** do primeiro recurso, no [perfil da CLI](/conceitos/perfis-da-aws-cli) e no Terraform.
