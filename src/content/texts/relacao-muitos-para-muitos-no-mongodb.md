> [!definicao]
>
> Na relação **muitos para muitos**, os dois lados têm vários do outro: cada livro tem vários autores, e cada autor tem vários livros.

> [!analogia] Crachás e salas
>
> Cada pessoa tem um crachá com as salas em que pode entrar: três ou quatro. Seria estranho cada sala ter uma lista com **cinco mil nomes** na porta. A lista curta vai no crachá.

```animacao
crachas-e-salas-mongodb
```

## A lista no lado menor

Um aluno faz uns 5 cursos. Um curso tem 5 mil alunos. A lista vai no **aluno**:

```js mongosh
db.cursos.insertMany([{ _id: "js", nome: "JavaScript" }, { _id: "py", nome: "Python" }]).acknowledged
db.alunos.insertMany([
  { _id: 1, nome: "Ana", cursos: ["js", "py"] },
  { _id: 2, nome: "Beto", cursos: ["py"] }
]).acknowledged
db.alunos.createIndex({ cursos: 1 })
```

As duas perguntas saem daí:

```js mongosh
db.cursos.find({ _id: { $in: db.alunos.findOne({ _id: 1 }).cursos } })
db.alunos.find({ cursos: "py" }, { nome: 1 })
```

O resultado:

```text resposta
[ { _id: 'js', nome: 'JavaScript' }, { _id: 'py', nome: 'Python' } ]
[ { _id: 1, nome: 'Ana' }, { _id: 2, nome: 'Beto' } ]
```

- "Que cursos a Ana faz?" segue a lista.
- "Quem faz Python?" busca **dentro** das listas, com o [índice multikey](/conceitos/indice-multikey).

## Quando a ligação tem vida própria

A matrícula tem data, nota e situação. Isso não é do aluno nem do curso. Então ela vira uma ficha:

```js mongosh
db.matriculas.insertOne({
  _id: { aluno: 1, curso: "js" },
  alunoNome: "Ana", cursoNome: "JavaScript",
  desde: new Date("2026-02-01"), progresso: 0.4
}).acknowledged
db.matriculas.createIndex({ "_id.curso": 1, progresso: -1 })
db.matriculas.find({ "_id.curso": "js" }, { alunoNome: 1, progresso: 1 })
```

O resultado:

```text resposta
[
  { _id: { aluno: 1, curso: 'js' }, alunoNome: 'Ana', progresso: 0.4 }
]
```

O `_id` com os dois códigos impede matricular duas vezes. Os nomes copiados evitam duas buscas a mais.

## Decidir

```ramos
A ligação tem dados dela?
Não, e um lado tem poucas -> Lista de _id nesse lado
Não, e os dois têm muitas -> Coleção de ligação
Sim, como data, nota ou papel -> Coleção de ligação
```

> [!nao] Lista dos dois lados
>
> Guardar os cursos no aluno **e** os alunos no curso parece prático. Aí, cada matrícula precisa mudar duas fichas, e um dia uma das duas falha. Escolha um lado, ou use uma [transação](/conceitos/transacao-com-varios-documentos).

> [!atencao] Mais de um nível
>
> "Amigos dos amigos" e "cursos que pedem outros cursos" seguem ligações em cadeia. Para isso existe o [`$graphLookup`](/conceitos/graphlookup).
