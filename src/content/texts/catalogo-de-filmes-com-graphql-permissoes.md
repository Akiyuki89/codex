> [!definicao]
>
> **Permissão por campo** é decidir, no ponto em que um dado sai, se aquela pessoa pode vê-lo. A decisão não depende da tela nem do caminho usado para chegar ali.

> [!analogia] O boletim na reunião de pais
>
> Na reunião, a professora tem uma pasta com todos os boletins. Ela não proíbe a entrada de ninguém. Cada pai recebe **só o do seu filho**. A coordenadora pode ver todos. Tanto faz se a pergunta veio na sala, no corredor ou por bilhete: a regra é da pasta, e não da porta.

```animacao
boletim-na-reuniao-graphql
```

## Por que a porta não basta

Numa API comum, proteger `/usuarios/7` resolve. Aqui, o leitor 7 aparece em:

```graphql
{
  eu { email }
  filme(id: 1) {
    minhaCritica { autor { email } }
    criticas { edges { node { autor { email } } } }
  }
}
```

Quem protegesse só `eu` deixaria o e-mail de **todo mundo** aberto pelas críticas. É um dos erros mais comuns em GraphQL.

## As regras

```ts src/dominio/critica.ts
export type Problema = { campo: string; mensagem: string }

/** As regras de uma crítica. Não sabem se ela veio por GraphQL, por formulário ou por teste. */
export function conferirCritica({ nota, texto }: { nota: number; texto: string }): Problema[] {
  const problemas: Problema[] = []
  if (!Number.isInteger(nota) || nota < 0 || nota > 10) problemas.push({ campo: 'nota', mensagem: 'A nota vai de 0 a 10.' })
  if (texto.trim().length < 10) problemas.push({ campo: 'texto', mensagem: 'Escreva pelo menos 10 letras.' })
  if (texto.length > 5000) problemas.push({ campo: 'texto', mensagem: 'O texto passa de 5.000 letras.' })
  return problemas
}

export type Leitor = { id: number; moderador: boolean } | null
export const podeVerEmail = (leitor: Leitor, donoId: number) => !!leitor && (leitor.moderador || leitor.id === donoId)
export const podeVerDenuncias = (leitor: Leitor) => !!leitor?.moderador
```

Três linhas dizem quem vê o quê. Elas não sabem o que é uma consulta, e por isso servem também para um relatório ou para uma tela de administração.

## Os resolvedores

```ts src/api/resolvedores.ts
import { GraphQLError, type GraphQLFieldResolver } from 'graphql'
import type { Critica, Filme, Repositorio, Usuario } from '../dados/repositorio.ts'
import { conferirCritica, podeVerDenuncias, podeVerEmail, type Leitor } from '../dominio/critica.ts'
import { lerCursor, montarPagina } from '../dominio/pagina.ts'
import type { Carregadores } from './carregadores.ts'

export type Contexto = { leitor: Leitor; repositorio: Repositorio; carregar: Carregadores }
type Resolver<Pai, Args = object> = GraphQLFieldResolver<Pai, Contexto, Args>
type Pagina = { first: number; after?: string | null }
const tipar = <Pai>(campos: Record<string, Resolver<Pai, never>>) => campos as Record<string, Resolver<never, never>>

const MAIOR_PAGINA = 100
function conferirPagina({ first }: Pagina) {
  if (first < 1 || first > MAIOR_PAGINA) throw new GraphQLError(`first vai de 1 a ${MAIOR_PAGINA}`, { extensions: { code: 'PAGINA_INVALIDA' } })
}

/** Cada campo que não é uma coluna de mesmo nome tem a sua linha aqui. */
export const resolvedores: Record<string, Record<string, Resolver<never, never>>> = {
  Query: tipar<undefined>({
    filme: (_, { id }: { id: string }, { carregar }) => carregar.filmes.load(Number(id)),
    async filmes(_, args: Pagina & { genero?: string }, { repositorio, carregar }) {
      conferirPagina(args)
      const linhas = await repositorio.melhores(args.genero ?? null, args.first + 1, lerCursor(args.after))
      for (const filme of linhas) carregar.filmes.prime(filme.id, filme)
      return montarPagina(linhas, args.first, (f) => [f.ordem, f.id])
    },
    eu: (_, __, { leitor, carregar }) => leitor && carregar.usuarios.load(leitor.id),
  }),
  Filme: tipar<Filme>({
    diretor: (filme, _, { carregar }) => carregar.pessoas.load(filme.diretor_id),
    nota: (filme) => (filme.quantas ? Math.round((filme.soma / filme.quantas) * 10) / 10 : null),
    quantasCriticas: (filme) => filme.quantas,
    async criticas(filme, args: Pagina, { carregar }) {
      conferirPagina(args)
      const linhas = await carregar.criticas.load({ filmeId: filme.id, first: args.first, after: args.after ?? null })
      return montarPagina(linhas, args.first, (c) => [c.criada_em, c.id])
    },
    minhaCritica: (filme, _, { carregar }) => carregar.minhas.load(filme.id),
  }),
  Critica: tipar<Critica>({
    criadaEm: (critica) => critica.criada_em,
    autor: (critica, _, { carregar }) => carregar.usuarios.load(critica.autor_id),
    filme: (critica, _, { carregar }) => carregar.filmes.load(critica.filme_id),
    denuncias: (critica, _, { leitor }) => (podeVerDenuncias(leitor) ? critica.denuncias : null),
  }),
  Usuario: tipar<Usuario>({
    email: (usuario, _, { leitor }) => (podeVerEmail(leitor, usuario.id) ? usuario.email : null),
  }),
  Mutation: tipar<undefined>({
    criticar(_, { entrada }: { entrada: { filmeId: string; nota: number; texto: string } }, { leitor, repositorio, carregar }) {
      if (!leitor) throw new GraphQLError('Entre na sua conta para criticar.', { extensions: { code: 'SEM_LOGIN' } })
      const problemas = conferirCritica(entrada)
      if (problemas.length) return { critica: null, problemas }
      const critica = repositorio.gravarCritica(Number(entrada.filmeId), leitor.id, entrada.nota, entrada.texto.trim())
      if (!critica) return { critica: null, problemas: [{ campo: 'filmeId', mensagem: 'Este filme não está no catálogo.' }] }
      carregar.filmes.clear(critica.filme_id) // a média mudou
      return { critica, problemas }
    },
  }),
}
```

Um **resolvedor** é a função que responde por um campo. Os que têm uma coluna de mesmo nome, como `titulo`, nem aparecem: o `graphql` lê direto.

Repare em `email`. Ele devolve nulo quando a pessoa não pode ver, sem erro. Foi uma escolha. Numa página com cinquenta críticas, cinquenta erros iguais encheriam a resposta. A descrição do campo, no schema, avisa o que o nulo quer dizer.

Já `criticar` sem entrar na conta é erro mesmo, com código. Ali a pessoa **pediu** uma ação que não aconteceu.

## A gravação

Em `gravarCritica`, no [repositório](/conceitos/catalogo-de-filmes-com-graphql-lotes), a crítica e a `soma` do filme mudam juntas. Se a segunda falhar, a primeira é desfeita.

A mesma pessoa que critica de novo **troca** a sua nota. Somar outra vez contaria dobrado. Por isso o código lê a nota antiga antes, dentro da mesma transação. O teste recalcula todas as médias do zero e compara.

Depois de gravar, há uma linha discreta: `carregar.filmes.clear`. O carregador guarda o que já buscou. Num pedido com duas críticas seguidas, a segunda mostraria a média velha.

> [!nao] Esconder só no aplicativo
>
> “A tela não mostra o e-mail” não protege nada. Qualquer pessoa abre a aba de rede do navegador, copia o pedido e acrescenta um campo.

> [!atencao] Um cuidado com a ordenação
>
> Permissão no campo não cobre tudo. Se existisse `usuarios(ordenarPor: EMAIL)`, a ordem da lista entregaria pistas, mesmo com o campo nulo. O filtro e a ordenação também precisam da regra.
