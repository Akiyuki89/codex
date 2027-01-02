> [!definicao]
>
> A linha entre [o que é da AWS e o que é seu](/conceitos/o-que-a-aws-cuida-e-o-que-voce-cuida) **muda de altura** conforme o serviço. Quanto mais gerenciado, menos sobra. Nunca sobra zero.

> [!analogia] Carro próprio, alugado e táxi
>
> No **carro próprio**, óleo, pneu e seguro são com a Jandira. No **alugado**, a manutenção é da locadora, e ela dirige. No **táxi**, ela nem dirige. Nos três, quem esquece a bolsa no banco de trás é ela.

```animacao
carro-alugado-e-taxi-aws
```

## A tabela que vale imprimir

| Tarefa | EC2 | ECS no Fargate | Lambda | RDS | S3 |
|---|---|---|---|---|---|
| Máquina física | AWS | AWS | AWS | AWS | AWS |
| Atualizar o sistema | **você** | AWS | AWS | AWS, na janela que você escolhe | AWS |
| Atualizar a linguagem | **você** | **você**, na imagem | AWS nas correções; **você** na versão | não há | não há |
| Bibliotecas do projeto | **você** | **você** | **você** | não há | não há |
| Escalar | **você** configura | **você** configura | AWS, até a cota | **você**, no tamanho | AWS |
| Cópia de segurança | **você** | não há disco fixo | código no seu Git | AWS faz; **você** testa | **você** liga o versionamento |
| Permissões e dados | **você** | **você** | **você** | **você** | **você** |

A última linha é igual em todas as colunas.

## O que muda no dia a dia

Saiu uma falha grave em uma biblioteca do Linux. O que cada time faz?

```ramos
Onde o seu sistema roda?
EC2 -> Atualiza cada máquina hoje, com Patch Manager ou imagem nova
Contêiner -> Reconstrói a imagem e publica; a base é sua
Lambda com runtime da AWS -> Espera a AWS aplicar; confere se você leva a biblioteca junto
RDS -> Lê o aviso e antecipa a janela de manutenção
```

Essa pergunta, feita antes de escolher o serviço, pesa mais que o preço da hora. Alguém vai ser acordado para fazer a primeira linha.

## Pegadinhas por serviço

- **Contêiner**: o Fargate cuida da máquina, mas a **imagem** é sua. Uma imagem de dois anos atrás carrega dois anos de falhas. O [ECR aponta quais](/conceitos/analise-de-vulnerabilidades-e-limpeza-no-ecr).
- **Lambda**: versões de linguagem **se aposentam**. O Node.js 22 sai em 2027, e a função precisa mudar antes.
- **RDS**: há cópia automática por padrão, com poucos dias de retenção. Apagou o banco sem cópia final? Ela vai embora junto.
- **S3**: o disco não se perde, mas um `delete` seu é obedecido na hora. Sem [versionamento](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3), não há volta.

## Trocar trabalho por limite

Cada linha que sai da sua coluna leva junto uma escolha. No RDS, você não entra na máquina do banco nem instala qualquer extensão. Na Lambda, há [30 minutos](/conceitos/memoria-tempo-limite-e-concorrencia-na-lambda) de prazo. Quase sempre a troca é boa, e a exceção merece estar [escrita](/conceitos/registrar-a-decisao-adr-na-aws).

> [!atencao] O backup que ninguém abriu
>
> "O RDS faz backup" é verdade. Em quanto tempo ele volta? Com que senha? O sistema sobe apontando para o banco novo? Só quem [restaurou uma vez](/conceitos/testar-a-restauracao-na-aws) sabe responder.
