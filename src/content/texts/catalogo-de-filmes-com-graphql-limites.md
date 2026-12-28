> [!definicao]
>
> O **custo** de uma consulta é uma estimativa de quanto ela pode trazer, calculada só pelo texto. **Consultas conhecidas** são as que você publicou junto com o aplicativo. As outras nem são lidas.

> [!analogia] O orçamento antes da marreta
>
> O pedreiro sério olha a parede, mede e diz: “isso vai custar tanto”. Só depois pega a marreta. O outro começa a quebrar e vai contando. Quando o dinheiro acaba, a parede **já está no chão**.

```animacao
orcamento-antes-da-marreta-graphql
```

## A consulta que parece inocente

```graphql
{
  filmes(first: 100) { edges { node {
    criticas(first: 100) { edges { node {
      filme { criticas(first: 100) { edges { node { texto } } } }
    } } }
  } } }
}
```

Nenhuma página passa do limite de cem. Mas elas estão uma dentro da outra: cem vezes cem vezes cem.

```text resposta
Esta consulta pode trazer 3040301 campos. O limite é 3000.
```

## A conta

```ts src/api/custo.ts
import { getArgumentValues, getNamedType, isCompositeType, isObjectType, Kind, type DocumentNode, type GraphQLNamedType, type GraphQLSchema, type OperationDefinitionNode, type SelectionSetNode, type VariableValues } from 'graphql'

/**
 * Quantos campos a resposta pode ter, no pior caso, sem executar nada.
 * Dentro de uma página de 50, tudo conta 50 vezes. Uma página dentro da outra multiplica.
 */
export function medirCusto(schema: GraphQLSchema, documento: DocumentNode, operacao: OperationDefinitionNode, variaveis: VariableValues): number {
  const fragmentos = new Map(documento.definitions.flatMap((d) => (d.kind === Kind.FRAGMENT_DEFINITION ? [[d.name.value, d] as const] : [])))

  function somar(selecao: SelectionSetNode, tipo: GraphQLNamedType, vezes: number): number {
    let total = 0
    for (const no of selecao.selections) {
      if (no.kind === Kind.INLINE_FRAGMENT) total += somar(no.selectionSet, tipo, vezes)
      else if (no.kind === Kind.FRAGMENT_SPREAD) total += somar(fragmentos.get(no.name.value)!.selectionSet, tipo, vezes)
      else {
        total += vezes
        const campo = isObjectType(tipo) ? tipo.getFields()[no.name.value] : undefined
        if (!campo || !no.selectionSet) continue
        const dentro = getNamedType(campo.type)
        const { first } = getArgumentValues(campo, no, variaveis)
        // Quem é página multiplica o que vem dentro. O resto passa a conta adiante.
        if (isCompositeType(dentro)) total += somar(no.selectionSet, dentro, typeof first === 'number' ? vezes * Math.max(1, first) : vezes)
      }
    }
    return total
  }
  const raiz = schema.getRootType(operacao.operation)!
  return somar(operacao.selectionSet, raiz, 1)
}
```

A função anda pela consulta como se fosse executá-la. Em vez de buscar, multiplica. Dentro de uma página de 50, tudo conta 50 vezes.

A nossa página inicial custa 1.501. A página de um filme, 152. O limite de 3.000 dá folga ao que existe e segura o absurdo. O valor sai no cabeçalho `x-custo`: acompanhe, e você saberá quando uma tela engordar.

Os esconderijos mais comuns têm teste: pedir o mesmo campo com dois apelidos, esconder a lista num fragmento e mandar o tamanho por variável.

## Do texto à resposta

```ts src/api/executar.ts
import { buildSchema, execute, getOperationAST, getVariableValues, GraphQLError, isObjectType, parse, validate, validateSchema, type DocumentNode, type GraphQLFormattedError } from 'graphql'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import type { Repositorio } from '../dados/repositorio.ts'
import type { Leitor } from '../dominio/critica.ts'
import { CursorInvalido } from '../dominio/pagina.ts'
import { criarCarregadores } from './carregadores.ts'
import { medirCusto } from './custo.ts'
import { resolvedores, type Contexto } from './resolvedores.ts'

export function montarSchema() {
  const schema = buildSchema(readFileSync(new URL('./schema.graphql', import.meta.url), 'utf8'))
  for (const [nome, campos] of Object.entries(resolvedores)) {
    const tipo = schema.getType(nome)
    for (const [campo, resolver] of Object.entries(campos)) {
      const definicao = isObjectType(tipo) ? tipo.getFields()[campo] : undefined
      if (!definicao) throw new Error(`${nome}.${campo} tem código e não está no schema`)
      definicao.resolve = resolver as never
    }
  }
  const [erro] = validateSchema(schema)
  if (erro) throw erro
  return schema
}

export type Pedido = { id?: string; query?: string; variables?: Record<string, unknown>; operationName?: string }
export type Resposta = { status: number; corpo: { data?: unknown; errors?: GraphQLFormattedError[] }; custo: number }
type Opcoes = { repositorio: Repositorio; conhecidas?: Record<string, string>; aberto?: boolean; limite?: number; reclamar?: (codigo: string, erro: unknown) => void }

const recusa = (status: number, code: string, message: string): Resposta => ({ status, corpo: { errors: [{ message, extensions: { code } }] }, custo: 0 })

/** Da consulta em texto até a resposta. Nada aqui sabe o que é HTTP. */
export function criarExecutor({ repositorio, conhecidas = {}, aberto = false, limite = 3000, reclamar = console.error }: Opcoes) {
  const schema = montarSchema()
  function preparar(texto: string) {
    const documento = parse(texto, { maxTokens: 1000 })
    const erros = validate(schema, documento, undefined, { maxErrors: 5, hideSuggestions: !aberto })
    if (erros.length) throw erros
    return documento
  }
  // As conhecidas são lidas e conferidas uma vez, ao subir. Uma delas errada impede o servidor de nascer.
  const prontas = new Map(Object.entries(conhecidas).map(([id, texto]) => [id, preparar(texto)]))

  function mostrar(erro: GraphQLError): GraphQLFormattedError {
    const causa = erro.originalError
    if (causa instanceof CursorInvalido) return { ...erro.toJSON(), message: 'Este cursor não vale.', extensions: { code: 'CURSOR_INVALIDO' } }
    if (!causa || causa instanceof GraphQLError) return erro.toJSON()
    // Defeito nosso: o detalhe vai para o registro, e quem pediu recebe um número para citar.
    const codigo = randomUUID()
    reclamar(codigo, causa)
    return { message: 'Algo falhou aqui dentro.', path: erro.path, extensions: { code: 'INTERNO', codigo } }
  }

  return async function executar(pedido: Pedido, leitor: Leitor, sinal?: AbortSignal): Promise<Resposta> {
    let documento: DocumentNode | undefined = pedido.id ? prontas.get(pedido.id) : undefined
    if (!documento) {
      if (!aberto) return recusa(403, 'CONSULTA_DESCONHECIDA', 'Só as consultas publicadas com o aplicativo são aceitas.')
      try {
        documento = preparar(pedido.query ?? '')
      } catch (erros) {
        return { status: 400, corpo: { errors: [erros].flat().map((e) => (e as GraphQLError).toJSON()) }, custo: 0 }
      }
    }
    const operacao = getOperationAST(documento, pedido.operationName)
    if (!operacao) return recusa(400, 'OPERACAO_AUSENTE', 'Diga qual operação executar.')
    const variaveis = getVariableValues(schema, operacao.variableDefinitions ?? [], pedido.variables ?? {}, { hideSuggestions: !aberto })
    if (variaveis.errors) return { status: 400, corpo: { errors: variaveis.errors.map((e) => e.toJSON()) }, custo: 0 }
    const custo = medirCusto(schema, documento, operacao, variaveis.variableValues)
    if (custo > limite) return { ...recusa(400, 'CARA_DEMAIS', `Esta consulta pode trazer ${custo} campos. O limite é ${limite}.`), custo }

    const contextValue: Contexto = { leitor, repositorio, carregar: criarCarregadores(repositorio, leitor?.id ?? null) }
    try {
      const { data, errors } = await execute({ schema, document: documento, contextValue, variableValues: pedido.variables ?? {}, operationName: pedido.operationName, abortSignal: sinal, hideSuggestions: !aberto })
      return { status: 200, corpo: { data, ...(errors && { errors: errors.map(mostrar) }) }, custo }
    } catch (erro) {
      if (!sinal?.aborted) throw erro
      return { ...recusa(503, 'DEMOROU', 'A consulta passou do tempo.'), custo }
    }
  }
}
```

A ordem é a defesa. O mais barato vem primeiro:

**O que acontece com um pedido**

```fluxo
É uma consulta conhecida?
Se estiver aberto: lê, com no máximo mil palavras, e confere com o schema
As variáveis têm o tipo certo?
O custo cabe no limite?
Só agora vai ao banco, com prazo para terminar
```

A função `mostrar` cuida da saída. Um erro previsto passa. Um defeito nosso vira “Algo falhou aqui dentro”, com um código. Quem dá suporte procura o código no registro e acha o detalhe.

## As consultas do aplicativo

```graphql cliente/inicio.graphql
query Inicio($genero: Genero, $after: String) {
  filmes(genero: $genero, first: 50, after: $after) {
    edges {
      node {
        id
        titulo
        ano
        nota
        diretor { nome }
        criticas(first: 3) {
          edges { node { nota texto autor { nome } } }
        }
      }
    }
    pageInfo { hasNextPage endCursor }
  }
}
```

```graphql cliente/filme.graphql
query PaginaDoFilme($id: ID!, $after: String) {
  eu { nome }
  filme(id: $id) {
    titulo
    nota
    quantasCriticas
    diretor { nome }
    minhaCritica { nota texto }
    criticas(first: 10, after: $after) {
      edges { cursor node { id nota texto criadaEm denuncias autor { nome email } } }
      pageInfo { hasNextPage endCursor }
    }
  }
}
```

```graphql cliente/criticar.graphql
mutation Criticar($entrada: CriticarEntrada!) {
  criticar(entrada: $entrada) {
    critica { nota texto filme { nota quantasCriticas } }
    problemas { campo mensagem }
  }
}
```

```ts ferramentas/registrar.ts
import { parse, print, stripIgnoredCharacters } from 'graphql'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

/** Junta as consultas do aplicativo numa lista. O nome de cada uma é o resumo do próprio texto. */
const conhecidas: Record<string, string> = {}
for (const nome of readdirSync('cliente').filter((n) => n.endsWith('.graphql'))) {
  const texto = stripIgnoredCharacters(print(parse(readFileSync(`cliente/${nome}`, 'utf8'))))
  const id = createHash('sha256').update(texto).digest('hex')
  conhecidas[id] = texto
  console.log(`${nome} ${id.slice(0, 12)}… ${texto.length} letras`)
}
writeFileSync('consultas.json', JSON.stringify(conhecidas, null, 2))
```

O programa lê a pasta, tira os espaços e dá a cada texto um código, feito do próprio conteúdo. Mudou uma letra, mudou o código. O aplicativo manda só ele:

```json
{ "id": "eeb04db29a06…", "variables": { "genero": "DRAMA" } }
```

O servidor lê e confere as conhecidas **ao subir**. Se alguém tirou do schema um campo que o aplicativo usa, o servidor não nasce. Melhor descobrir na entrega do que no celular de alguém.

> [!nao] Guardar qualquer consulta que chegar
>
> Existe um modo automático, em que o cliente registra a consulta na primeira vez. Economiza dados, e não protege: um atacante também registra a dele. A lista fechada vem da **entrega**, e não da rede.

> [!atencao] Aplicativos antigos
>
> O celular de alguém pode ter a versão de seis meses atrás, com códigos que a pasta não tem mais. Guarde a lista de cada entrega e aceite todas por um tempo. Aqui só existe a lista atual.
