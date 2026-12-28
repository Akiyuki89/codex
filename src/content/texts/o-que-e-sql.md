> [!definicao]
>
> **SQL** é a linguagem usada para **conversar com bancos de dados relacionais**. Com ela você guarda, procura, muda e apaga informações. A sigla vem de *Structured Query Language*, linguagem de consulta estruturada.

> [!analogia] O balcão da biblioteca
>
> Você chega ao balcão e pede: “quero os livros da Clarice lançados depois de 1960, do mais novo para o mais velho”. Você **não** diz em que corredor andar nem que prateleira abrir. A bibliotecária conhece a casa e escolhe o melhor caminho. O **SQL é o pedido**. O **banco é a bibliotecária**.

```animacao
balcao-da-biblioteca
```

## Dizer o quê, não o como

Na maioria das linguagens você escreve o passo a passo. Em SQL você descreve o resultado. Isso se chama linguagem **declarativa**.

> [!sim] Em SQL, você descreve
>
> “Quero o nome e o preço dos produtos que custam menos de 30.”

> [!nao] Em outra linguagem, você ensina o caminho
>
> “Abra o arquivo. Leia a primeira linha. Olhe o preço. Se for menor que 30, guarde. Vá para a próxima. Repita até acabar.”

```sql
SELECT nome, preco
FROM produtos
WHERE preco < 30;
```

| nome | preco |
| --- | --- |
| Caderno | 20.00 |
| Caneta azul | 3.00 |
| Lápis | 2.00 |

Leia em voz alta, em português: **selecione** nome e preço **da tabela** produtos **onde** o preço é menor que 30. O SQL foi feito para parecer uma frase.

## O que dá para fazer

| Você quer | Comando |
| --- | --- |
| Procurar | `SELECT` |
| Guardar algo novo | `INSERT` |
| Mudar o que já existe | `UPDATE` |
| Apagar | `DELETE` |
| Criar a tabela | `CREATE TABLE` |
| Dar ou tirar acesso | `GRANT` e `REVOKE` |

## Por que não usar uma planilha?

Uma planilha resolve muita coisa. Ela começa a sofrer quando:

- **várias pessoas** mudam a mesma linha ao mesmo tempo;
- são **milhões** de linhas;
- um erro de digitação **não pode** entrar, como um preço negativo;
- duas mudanças precisam valer **juntas ou nenhuma**, como tirar de uma conta e pôr em outra.

O banco de dados nasceu para esses casos.

## De onde veio

A ideia de guardar dados em tabelas é de 1970, de Edgar Codd, na IBM. O SQL veio poucos anos depois e virou padrão internacional em 1986. É uma das linguagens mais antigas ainda em uso diário: o que você aprender aqui continua valendo por muito tempo.

> [!atencao] SQL não é o banco
>
> **SQL é a linguagem.** PostgreSQL, MySQL e SQL Server são os **programas** que a entendem. É a diferença entre o português e quem fala português. Veja [SGBDs e dialetos](/conceitos/sgbds-e-dialetos).
