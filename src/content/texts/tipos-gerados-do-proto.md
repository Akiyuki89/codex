> [!definicao]
>
> O `.proto` pode ser lido **ao iniciar** (dinâmico) ou transformado em código **antes** (gerado). O segundo dá tipos ao TypeScript.

> [!analogia] Receita na parede ou decorada
>
> Ler a receita na hora funciona, mas você só descobre que faltou ovo **com a massa na tigela**. Conferir a lista antes evita isso.

## As opções no Node

| Ferramenta | O que gera | Combina com |
| --- | --- | --- |
| `proto-loader-gen-types` | Só os tipos | `@grpc/grpc-js` dinâmico |
| `ts-proto` | Código e interfaces simples | `grpc-js` e NestJS |
| `protoc-gen-es` | Código do Buf | Connect, navegador |

## Só os tipos

Já vem com o proto-loader:

```bash
npx proto-loader-gen-types --longs=String --enums=String --oneofs --grpcLib=@grpc/grpc-js --outDir=src/tipos proto/loja.proto
```

```ts
export interface Pedido__Output {
  id?: string;
  status?: Status__Output;
  totalCentavos?: string; // int64 lido como texto
}
```

As opções precisam ser **as mesmas** do `loadSync`. Se um diz `longs: String` e o outro não, o tipo **mente**.

## Com o ts-proto

```yaml buf.yaml
version: v2
modules:
  - path: proto # sem isto, ele lê também o node_modules
```

```yaml buf.gen.yaml
version: v2
plugins:
  - local: ./node_modules/.bin/protoc-gen-ts_proto
    out: src/gerado
    opt: [outputServices=grpc-js, forceLong=string, esModuleInterop=true]
```

```bash
npx @bufbuild/buf generate
```

## No CI

```bash
npm run proto:gerar
git diff --exit-code src/gerado # falha se alguém esqueceu de gerar
```

> [!nao] Editar o arquivo gerado
>
> A próxima geração apaga. Precisa de algo a mais? Crie uma função **ao lado**.
