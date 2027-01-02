> [!definicao]
>
> Trocar o **tipo** de banco é uma migração **heterogênea**: de Oracle para PostgreSQL, por exemplo. Os dois guardam tabelas, mas com tipos, funções e manias diferentes. É preciso traduzir três coisas: a estrutura, os dados e o código.

> [!analogia] O caderno de receitas em outra língua
>
> Traduzir a lista de ingredientes é rápido. Depois vêm as medidas: *cup* vira quantos gramas? E o "asse até ficar no ponto", que lá significa outra coisa. Há receitas que usam uma panela que não existe aqui: essas não se traduzem, se **reinventam**. E nada vale antes de alguém provar o bolo.

```animacao
receita-em-outra-lingua-aws
```

## As três traduções

**Quem traduz o quê**

```fluxo
Estrutura: tabelas, índices, visões | DMS Schema Conversion, com revisão
Código no banco: procedimentos, gatilhos | ele tenta; o que sobra é trabalho de gente, com ajuda de IA
Dados | a tarefa comum do DMS
Consultas no seu programa | você. É a parte que os orçamentos esquecem
```

O **DMS Schema Conversion** se conecta à origem, lê tudo e entrega um relatório: tantos objetos convertem sozinhos, tantos pedem ação. Leia esse relatório **antes** de prometer prazo. Ele não cobra pela conversão.

Desde o fim de 2024, ele usa IA generativa para os trechos que as regras não resolvem, e em 2026 ganhou a opção de ser conduzido por agentes. Um aviso da própria AWS: ele confere a **sintaxe**, e não o sentido. O código pode rodar e fazer outra conta.

## As armadilhas de sempre

| De | Para PostgreSQL | O que acontece |
| --- | --- | --- |
| MySQL `0000-00-00` | `date` | Não existe esse dia. A linha é recusada |
| MySQL `TINYINT(1)` | `boolean` ou `smallint` | Consulta com `= 1` quebra em `boolean` |
| MySQL, texto sem diferenciar maiúsculas | Diferencia | Busca por "maria" deixa de achar "Maria" |
| Oracle, texto vazio | `''` | No Oracle, vazio **é** nulo. No PostgreSQL, não |
| Oracle `NUMBER` sem tamanho | `numeric` ou `bigint` | Escolher errado deixa tudo lento |
| Oracle `DATE` | `timestamp` | Lá, `DATE` guarda a hora também |
| SQL Server `GETDATE()`, `TOP 10` | `now()`, `LIMIT 10` | Erro de sintaxe no programa |

Duas delas, vistas de perto, com as linhas saindo de um MySQL:

```py traduz.py
from datetime import date

linhas = [
    {"id": 1, "nome": "Maria", "ativo": 1, "nascimento": "1988-04-12"},
    {"id": 2, "nome": "João",  "ativo": 0, "nascimento": "0000-00-00"},
    {"id": 3, "nome": "maria", "ativo": 2, "nascimento": "1990-02-30"},
]
def converte(l):
    avisos = []
    try: nasc = date.fromisoformat(l["nascimento"])
    except ValueError: nasc = None; avisos.append(f"data {l['nascimento']} virou nulo")
    if l["ativo"] not in (0, 1): avisos.append(f"ativo = {l['ativo']} não é sim nem não")
    return (l["id"], l["nome"], bool(l["ativo"]), nasc), avisos

nomes = {}
for l in linhas:
    valores, avisos = converte(l)
    print(valores[0], "ok" if not avisos else "; ".join(avisos))
    nomes.setdefault(l["nome"].lower(), []).append(l["id"])
print("iguais no MySQL, diferentes no PostgreSQL:", [i for i in nomes.values() if len(i) > 1])
```

```bash
python3 traduz.py
```

```text saída
1 ok
2 data 0000-00-00 virou nulo
3 data 1990-02-30 virou nulo; ativo = 2 não é sim nem não
iguais no MySQL, diferentes no PostgreSQL: [[1, 3]]
```

Rode verificações assim **na origem** e limpe lá, antes de copiar. Consertar depois é procurar agulha em dois palheiros.

## A ordem que funciona

1. Relatório de conversão, e a decisão de ir ou não.
2. Converter a estrutura, sem chaves estrangeiras e gatilhos.
3. Adaptar o programa, com uma **bateria de testes** rodando nos dois bancos.
4. Carga e acompanhamento, como em [migrar com o banco no ar](/conceitos/migrar-com-o-banco-no-ar-com-dms).
5. Comparar respostas: as 50 consultas mais usadas, nos dois lados, com os mesmos parâmetros.
6. Medir desempenho. Índice bom num banco pode ser inútil no outro.
7. Virar, com replicação de volta ligada.

## Vale o trabalho?

```ramos
Por que trocar?
Licença cara de Oracle ou SQL Server, e pouco código no banco -> Sim. Costuma se pagar
Centenas de procedimentos que só uma pessoa entende -> Converta aos poucos, com testes
"PostgreSQL é melhor que MySQL" -> Não por isso. Os dois atendem uma loja por décadas
SQL Server com prazo curto -> Leve igual para o RDS for SQL Server, e troque depois
Quero sair de tabelas para o DynamoDB -> É refazer o sistema. Trate como projeto novo
```

O **Babelfish**, um recurso do Aurora PostgreSQL, entende boa parte das consultas do SQL Server sem reescrita. Serve de ponte. Rode antes a ferramenta de avaliação dele (Compass), que lista o que não é aceito.

## Quanto custa

A conversão não é cobrada. A tarefa de dados custa a máquina de replicação por hora. O gasto de verdade é gente: conte semanas para adaptar consultas e testar. Num sistema médio, essa parte costuma ser bem maior que a fatura da AWS.

> [!nao] Ferramentas abertas
>
> De MySQL para PostgreSQL, o pgloader faz carga e estrutura num comando, de graça, e dá conta de bancos pequenos com uma parada curta. Experimente-o antes de montar o DMS.

> [!atencao] Não junte com a mudança
>
> Trocar de lugar e de tipo no mesmo dia dá o dobro de motivos para falhar, e a metade da chance de descobrir qual foi. Leve o banco igual, estabilize, e troque o tipo com calma.
