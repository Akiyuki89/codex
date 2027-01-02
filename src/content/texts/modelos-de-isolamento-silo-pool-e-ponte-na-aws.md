> [!definicao]
>
> Um **SaaS** é um programa vendido por assinatura a muitas empresas. Cada empresa é um **inquilino** (*tenant*). O desafio é atender todas com o mesmo sistema, sem que uma veja os dados da outra nem atrapalhe a vizinha.

> [!analogia] Casa, prédio e vila
>
> Na **casa**, cada família tem o próprio telhado, e paga por ele inteiro. No **prédio**, todos dividem telhado e elevador, e uma festa no 302 acorda o 402. Na **vila**, a portaria e o jardim são comuns, e cada um tem a sua porta. Não existe melhor: existe quem mora e quanto paga.

```animacao
casa-predio-e-vila-aws
```

## As três formas

| | Silo | Ponte | Pool |
|---|---|---|---|
| O que é próprio | tudo | alguma camada, como o banco | nada |
| Custo por cliente parado | alto | médio | quase zero |
| Um cliente atrapalha o outro | não | só na parte comum | sim, se ninguém limitar |
| Criar um cliente novo | minutos, com automação | segundos a minutos | um registro na tabela |
| Atualizar o sistema | uma vez por cliente | o comum, uma vez; o resto, por cliente | uma vez |
| Erro no código vaza dados | muito difícil | depende da camada | possível: precisa de duas travas |

## A conta que empurra para o pool

Um banco pequeno, com réplica, e 20 GB por cliente:

```text um cliente em silo, só o banco
RDS PostgreSQL db.t4g.micro Multi-AZ  730 horas  US$     50,37
RDS, disco gp3 Multi-AZ                   20 GB  US$      8,76
--------------------------------------------------------------
Total do mês                                     US$     59,13
```

Com 200 clientes, são mais de onze mil dólares por mês em bancos quase parados. No pool, um banco médio atende os mesmos 200. Preços de São Paulo, em janeiro de 2027.

## A escolha é por camada

**O mesmo SaaS, camada por camada**

```fluxo
Tela e API | pool: o código é igual para todos
Fila e processamento | pool, com limite por cliente
Banco de dados | pool para os pequenos, silo para os três maiores
Arquivos | um balde, com uma pasta e uma regra por cliente
Chave de criptografia | própria para quem exige em contrato
```

Assim, "ponte" não é um meio-termo morno. É escolher, em cada linha, onde vale gastar.

## Perguntas que decidem

```ramos
O que o cliente precisa?
Preço baixo, e é um entre centenas -> pool
Auditoria que pede separação física -> silo naquela camada
Usa vinte vezes mais que os outros -> silo, ou uma célula só dele
Quer o sistema em outro país -> uma cópia do pool naquela região
Só quer a própria marca e o próprio domínio -> pool
```

## Silo pode ser uma conta inteira

A forma mais forte de separar na AWS é a **conta**. Permissão, limite e fatura já nascem separados. O preço é operar muitas: é preciso criar, atualizar e vigiar todas por código. Times que fazem isso bem têm uma regra: **nenhuma conta é especial**. Se o cliente 7 tem um ajuste feito à mão, ele vira um problema em toda atualização.

## Células: um prédio por quarteirão

Entre um pool gigante e mil silos, há a **célula**: várias cópias completas do sistema, cada uma com, por exemplo, cem clientes. Um defeito atinge uma célula, e não todos. A ideia está em [células e shuffle sharding](/conceitos/celulas-e-shuffle-sharding-na-aws).

## Comece com uma porta para o futuro

Mesmo que tudo nasça em pool, guarde em uma tabela **onde mora** cada cliente:

| cliente | celula | banco | plano |
|---|---|---|---|
| mercadinho-sol | 1 | comum-1 | basico |
| rede-bom-preco | 1 | proprio-rede-bom-preco | empresa |

O código lê o endereço daqui, e nunca de uma configuração fixa. Mudar um cliente vira: copiar os dados, trocar a linha e conferir. Sem essa tabela, a primeira mudança vira um projeto de três meses.

> [!atencao] "Separado" precisa ser provado
>
> Muita gente afirma que os dados são isolados porque o código tem um filtro. Escreva um teste que entra como o cliente A e **tenta** ler algo do B, em cada rota, e rode em toda publicação. É o que um auditor vai pedir, e o que evita a pior manchete possível.
