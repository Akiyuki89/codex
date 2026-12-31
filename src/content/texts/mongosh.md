> [!definicao]
>
> **`mongosh`** é o terminal do MongoDB. Você escreve um comando, aperta Enter e vê a resposta do banco.

> [!analogia] Balcão da biblioteca
>
> Você chega ao balcão e pede: "quais salas existem?", "vamos à sala de história", "quais estantes há aqui?". O atendente responde na hora. Você vai **perguntando e olhando**, sem formulário.

```animacao
balcao-da-biblioteca-mongodb
```

## Abrir

```bash
mongosh
```

Sem nada depois, ele tenta `localhost:27017`. Para outro lugar, passe o [endereço completo](/conceitos/string-de-conexao-do-mongodb).

## Os comandos de andar pela casa

| Você digita | O que acontece |
| --- | --- |
| `show dbs` | Lista os bancos |
| `use loja` | Entra no banco `loja` |
| `db` | Diz em que banco você está |
| `show collections` | Lista as coleções do banco atual |
| `db.produtos.find()` | Mostra fichas da coleção `produtos` |
| `it` | Mostra a próxima página do resultado |
| `cls` | Limpa a tela |
| `exit` | Sai |

## Uma conversa inteira

```js mongosh
use loja
db.produtos.insertMany([
  { nome: "Caneca", preco: 30 },
  { nome: "Boné", preco: 50 },
  { nome: "Mochila", preco: 180 }
])
```

O banco responde `acknowledged: true`, que quer dizer "recebido". Agora olhe em volta:

```js mongosh
show collections
db.produtos.find({ preco: { $lt: 100 } }, { _id: 0 })
```

O resultado:

```text resposta
produtos
[ { nome: 'Caneca', preco: 30 }, { nome: 'Boné', preco: 50 } ]
```

## É JavaScript

Variáveis, laços e funções funcionam:

```js mongosh
const caros = db.produtos.find({ preco: { $gte: 50 } }).toArray()
caros.map(p => `${p.nome}: R$ ${p.preco}`)
```

O resultado:

```text resposta
[ 'Boné: R$ 50', 'Mochila: R$ 180' ]
```

## Rodar um arquivo

Guarde os comandos em um arquivo e mande rodar. Aqui a resposta só aparece se você pedir com `print`:

```js total.js
const total = db.produtos.countDocuments()
print(`Temos ${total} produtos`)
```

```bash
mongosh loja total.js
```

```text saída
Temos 3 produtos
```

Para uma linha só, use `--eval`:

```bash
mongosh loja --quiet --eval 'db.produtos.countDocuments()'
```

## Quando travar

- **Três pontos (`...`) e nada acontece?** Faltou fechar uma chave ou um parêntese. Aperte Ctrl+C e escreva de novo.
- **Esqueceu o nome de um comando?** Digite `db.produtos.` e aperte Tab duas vezes.
- **Quer ajuda?** `help`, `db.help()` ou `db.produtos.help()`.

> [!nao] `use lojaa` com erro de digitação
>
> O `mongosh` não reclama: ele entra em um banco que **não existe**, e tudo parece vazio. Se os dados sumiram, digite `db` e confira o nome.

> [!atencao] O antigo se chamava `mongo`
>
> Tutoriais velhos usam o comando `mongo`, sem o `sh`. Ele foi removido na versão 6. Quase tudo funciona igual no `mongosh`.
