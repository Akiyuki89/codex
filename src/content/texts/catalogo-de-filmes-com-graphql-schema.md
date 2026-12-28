> [!definicao]
>
> O **schema** é a lista de tudo o que se pode pedir: tipos, campos e o que cada um devolve. Ele é o contrato entre quem faz a API e quem faz a tela.

> [!analogia] O letreiro do ônibus
>
> O letreiro diz “Praia, via Centro”. Não diz “carro 4.127, garagem 3, motorista Ivo”. A empresa troca o carro, a garagem e o motorista, e **o passageiro nem percebe**. Se o letreiro mostrasse o número do carro, cada troca deixaria gente parada no ponto.

```animacao
letreiro-do-onibus-graphql
```

## O arquivo

```graphql src/api/schema.graphql
type Query {
  "Um filme, ou nulo se não existir."
  filme(id: ID!): Filme
  "O catálogo, do melhor para o pior."
  filmes(genero: Genero, first: Int! = 20, after: String): FilmesConnection!
  "Quem está pedindo. Nulo para visitante."
  eu: Usuario
}

type Mutation {
  "Cria a crítica ou troca a que a pessoa já tinha feito deste filme."
  criticar(entrada: CriticarEntrada!): CriticarResposta!
}

enum Genero {
  COMEDIA
  DRAMA
  FICCAO
  TERROR
}

type Filme {
  id: ID!
  titulo: String!
  ano: Int!
  genero: Genero!
  diretor: Pessoa!
  "Média de 0 a 10. Nula enquanto ninguém criticou."
  nota: Float
  quantasCriticas: Int!
  "As mais novas primeiro."
  criticas(first: Int! = 10, after: String): CriticasConnection!
  "A crítica de quem está pedindo."
  minhaCritica: Critica
}

type Pessoa {
  id: ID!
  nome: String!
}

type Critica {
  id: ID!
  nota: Int!
  texto: String!
  criadaEm: String!
  autor: Usuario!
  filme: Filme!
  "Só para moderação. Nulo para os outros."
  denuncias: Int
}

type Usuario {
  id: ID!
  nome: String!
  "Só a própria pessoa e a moderação veem. Nulo para os outros."
  email: String
}

type PageInfo {
  hasNextPage: Boolean!
  endCursor: String
}
type FilmesConnection {
  edges: [FilmesEdge!]!
  pageInfo: PageInfo!
}
type FilmesEdge {
  cursor: String!
  node: Filme!
}
type CriticasConnection {
  edges: [CriticasEdge!]!
  pageInfo: PageInfo!
}
type CriticasEdge {
  cursor: String!
  node: Critica!
}

input CriticarEntrada {
  filmeId: ID!
  nota: Int!
  texto: String!
}
"Erro de quem preenche é resposta, e não falha."
type CriticarResposta {
  critica: Critica
  problemas: [Problema!]!
}
type Problema {
  campo: String!
  mensagem: String!
}
```

## O que ficou de fora do letreiro

No banco, a média de um filme não existe pronta: há uma `soma` e uma `quantas`. O schema mostra `nota`. No banco, a crítica tem `autor_id`. O schema mostra `autor`, a pessoa inteira.

Isso dá liberdade. Se um dia a nota passar a dar mais peso às críticas novas, nenhum aplicativo muda.

## Quando um campo pode ser nulo

| Campo | Nulo quer dizer |
| --- | --- |
| `Query.filme` | Este filme não existe |
| `Filme.nota` | Ninguém criticou ainda |
| `Usuario.email` | Você não pode ver |
| `Filme.diretor` | Nunca: tem `!` |

O `!` é uma promessa forte. Se um campo com `!` falhar, o erro **sobe** e apaga o pai, e o pai do pai, até achar alguém que possa ser nulo. Use onde a ausência seria mesmo um defeito.

## Dois tipos de erro

A pessoa escreveu nota 11. Isso não é falha do sistema: é o dia a dia de um formulário. A resposta traz `problemas`, com o nome do campo, e a tela mostra ao lado dele.

A lista `errors` do GraphQL fica para o resto: faltou entrar na conta, o cursor é inválido, algo quebrou.

A vantagem aparece no aplicativo. `problemas` está no schema, com tipo, e o editor completa sozinho. O que vem em `errors` é texto livre.

## A lista que é uma página

`filmes` e `criticas` devolvem uma **conexão**: as pontas em `edges`, e em `pageInfo` se há mais. São os nomes combinados pela comunidade, e várias bibliotecas de tela já os entendem. Explicamos esse formato em [connections](/conceitos/connections-do-relay).

`filmes(first: Int! = 20)` já nasce com limite. Ninguém consegue pedir “tudo” sem querer.

> [!nao] Copiar as tabelas para o schema
>
> Existem ferramentas que geram o schema a partir do banco. É rápido, e prende a API ao banco para sempre. Renomear uma coluna passa a quebrar aplicativos na rua.

> [!atencao] Mudar depois de publicar
>
> Somar campos é seguro. Tirar um campo pede aviso, com `@deprecated`, e paciência. O pacote `graphql` tem a função `findBreakingChanges`, que compara dois schemas. Vale ligá-la à entrega: é um dos [desafios do fim](/conceitos/catalogo-de-filmes-com-graphql-testes-e-entrega).
