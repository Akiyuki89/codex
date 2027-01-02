> [!definicao]
>
> A trilha tem **31 módulos**. Ninguém precisa ler na ordem de ponta a ponta. Esta página mostra a base comum e três rotas.

> [!analogia] As linhas do metrô
>
> Todo mundo entra pela **estação central**. Dali saem três linhas. Quem vai ao mercado não precisa passar no aeroporto. E, se mudar de ideia, há **baldeação**.

```animacao
linhas-do-metro-aws
```

## A base, para todos

**Estação central**

```fluxo
Módulos 1 e 2 | o que é, criar a conta, primeiros recursos
Módulo 3, só a parte de IAM | quem pode o quê
Módulo 5, até endpoints | como a rede funciona
Módulo 19, ler a fatura | para não levar susto
```

Parece burocrático começar por permissão e rede. É o que separa quem entende de quem copia: oito em cada dez travas de iniciante são uma das duas.

## Três linhas

| Quero… | Módulos, nesta ordem |
|---|---|
| **Programar** sistemas na nuvem | 7 (Lambda e API Gateway), 9, 11, 14, 16, 21, 26 |
| **Operar** e automatizar | 7 (EC2 e ECS), 8, 17, 16, 18, 19, 21 |
| **Projetar** arquiteturas | 4, 18, 20, 22, 23, 25 a 28 |

Quem mexe com dados segue por 10, 11, 12 e 28. Quem mexe com IA, por 15 e 28.

## Como estudar cada módulo

1. Leia o artigo **até a analogia fazer sentido**.
2. Rode o exemplo no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Não custa nada.
3. Estrague de propósito: tire uma permissão, apague uma rota. Leia o erro.
4. Explique para alguém em três frases.
5. Uma vez por módulo, faça na conta de verdade e [apague tudo](/conceitos/apagar-tudo-e-conferir-que-nao-sobrou-custo-na-aws).

O terceiro passo é o que mais ensina, e o que quase ninguém faz.

## Três projetos no caminho

| Quando | Projeto | O que prova |
|---|---|---|
| Depois da base | um site no S3 com CloudFront | permissão, domínio e borda |
| No meio | uma [API sem servidor](/conceitos/api-serverless-na-aws-o-desenho) | código, banco e login |
| No fim | [front e back no ECS](/conceitos/web-no-ecs-o-caso) | rede, publicação, custo e operação |

E a [galeria de fotos](/conceitos/galeria-de-fotos-na-aws), o projeto integrador, junta quase tudo.

## E a certificação?

Ela ajuda a passar pelo filtro do currículo e organiza o estudo. Não substitui ter construído algo. Faça um projeto primeiro: as perguntas da prova passam a ser sobre coisas que **você já viu quebrar**. O mapa está em [certificações](/conceitos/mapa-das-certificacoes-na-aws).

> [!atencao] Ler sem fazer
>
> Cem artigos lidos viram névoa em duas semanas. Dez artigos com o exemplo rodado, quebrado e consertado ficam. Se o tempo é curto, **leia menos e rode mais**.
