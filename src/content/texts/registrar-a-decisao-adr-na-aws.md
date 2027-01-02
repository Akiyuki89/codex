> [!definicao]
>
> Um **ADR** (*Architecture Decision Record*, registro de decisão de arquitetura) é um arquivo de uma página. Ele conta uma decisão, o que se sabia naquele dia e o que foi descartado. Serve para quem chegar depois, e quase sempre essa pessoa é você.

> [!analogia] O caderno do médico
>
> O médico não escreve só "remédio X". Ele anota: paciente com alergia ao Y, pressão alta, decidimos pelo X, rever em trinta dias. Outro médico lê e **entende**. Sem o caderno, ele trocaria pelo Y, que parece melhor, e descobriria a alergia do pior jeito.

```animacao
caderno-do-medico-aws
```

## O que acontece sem ele

Alguém novo olha o sistema e pergunta: "por que DynamoDB, se todo mundo aqui sabe SQL?". Ninguém lembra. Duas coisas podem acontecer: trocam, e tropeçam no motivo esquecido; ou não trocam, por medo, mesmo quando o motivo já não existe.

## Um exemplo inteiro

```text decisoes/0007-carrinho-no-dynamodb.md
# 7. Guardar o carrinho no DynamoDB

Data: 14/01/2027. Situação: aceita. Quem decidiu: Bia, Rui e Duda.

## Contexto
O carrinho fica hoje na memória da API. A cada publicação, ele some
para quem está comprando. Medimos na semana passada: 340 carrinhos
perdidos em 6 publicações.

- 2 mil carrinhos ativos no pico; cada um é lido umas 15 vezes.
- Sempre procuramos pelo número do cliente. Nunca por produto.
- Um carrinho abandonado pode sumir em 30 dias.

## Opções
1. Tabela no RDS que já temos: nenhum serviço novo, mas soma
   escritas ao banco que já chega a 70% no pico.
2. ElastiCache: o mais rápido, e pode perder dados em manutenção.
3. DynamoDB: busca por chave, prazo de validade pronto,
   cerca de US$ 3 por mês neste volume.

## Decisão
DynamoDB, sob demanda, com a chave no número do cliente e validade
de 30 dias.

## Consequências
- Melhor: publicar não apaga carrinhos.
- Pior: o time precisa aprender outro banco. Duda prepara uma hora
  de treino.
- Pior: o relatório "produtos mais abandonados" exige exportar os dados.

## Rever se
Precisarmos buscar carrinhos por produto, ou se a conta passar de
US$ 50 por mês.
```

Cabe em uma tela. Levou vinte minutos, e vai poupar uma discussão de três horas em 2028.

## As partes que mais valem

- **Contexto com número.** "Estava lento" não ajuda ninguém. "340 carrinhos em 6 publicações" ajuda.
- **Opções descartadas.** Elas evitam que alguém proponha a mesma coisa de novo, sem saber.
- **O que ficou pior.** Toda escolha piora algo. Um registro só com vantagens é propaganda.
- **Rever se.** Diz quando o motivo deixa de valer. Ligue um alarme ao número, se der.

## Onde guardar

```arvore
loja/
├── decisoes/
│   ├── 0001-uma-conta-por-ambiente.md
│   ├── 0007-carrinho-no-dynamodb.md
│   └── 0012-sair-do-nat-gateway.md # substitui a 0004
├── infra/
└── src/
```

Junto do código, no mesmo repositório. Assim ele passa por revisão, aparece na busca e não some com a troca da ferramenta de documentos.

## Mudou de ideia

Não edite nem apague o antigo. Crie outro, que diga "substitui o 4", e marque no 4 "substituído pelo 12". A história inteira fica, e ela explica recursos estranhos que ainda existem na conta.

## Ligar a decisão ao recurso

Uma etiqueta liga as duas pontas:

```hcl no Terraform
tags = {
  projeto = "loja"
  decisao = "0007"
}
```

Quem encontra a tabela no console, às 2 da manhã, sabe qual arquivo abrir.

## O que merece um registro

```ramos
Merece um registro?
Difícil de desfazer -> sim, sempre
Custa mais que um salário por ano -> sim
Alguém discordou com bons argumentos -> sim, com os argumentos dele
Cor do botão, nome da variável, tamanho da máquina -> não
```

Um time saudável escreve de um a três por mês. Dez por semana é burocracia. Zero em seis meses quer dizer que as decisões estão só na cabeça de alguém.

> [!atencao] Registro escrito depois vira justificativa
>
> Se o arquivo nasce seis meses depois da escolha, o contexto já foi enfeitado pela memória. Escreva **antes** de decidir, com as opções abertas, e use o texto na conversa. A decisão é a última linha a ser preenchida.
