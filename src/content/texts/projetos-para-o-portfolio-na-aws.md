> [!definicao]
>
> Um **portfólio** mostra o que você sabe fazer a quem nunca trabalhou com você. Em nuvem, há uma dificuldade: deixar sistemas ligados custa dinheiro. A solução é mostrar **código que recria tudo**, medições e as decisões, com o sistema desligado.

> [!analogia] O caderno da confeiteira
>
> A confeiteira que procura emprego não leva vinte bolos na bolsa. Ela leva um **caderno**: foto, receita, custo, o que deu errado na primeira vez e como corrigiu. Quem contrata vê que ela consegue fazer **de novo**, e que entende por que o bolo cresce.

```animacao
caderno-da-confeiteira-aws
```

## Seis projetos, em ordem

| | Projeto | O que prova | Onde está na trilha |
|---|---|---|---|
| 1 | Site com domínio e cadeado | S3, CloudFront, DNS | [site estático](/conceitos/site-estatico-com-s3-e-cloudfront) |
| 2 | API com banco, sem servidor | Lambda, DynamoDB, permissões | [API serverless](/conceitos/api-serverless-na-aws-o-desenho) |
| 3 | Aplicação em contêiner, três camadas | VPC, ECS, RDS | [três camadas](/conceitos/tres-camadas-na-aws-o-desenho) |
| 4 | Publicação automática | GitHub Actions sem chave, volta automática | [GitHub Actions com a AWS](/conceitos/github-actions-com-a-aws) |
| 5 | Processamento por fila | SQS, falhas, repetição | [dados orientados a eventos](/conceitos/eventos-na-aws-o-desenho) |
| 6 | Ensaio de falha | disponibilidade, medição | [primeiro experimento](/conceitos/o-primeiro-experimento-na-aws) |

Faça o 1 e o 2. Depois escolha **um** entre o 3 e o 5, e leve até o fim, com o 4 e o 6 por cima. Três projetos completos são suficientes.

## Mude o tema

"Lista de tarefas" e "clone de loja" aparecem em todo currículo. Use um problema que você conhece: a agenda da barbearia do bairro, o controle de remédios da sua avó, a escala do time de futebol. O desenho é parecido, e a conversa fica muito melhor.

## O que pôr no repositório

```arvore
agenda-da-barbearia/
├── README.md # o que é, desenho, decisões, custo, como subir
├── infra/ # Terraform: sobe e desce com um comando
├── api/ # o código, com testes
├── decisoes/ # três ou quatro arquivos de uma página
├── medidas/ # teste de carga e ensaio de falha, com números
└── .github/workflows/ # testa, e publica sem chave guardada
```

## Um README que alguém lê

Quem avalia gasta dois minutos. Ponha, nesta ordem:

```text o começo do README
# Agenda da barbearia
Marca horários pelo celular e manda lembrete. Feito para uma barbearia
real, com 3 cadeiras e cerca de 40 horários por dia.

## Desenho          (uma imagem)
## Três decisões    DynamoDB e não RDS, porque...; Lambda e não ECS, porque...
## Quanto custa     US$ ___ por mês com 1.200 horários, conta em /medidas
## O que já quebrou o lembrete saiu duas vezes; consertado com ...
## Subir e descer   `terraform apply`, `terraform destroy`
## O que falta      login por SMS; teste com a fila parada
```

As duas seções que quase ninguém escreve, "o que já quebrou" e "o que falta", são as que mais geram conversa na entrevista.

## Mostrar sem deixar ligado

- **Grave um vídeo** de dois minutos: subir, usar, derrubar uma cópia, descer.
- Guarde as **telas dos gráficos** do teste de carga.
- Deixe no ar só o que custa centavos: site no S3 e API sem servidor, com [limite de gasto](/conceitos/alertas-de-custo-com-aws-budgets) e de chamadas.
- Use dados inventados. Nunca os de uma pessoa ou empresa real.

## Antes de tornar público

```ramos
Passou por isto?
Procurou chaves em todo o histórico, e não só na última versão -> se achou, desative a chave; apagar o arquivo não resolve
Trocou o número da sua conta por 123456789012 -> não é segredo, e não precisa estar ali
Rodou do zero em uma pasta nova, seguindo só o README -> se faltou um passo, escreva
Rodou o `destroy`, e conferiu a fatura no dia seguinte -> NAT e balanceador são os esquecidos
```

## Dizer o que é seu

Seguiu um tutorial? Diga, e mostre o que **mudou**. Teve ajuda de um assistente de código? Tudo bem, desde que você explique cada linha. A pergunta "por que esta porta está aberta?" vem, e "estava no exemplo" encerra a conversa.

> [!atencao] O projeto que nunca fica pronto
>
> É comum passar quatro meses melhorando o painel, sem publicar. Marque uma data, em três semanas. No dia, escreva o README com o que existe, e liste o resto em "o que falta". Pronto e honesto ganha de perfeito e escondido.
