> [!definicao]
>
> Um contrato é **compatível** quando quem usa a versão antiga continua funcionando com a nova. Você atualiza a central hoje. O celular do entregador, só quando ele quiser.

> [!analogia] Os números da rua
>
> Na rua de Dona Nena, a casa 14 foi demolida. A prefeitura não deu o número 14 para o prédio novo. Se desse, as cartas antigas chegariam **na casa errada**, e ninguém devolveria. O número ficou vago para sempre. Casa nova ganha número novo, no fim da rua.

```animacao
numeros-da-rua-grpc
```

## O primeiro contrato

```proto contrato/frota-inicial.proto
syntax = "proto3";
package frota.v1;

// A primeira versão, congelada no dia em que foi publicada. Há aplicativo na rua que só conhece esta.
service Rastreio {
  rpc Acompanhar(stream AcompanharRequest) returns (stream AcompanharResponse);
}

message Ponto {
  sint32 lat_e6 = 1;
  sint32 lon_e6 = 2;
}

enum Veiculo {
  VEICULO_UNSPECIFIED = 0;
  VEICULO_MOTO = 1;
  VEICULO_BICICLETA = 2;
}

message AcompanharRequest {
  string entregador_id = 1;
  uint32 sequencia = 2;
  Ponto ponto = 3;
  string telefone = 4;
  Veiculo veiculo = 5;
}

message Entrega {
  string id = 1;
  Ponto retirada = 2;
  Ponto destino = 3;
}

message AcompanharResponse {
  uint32 confirmada_ate = 1;
  Entrega entrega = 2;
}
```

Este arquivo é uma fotografia. Ele nunca muda, porque há aplicativos na rua que só conhecem isto.

## O que mudou de lá para cá

| Mudança | Por que é segura |
| --- | --- |
| Entrou `bateria`, número 6 | Quem não conhece o número pula o campo |
| Entrou `VEICULO_CARRO` | É um valor novo, com número novo |
| Entraram `Rotas`, `Despacho` e `Assistir` | O cliente antigo não chama |
| Saiu `telefone`, número 4 | O número e o nome ficaram **reservados** |

O perigo da última linha é silencioso. Sem a reserva, alguém criaria em um ano um campo 4 chamado `observacao`. Os aplicativos antigos mandariam **telefones** ali, e nada daria erro.

## O conferente

```ts ferramentas/compativel.ts
import protobuf from 'protobufjs'

/** Lista o que, na versão nova, quebraria quem ainda usa a antiga. */
export function quebras(antigo: protobuf.Root, novo: protobuf.Root): string[] {
  const achadas: string[] = []
  const procurar = (grupo: protobuf.NamespaceBase) => {
    for (const velho of grupo.nestedArray) {
      const nome = velho.fullName
      const atual = novo.lookup(nome)
      if (velho instanceof protobuf.Type) {
        if (!(atual instanceof protobuf.Type)) achadas.push(`${nome} sumiu`)
        else for (const campo of velho.fieldsArray) conferirCampo(nome, campo, atual)
      } else if (velho instanceof protobuf.Enum) {
        const valores = atual instanceof protobuf.Enum ? atual.values : {}
        for (const [rotulo, numero] of Object.entries(velho.values)) if (valores[rotulo] !== numero) achadas.push(`${nome}.${rotulo} mudou de número ou sumiu`)
      } else if (velho instanceof protobuf.Service) {
        for (const m of velho.methodsArray) {
          const igual = atual instanceof protobuf.Service && atual.methods[m.name]
          const forma = (x: protobuf.Method) => [x.requestType, x.responseType, !!x.requestStream, !!x.responseStream].join()
          if (!igual || forma(igual) !== forma(m)) achadas.push(`${nome}/${m.name} mudou ou sumiu`)
        }
      } else if (velho instanceof protobuf.Namespace) procurar(velho)
    }
  }
  function conferirCampo(nome: string, campo: protobuf.Field, atual: protobuf.Type) {
    const agora = atual.fieldsById[campo.id]
    if (!agora) {
      // Conferimos à mão: o isReservedId da biblioteca não reconhece um número reservado sozinho.
      const guardado = atual.reserved?.some((r) => typeof r !== 'string' && r[0]! <= campo.id && campo.id <= r[1]!)
      if (!guardado || !atual.isReservedName(campo.name)) achadas.push(`${nome}.${campo.name} saiu sem reservar o número ${campo.id} e o nome`)
    } else if (agora.type !== campo.type || agora.repeated !== campo.repeated) achadas.push(`${nome}.${campo.name}, número ${campo.id}: era ${campo.type}, virou ${agora.type}`)
  }
  procurar(antigo)
  return achadas
}

if (import.meta.main) {
  const [antigo, novo] = await Promise.all(process.argv.slice(2, 4).map((arquivo) => protobuf.load(arquivo)))
  const lista = quebras(antigo!, novo!)
  console.log(lista.length ? lista.join('\n') : 'o contrato novo atende quem usa o antigo')
  process.exitCode = lista.length ? 1 : 0
}
```

```text npm run contrato
o contrato novo atende quem usa o antigo
```

Ele roda antes dos testes. Se alguém trocar o número de um campo, a mudança nem chega a ser revista.

```ts testes/contrato.test.ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import protobuf from 'protobufjs'
import { quebras } from '../ferramentas/compativel.ts'

const antigo = readFileSync('contrato/frota-inicial.proto', 'utf8')
const novo = readFileSync('proto/frota/v1/frota.proto', 'utf8')
const ler = (texto: string) => protobuf.parse(texto).root
const comTroca = (de: string, para: string) => {
  assert.ok(novo.includes(de))
  return quebras(ler(antigo), ler(novo.replace(de, para)))
}

test('o contrato de hoje atende quem ainda usa o primeiro', () => {
  assert.deepEqual(quebras(ler(antigo), ler(novo)), [])
})

test('cada jeito de quebrar o contrato é acusado', () => {
  const casos: [string, string, RegExp][] = [
    ['uint32 sequencia = 2', 'string sequencia = 2', /era uint32, virou string/],
    ['uint32 sequencia = 2', 'uint32 sequencia = 9', /sequencia saiu sem reservar/],
    ['  reserved 4;\n', '', /telefone saiu sem reservar/],
    ['VEICULO_MOTO = 1', 'VEICULO_MOTO = 7', /VEICULO_MOTO mudou de número/],
    ['rpc Acompanhar(stream AcompanharRequest)', 'rpc Acompanhar(AcompanharRequest)', /Acompanhar mudou/],
  ]
  for (const [de, para, mensagem] of casos) assert.match(comTroca(de, para).join('\n'), mensagem)
})
```

O segundo teste quebra o contrato de cinco jeitos e confere se cada um é acusado.

> [!atencao] Um defeito de biblioteca, achado de passagem
>
> A primeira versão usava `isReservedId`, do `protobufjs`. Ela dizia que o número 4 não estava reservado. Na versão 7.6.6, essa função não reconhece um número sozinho, só faixas. Por isso a conta é feita à mão, com um comentário no lugar.

## O cliente do passado

O conferente lê os arquivos. O teste definitivo é outro: abrir uma ligação com o contrato velho e trabalhar. Ele está em [testes e entrega](/conceitos/frota-de-entregas-com-grpc-testes-e-entrega). A moto antiga manda telefone, recebe a entrega e ignora os dois campos que não conhece.

> [!nao] Mudar o nome é de graça?
>
> Na rede, sim: só viaja o número. No código de todo mundo que gera tipos, não. E se alguém usa a versão em JSON do contrato, o nome viaja. Trate nome como parte do contrato.

> [!atencao] Em equipe, use uma ferramenta pronta
>
> O `buf breaking` faz esta conferência com dezenas de regras. O nosso conferente cobre só as principais. Não rodamos o `buf` neste projeto.
