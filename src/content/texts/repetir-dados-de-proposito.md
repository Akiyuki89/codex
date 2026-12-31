> [!definicao]
>
> **Desnormalizar** é guardar o mesmo dado em mais de um lugar, **de propósito**, para ler tudo de uma vez.

> [!analogia] Telefone colado na geladeira
>
> O número do pediatra está na agenda e também **na geladeira**. Quando a criança tem febre, você não procura a agenda. Se o pediatra trocar de número, são dois lugares para corrigir. Vale a pena.

```animacao
telefone-na-geladeira-mongodb
```

## Dois tipos de cópia

| Tipo | Exemplo | Quando o original muda |
| --- | --- | --- |
| **Foto** do momento | Preço do item no pedido | **Não** mexe: foi o que a pessoa pagou |
| **Atalho** de leitura | Nome do autor no post | Precisa atualizar |

Confundir os dois é sério. Se o preço da caneca subir hoje, o pedido de ontem **não pode** mudar.

## Vale a pena?

Faça a conta com números do seu sistema:

```ramos
Quantas leituras para cada mudança?
Mil leituras para uma mudança -> Copie
Dez para uma -> Pense; talvez um $lookup baste
Muda tanto quanto é lido -> Não copie
```

## Atualizar as cópias

```js mongosh
db.pessoas.insertOne({ _id: 7, nome: "Bia" }).acknowledged
db.posts.insertMany([
  { _id: 1, autor: { _id: 7, nome: "Bia" } },
  { _id: 2, autor: { _id: 7, nome: "Bia" } },
  { _id: 3, autor: { _id: 9, nome: "Caio" } }
]).acknowledged
db.pessoas.updateOne({ _id: 7 }, { $set: { nome: "Bia Lima" } }).modifiedCount
db.posts.updateMany({ "autor._id": 7 }, { $set: { "autor.nome": "Bia Lima" } }).modifiedCount
db.posts.find()
```

O resultado:

```text resposta
1
2
[
  { _id: 1, autor: { _id: 7, nome: 'Bia Lima' } },
  { _id: 2, autor: { _id: 7, nome: 'Bia Lima' } },
  { _id: 3, autor: { _id: 9, nome: 'Caio' } }
]
```

O `_id` do autor ficou junto da cópia. É ele que permite achar todas.

## Quando atualizar

| Jeito | Atraso | Bom para |
| --- | --- | --- |
| Na mesma hora, com transação | Nenhum | Poucas cópias, dado sério |
| Logo depois, por uma fila | Segundos | Muitas cópias |
| Ouvindo as mudanças, com [change streams](/conceitos/change-streams) | Segundos | Várias coleções que copiam |
| Uma rotina da madrugada | Horas | Números que podem atrasar |

Uma foto velha do perfil por dez segundos não machuca ninguém. Um saldo velho, sim.

> [!nao] Copiar a ficha inteira
>
> Copie só o que a **tela mostra**: nome e foto, e não e-mail, endereço e senha. Cada campo a mais é um campo para atualizar e um dado pessoal espalhado.

> [!atencao] Escreva quem manda
>
> Em um documento do projeto, anote: "o nome da pessoa é da coleção `pessoas`; as cópias estão em `posts` e `comentarios`". Sem isso, daqui a um ano ninguém sabe qual está certa.
