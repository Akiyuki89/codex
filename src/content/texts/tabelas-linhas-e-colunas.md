> [!definicao]
>
> Uma **tabela** guarda dados de **um assunto**. Cada **linha** é uma coisa desse assunto, e cada **coluna** é uma característica. Um banco **relacional** é um conjunto de tabelas que se ligam umas às outras.

> [!analogia] O fichário da escola
>
> Cada **gaveta** guarda um assunto: alunos, professores, turmas. Dentro da gaveta, todas as **fichas** têm os mesmos campos impressos. Cada aluno tem **uma ficha**. A gaveta é a tabela, a ficha é a linha, e o campo impresso é a coluna.

```animacao
gaveta-de-fichas
```

## Olhe uma tabela por dentro

```sql
SELECT id, nome, cidade FROM clientes;
```

| id | nome | cidade |
| --- | --- | --- |
| 1 | Ana | Recife |
| 2 | Bia | São Paulo |
| 3 | Caio | Recife |
| 4 | Duda | NULL |
| 5 | Edu | Curitiba |

- **Tabela** — `clientes`: o assunto.
- **Coluna** — `nome`: uma característica que todo cliente tem.
- **Linha** — tudo o que se sabe sobre a Ana.
- **Célula** — o cruzamento das duas: a cidade da Ana é Recife.
- **`NULL`** — um espaço **sem valor**. A cidade da Duda não foi informada.

## O que é diferente de uma planilha

| Na planilha | Na tabela do banco |
| --- | --- |
| Cada célula aceita qualquer coisa | A coluna tem um **tipo**: número é número |
| As linhas têm posição: linha 1, linha 2 | As linhas **não têm ordem** |
| Você aponta para `B7` | Você aponta para “o cliente de `id` 7” |
| Uma aba pode ter vários assuntos | Uma tabela, **um assunto** |

> [!atencao] A ordem não é garantida
>
> O banco pode devolver as linhas em qualquer ordem, e ela pode mudar de um dia para o outro. Se a ordem importa, peça com [ORDER BY](/conceitos/order-by-e-limit).

## Uma tabela por assunto

A tentação do começo é pôr tudo numa tabela só:

| pedido | cliente | email | produto |
| --- | --- | --- | --- |
| 1 | Ana | ana@exemplo.com | Caderno |
| 1 | Ana | ana@exemplo.com | Caneta |
| 3 | Ana | ana@exemplo.com | Estojo |

O e-mail da Ana está escrito três vezes. Se ela trocar de e-mail e você corrigir só duas linhas, o banco passa a ter **duas verdades**.

A saída é separar: uma tabela de clientes, uma de pedidos, uma de produtos. Cada informação mora **em um lugar só**, e as tabelas se ligam por um número.

```ramos
pedido 3
cliente_id 1, a Ana
produto_id 4, o Estojo
```

Esse número é a [chave](/conceitos/chave-primaria), e juntar as tabelas de volta é trabalho do [JOIN](/conceitos/join).

## Esquema é a planta da casa

O conjunto de tabelas, colunas, tipos e regras se chama **esquema** (*schema*). Os **dados** são os móveis: entram e saem todo dia. O esquema é a **planta**: muda pouco, e mudar exige cuidado.
