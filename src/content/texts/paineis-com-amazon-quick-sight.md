> [!definicao]
>
> O **Quick Sight** é o serviço de **painéis** da AWS: gráficos, tabelas e filtros montados com o mouse, sobre dados que já estão no Athena, no Redshift, num banco ou numa planilha. Até 2025 ele se chamava QuickSight. Hoje é uma parte do **AWS Quick**, que inclui também conversa com IA e automações.

> [!analogia] O quadro na parede da padaria
>
> A dona não abre o caderno de vendas: olha o **quadro**. Três números grandes e um risco subindo ou descendo. Alguém copia do caderno para o quadro toda manhã. Consultar o quadro mil vezes não gasta o caderno. E o quadro da cozinha mostra só o que a cozinha precisa.

```animacao
quadro-da-padaria-aws
```

## As quatro peças

**Do dado ao painel**

```fluxo
Fonte | de onde vem: Athena, Redshift, RDS, S3, planilha
Conjunto de dados | quais colunas, com que tipo e que contas
Análise | a mesa de trabalho, onde o autor monta
Painel | a versão publicada, que os leitores abrem
```

O leitor nunca vê a análise. O autor pode bagunçar à vontade e publicar quando estiver pronto.

## SPICE: o quadro em vez do caderno

Cada conjunto escolhe entre duas formas:

- **Consulta direta**: cada filtro clicado vira uma consulta na fonte. Sempre atual; no Athena, **cada clique paga** a leitura.
- **SPICE**: os dados são copiados para a memória do serviço e atualizados em horário marcado. Rápido, e a fonte só é lida na cópia.

Quarenta pessoas, 30 cliques por dia, 22 dias, numa consulta que lê 5 GB:

```text Consulta direta no Athena
Athena, dados lidos  132 TB lidos  US$  1.188,00
------------------------------------------------
Total do mês                       US$  1.188,00
```

```text Uma cópia por dia para o SPICE
Athena, dados lidos  0,15 TB lidos  US$      1,35
-------------------------------------------------
Total do mês                        US$      1,35
```

## Quanto cabe

A AWS publica a fórmula do tamanho: 12 bytes por número ou data, e 24 bytes mais o texto por célula de texto.

```text Um ano de vendas: 2 milhões de linhas
valor, data, loja (8), produto (20):     0.20 GB
mais o comentário do cliente (200):      0.65 GB
```

Uma coluna de texto comprido que ninguém usa pesou mais que todas as outras. Desmarque. Cada conjunto aceita até 2 bilhões de linhas ou 2 TB na edição Enterprise.

## Cada um vê a sua loja

A **segurança por linha** (*RLS*) usa uma segunda tabela, com as permissões. Aqui está a regra da documentação, em Python:

```csv permissoes.csv
UserName,loja
bia,Moema
rui,"Moema,Santana"
jandira,
```

```py rls.py
import csv
vendas = [("Moema", 120), ("Santana", 80), ("Lapa", 50)]
regras = {r["UserName"]: r["loja"] for r in csv.DictReader(open("permissoes.csv"))}

def enxerga(quem):
    if quem not in regras: return []              # sem regra: não vê nada
    if not regras[quem]: return vendas            # campo vazio: vê tudo
    return [v for v in vendas if v[0] in regras[quem].split(",")]

for quem in ("bia", "rui", "jandira", "lia"):
    print(f"{quem:8} {enxerga(quem)}")
```

O resultado:

```text saída
bia      [('Moema', 120)]
rui      [('Moema', 120), ('Santana', 80)]
jandira  [('Moema', 120), ('Santana', 80), ('Lapa', 50)]
lia      []
```

Dois detalhes perigosos: **vazio quer dizer tudo**, e não "nada"; e a regra só funciona em coluna de **texto**. Número de loja precisa virar texto antes. Quem é **dono** do conjunto vê tudo, com ou sem regra.

## Quem paga o quê

A cobrança é por pessoa, por mês, conforme o papel. Em janeiro de 2027:

| Assinatura | Para quem |
|---|---|
| Quick Essentials (*Reader*) | abre painéis e filtra |
| Quick Sight Author | cria conjuntos, análises e painéis |
| Quick Professional (*Reader Pro*) | leitor com todos os recursos de IA |
| Quick Enterprise (*Author Pro*) | autor com tudo, mais automações avançadas |

A memória do SPICE além da incluída é cobrada por GB. Os valores mudaram mais de uma vez: confira na página de preços do AWS Quick. O serviço existe em São Paulo, mas parte dos recursos de IA pode processar o pedido em outra região. Veja a lista de regiões antes de ligar, se houver dado pessoal.

## Pela linha de comando

Painel feito no mouse também se versiona: `describe-dashboard-definition` devolve tudo em JSON, e `create-dashboard` recria em outra conta. É assim que se leva do teste para a produção sem remontar. (Comandos para a sua conta.)

## Cuidados de quem desenha

1. Um painel responde a **uma** pergunta. Vinte gráficos não respondem a nenhuma.
2. Escreva no título a resposta que se procura: "Vendas caíram em Moema?" diz mais que "Vendas".
3. Mostre a **hora da última atualização**. Número velho com cara de novo engana.
4. Se a pergunta é "o servidor caiu?", o lugar é o [CloudWatch](/conceitos/dashboards-do-cloudwatch).

> [!atencao] O SPICE que parou na terça
>
> A tabela ganhou uma coluna nova, a atualização começou a falhar e o painel seguiu mostrando os números de terça, bonitos e errados. Ninguém reparou até a reunião de segunda. Ligue o aviso por e-mail de falha na atualização e ponha a data do dado no alto do painel.
