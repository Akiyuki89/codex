> [!definicao]
>
> Um **SaaS** (software como serviço) é um programa que muita gente aluga ao mesmo tempo. Quem oferece mantém **um** sistema no ar, e cada cliente enxerga só a própria parte. O preço que o cliente paga precisa cobrir a parte dele na conta da nuvem.

> [!analogia] A cadeira alugada no salão
>
> Quatro cabeleireiros não abrem quatro salões. Eles alugam **cadeiras** no mesmo endereço e dividem a água, a luz e a recepção. Cada um tem a sua tesoura, a sua gaveta com chave e os seus clientes. Sai barato porque se divide. E funciona porque há regras: ninguém mexe na gaveta do outro, e ninguém ocupa a pia a tarde toda.

```animacao
cadeira-alugada-digitalocean
```

## O serviço

A **Encaixe** é uma empresa inventada para este projeto. Barbearias, manicures e pet shops pagam uma mensalidade pequena. Cada negócio ganha um endereço, como `encaixe.example/n/flor`, em que os clientes veem os horários livres e marcam sozinhos.

O dono da Encaixe tem uma restrição que muda tudo: **a mensalidade é baixa**. Se cada cliente custar vinte dólares de nuvem, não há empresa.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Conta que cresce | Cada cliente novo traz um servidor e um banco | Tudo dividido, e tarefa que só existe enquanto roda |
| Horário em dobro | Duas pessoas marcam as 10h com a mesma profissional | Cada quarto de hora é uma linha única no banco |
| Vizinho barulhento | Um salão famoso ocupa o banco, e os outros travam | Cada negócio usa no máximo duas conexões por vez |
| Página repetida | A mesma lista de horários é calculada milhares de vezes | Um número de versão diz se algo mudou |
| Mistura de clientes | Um erro mostra a agenda de um negócio a outro | O negócio entra uma vez só, na criação do acesso |

O [projeto do PostgreSQL](/conceitos/agenda-com-postgresql) também marca horários, para uma rede de clínicas, e leva a regra ao limite do que o banco sabe fazer. Aqui a pergunta é outra: **quanto cabe no plano mais barato?**

## O desenho

**Quem fala com quem**

```fluxo
[Celular do cliente] abre a página do salão
[Programa web, 2 cópias] confere, calcula e responde
[Pool de conexões] empresta poucas ligações a muita gente
[PostgreSQL de 1 GiB] guarda tudo, de todos os negócios
[Tarefa agendada] acorda a cada 15 minutos e envia lembretes
[Spaces] guarda a planilha que o dono pediu
```

## As pastas

```arvore
encaixe/
├── .do/
│   └── app.yaml  # o que roda no App Platform
├── infra/  # Terraform: banco, pool, rede, Spaces, vigia
│   └── tests/
├── sql/  # tabelas e permissões
├── src/
│   ├── dominio/  # a conta dos horários livres
│   ├── aplicacao/  # marcar, ver, lembrar, exportar
│   ├── infra/  # banco, Spaces, mensageiro, fila de espera
│   ├── web.ts  # as rotas
│   ├── servidor.ts  # liga o programa web
│   ├── lembrar.ts  # a tarefa agendada
│   └── migrar.ts
├── local/  # o pool do laboratório
├── medir/
└── testes/
```

## Sem conta e sem fatura

**Nada deste projeto foi criado numa conta de verdade da DigitalOcean.** O que fizemos, parte por parte:

| Parte | Como foi provada | O que falta provar |
| --- | --- | --- |
| Regra, rotas e tarefa | Testes com PostgreSQL 18 de verdade, no computador | A demora da rede |
| Conexões | Limite de 25, como no plano de 1 GiB, e PgBouncer em modo `transaction` | O pool da DigitalOcean em si |
| Spaces | Um servidor falso que guarda e devolve o arquivo | Assinatura, prazo do link e permissões |
| Infraestrutura | `terraform validate` e testes com provedor simulado | Que a criação funciona |
| App | `doctl apps spec validate --schema-only`, que não pede conta | A publicação |
| Preço | Conta feita com as páginas oficiais | A sua fatura |

Usamos Node 26.13, TypeScript 7.1, PostgreSQL 18, Hono 5.0, pg 8.23, PgBouncer 1.25, Terraform 1.17.3, provedor da DigitalOcean 2.115.0 e doctl 2.20.0.

## Aonde queremos chegar

| Pergunta | Versão apressada | Versão final |
| --- | --- | --- |
| Conta do mês com 100 clientes | US$ 2.005 | US$ 44 |
| Páginas de horários por segundo | 156 | 5.781 |
| Perguntas ao banco por visita | 57 | 1,1 |
| 95% das páginas saem em até | 395 ms | 14 ms |
| Espera de um salão enquanto outro está lotado | 128 ms | 5 ms |

O desempenho foi medido num computador de 16 processadores lógicos, com o banco preso a **um** e o programa a **outro**, para imitar as máquinas pequenas. A primeira linha é uma conta, e está no [artigo de custo](/conceitos/agenda-de-bairro-na-digitalocean-custo).

> [!atencao] Os servidores ficam longe
>
> A DigitalOcean não tem datacenter no Brasil. O nosso vai para Nova York, e cada pedido faz essa viagem de ida e volta. Os números daqui **não** incluem a viagem. Para uma agenda de salão, ela é aceitável. Para um caixa de supermercado, talvez não seja.
