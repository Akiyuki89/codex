> [!definicao]
>
> Uma relação **um para um** liga uma coisa a **exatamente uma** outra: uma pessoa e o seu perfil, um produto e a sua ficha técnica.

> [!analogia] Capa e contracapa
>
> Um livro tem uma contracapa. Ninguém guarda a contracapa em outra prateleira. Mas o **manual de 600 páginas** que veio junto… esse talvez fique na caixa.

```animacao
capa-e-contracapa-mongodb
```

## O normal: uma ficha

```js mongosh
db.pessoas.insertOne({
  _id: 7,
  nome: "Bia",
  perfil: { bio: "Gosto de café", tema: "escuro", foto: "/f/7.jpg" }
}).acknowledged
db.pessoas.findOne({ _id: 7 }).perfil.tema
```

O resultado:

```text resposta
escuro
```

No SQL, seriam duas tabelas e uma junção. Aqui, uma leitura.

## Três motivos para separar

| Motivo | Exemplo |
| --- | --- |
| A parte é **grande** e quase ninguém abre | Produto e manual completo |
| A parte tem **outro sigilo** | Funcionário e dados médicos |
| As partes mudam em **ritmos** muito diferentes | Aparelho e última leitura |

O primeiro é o mais comum. O banco lê a ficha inteira para a memória, mesmo que você só queira o nome. Tirar 200 KB de manual da ficha deixa caber muito mais produtos na memória.

## Como separar

Use o **mesmo `_id`** nas duas coleções:

```js mongosh
db.produtos.insertOne({ _id: "tv-50", nome: "TV 50 polegadas", preco: 2100 }).acknowledged
db.manuais.insertOne({ _id: "tv-50", texto: "Capítulo 1..." }).acknowledged
db.manuais.findOne({ _id: "tv-50" })
```

O resultado:

```text resposta
{ _id: 'tv-50', texto: 'Capítulo 1...' }
```

Não é preciso um campo `produtoId` nem um índice a mais. E o banco garante que haja no máximo um manual por produto, porque o `_id` não se repete.

## Decidir

```ramos
A tela mostra as duas partes juntas?
Sim, quase sempre -> Uma ficha
Não, e a segunda é grande -> Duas coleções, mesmo _id
Não, e a segunda é sigilosa -> Duas coleções, com permissões diferentes
```

> [!nao] Separar "para organizar"
>
> `pessoas`, `perfis`, `preferencias` e `fotos`, cada uma com uma ficha por pessoa, viram quatro buscas para mostrar o menu. Agrupar com uma [ficha de dentro](/conceitos/documentos-aninhados) organiza igual, sem o custo.

> [!atencao] Se separou, grave na ordem certa
>
> Primeiro o manual, depois o produto. Se algo falhar no meio, sobra um manual sem produto, que ninguém vê. O contrário mostraria uma página quebrada.
