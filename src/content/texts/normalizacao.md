> [!definicao]
>
> **Normalizar** é dividir as tabelas para que **cada informação exista em um lugar só**. As *formas normais* são os passos dessa divisão.

> [!analogia] O telefone colado na geladeira
>
> O número da vovó está na geladeira, na agenda e em três cadernos. Ela troca de número. Você corrige a geladeira e a agenda. Meses depois, alguém liga para o número do caderno. **Cinco cópias, duas verdades.** Com um lugar só, corrigir uma vez basta.

```animacao
telefone-da-vovo
```

## A tabela bagunçada

| pedido | cliente | cidade | itens |
| --- | --- | --- | --- |
| 1 | Ana | Recife | Caderno, Caneta |
| 3 | Ana | Olinda | Estojo |

Onde a Ana mora? Quantos cadernos foram vendidos? A tabela não sabe responder.

## Os três passos

### 1ª forma: um valor por célula

`Caderno, Caneta` são dois valores espremidos num só. Cada item vira **uma linha**. Agora dá para contar.

### 2ª forma: depende da chave inteira

A chave dos itens é o par pedido e produto. O **nome** do produto só depende do produto, não do par. Então ele sai daí e vai para a tabela de produtos.

### 3ª forma: depende só da chave

Se o pedido guarda o cliente **e a cidade do cliente**, a cidade depende do cliente, não do pedido. Ela vai para a tabela de clientes.

Há uma frase antiga que resume as três: cada coluna depende **da chave, da chave inteira e de nada além da chave**.

## O resultado

**A bagunça vira quatro tabelas**

```fluxo
clientes: nome e cidade
pedidos: cliente e data
itens_pedido: pedido, produto e quantidade
produtos: nome e preço
```

A cidade da Ana existe **uma vez**. O [JOIN](/conceitos/join) monta de volta quando você precisa ver junto:

```sql
SELECT p.id AS pedido, c.nome AS cliente, c.cidade, pr.nome AS produto
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
JOIN itens_pedido i ON i.pedido_id = p.id
JOIN produtos pr ON pr.id = i.produto_id
WHERE c.nome = 'Ana'
ORDER BY p.id, pr.nome;
```

| pedido | cliente | cidade | produto |
| --- | --- | --- | --- |
| 1 | Ana | Recife | Caderno |
| 1 | Ana | Recife | Caneta azul |
| 3 | Ana | Recife | Estojo |
| 3 | Ana | Recife | Lápis |
| 6 | Ana | Recife | Agenda 2027 |

## Os três males que ela cura

- **Ao mudar** — corrigir em um lugar e esquecer outro.
- **Ao inserir** — não conseguir cadastrar um produto que ainda não foi vendido.
- **Ao apagar** — excluir o último pedido e perder junto o cadastro do cliente.

## Quando parece repetição, mas não é

```sql
SELECT p.nome, p.preco AS preco_hoje, i.preco_unitario AS preco_na_venda
FROM itens_pedido i
JOIN produtos p ON p.id = i.produto_id
WHERE i.produto_id = 6
ORDER BY i.pedido_id;
```

| nome | preco_hoje | preco_na_venda |
| --- | --- | --- |
| Agenda 2027 | 45.00 | 40.00 |
| Agenda 2027 | 45.00 | 45.00 |

O preço está nos dois lugares porque são **duas informações**: quanto custa **hoje** e quanto custou **naquele dia**. Sem a cópia, reajustar um preço mudaria as vendas do ano passado.

> [!atencao] Até onde ir?
>
> Até a 3ª forma, na maioria dos sistemas. Depois, se uma leitura muito usada ficar lenta, repita de propósito e com cuidado. Isso é [desnormalizar](/conceitos/desnormalizacao).
