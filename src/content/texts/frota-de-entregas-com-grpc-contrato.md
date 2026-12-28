> [!definicao]
>
> O **contrato** é um arquivo `.proto`. Ele lista os serviços, as perguntas que aceitam e o formato de cada resposta. Dele saem os tipos, os clientes e a base dos servidores.

> [!analogia] A planta da tomada
>
> O eletricista de Belém e a fábrica de Joinville nunca se falaram. Mesmo assim, o ferro de passar **encaixa na parede**. Os dois seguiram o mesmo desenho, com a distância exata entre os pinos. Quem inventa um pino a mais descobre na hora, e não com o ferro na mão do cliente.

```animacao
desenho-da-tomada-grpc
```

## O arquivo

```proto proto/frota/v1/frota.proto
syntax = "proto3";
package frota.v1;

// Calcula o tempo de um caminho pela cidade.
service Rotas {
  rpc Calcular(CalcularRequest) returns (CalcularResponse);
}

// Escolhe quem vai buscar.
service Despacho {
  rpc Atribuir(AtribuirRequest) returns (AtribuirResponse);
}

// Conversa contínua com quem está na rua e com quem olha o mapa.
service Rastreio {
  rpc Acompanhar(stream AcompanharRequest) returns (stream AcompanharResponse);
  rpc Assistir(AssistirRequest) returns (stream AssistirResponse);
}

// Milionésimos de grau: um inteiro guarda dez centímetros de precisão.
message Ponto {
  sint32 lat_e6 = 1;
  sint32 lon_e6 = 2;
}

enum Veiculo {
  VEICULO_UNSPECIFIED = 0;
  VEICULO_MOTO = 1;
  VEICULO_BICICLETA = 2;
  VEICULO_CARRO = 3;
}

message CalcularRequest {
  Ponto de = 1;
  Ponto para = 2;
}
message CalcularResponse {
  uint32 segundos = 1;
}

message AtribuirRequest {
  // Quem pede inventa a chave. Repetir o pedido com a mesma chave devolve a mesma entrega.
  string chave = 1;
  Ponto retirada = 2;
  Ponto destino = 3;
}
message AtribuirResponse {
  Entrega entrega = 1;
  string entregador_id = 2;
}

message Entrega {
  string id = 1;
  Ponto retirada = 2;
  Ponto destino = 3;
  uint32 segundos = 4;
  // Verdadeiro quando o serviço de rotas não respondeu e o tempo é um palpite.
  bool palpite = 5;
}

message AcompanharRequest {
  reserved 4;
  reserved "telefone";
  string entregador_id = 1;
  uint32 sequencia = 2;
  Ponto ponto = 3;
  Veiculo veiculo = 5;
  optional uint32 bateria = 6;
}
message AcompanharResponse {
  uint32 confirmada_ate = 1;
  Entrega entrega = 2;
}

message AssistirRequest {}
message AssistirResponse {
  repeated Posicao posicoes = 1;
}
message Posicao {
  string entregador_id = 1;
  Ponto ponto = 2;
}
```

Algumas escolhas pesam por anos:

- **O pacote tem versão**, `frota.v1`. Uma mudança que quebre tudo vira `frota.v2`, e as duas convivem.
- **Cada chamada tem a sua mensagem de entrada e de saída.** Parece repetição. É o que permite crescer uma sem mexer nas outras.
- **`UNSPECIFIED = 0`** é o valor de quem não informou. Sem ele, todo mundo que esquecesse o campo seria uma moto.
- **`optional`** na bateria separa “zero por cento” de “não sei”.
- **Milionésimos de grau** em número inteiro. `-23.55052` vira `-23550520`, sem casas decimais que mudam no caminho.

## Os tipos

O comando `npm run gerar` lê o contrato e escreve os tipos em `src/gerado/`. A ferramenta vem com o pacote `@grpc/proto-loader`. Não é preciso instalar o compilador `protoc`.

As opções do comando e as do código precisam ser **as mesmas**. Se um lado diz que números longos são `Number` e o outro não, o TypeScript promete uma coisa e a execução entrega outra.

## A ligação

```ts src/contrato.ts
import { credentials, loadPackageDefinition, Server, ServerCredentials, status, type ChannelOptions } from '@grpc/grpc-js'
import { loadSync } from '@grpc/proto-loader'
import { fileURLToPath } from 'node:url'
import type { ProtoGrpcType } from './gerado/frota.ts'

/** O arquivo .proto é a única fonte. As mesmas opções valem para o gerador de tipos. */
export const abrirContrato = (arquivo: string) => loadPackageDefinition(loadSync(arquivo, { longs: Number, enums: String, defaults: true, oneofs: true }))
const caminho = fileURLToPath(new URL('../proto/frota/v1/frota.proto', import.meta.url))
export const { v1 } = (abrirContrato(caminho) as unknown as ProtoGrpcType).frota

/** Repetir só o que é seguro repetir, e só quando o servidor não chegou a atender. */
const repetir = (...metodos: { service: string; method: string }[]) => ({
  name: metodos,
  retryPolicy: { maxAttempts: 4, initialBackoff: '0.05s', maxBackoff: '0.5s', backoffMultiplier: 2, retryableStatusCodes: ['UNAVAILABLE'] },
})
const opcoes: ChannelOptions = {
  'grpc.service_config': JSON.stringify({
    methodConfig: [repetir({ service: 'frota.v1.Rotas', method: 'Calcular' }, { service: 'frota.v1.Despacho', method: 'Atribuir' })],
    // Se quase tudo está falhando, para de insistir: repetição em massa derruba quem tenta se levantar.
    retryThrottling: { maxTokens: 20, tokenRatio: 0.1 },
  }),
  'grpc.keepalive_time_ms': 20_000,
  'grpc.keepalive_timeout_ms': 5_000,
  'grpc.max_reconnect_backoff_ms': 5_000,
}
export const ligar = {
  rotas: (endereco: string) => new v1.Rotas(endereco, credentials.createInsecure(), opcoes),
  despacho: (endereco: string) => new v1.Despacho(endereco, credentials.createInsecure(), opcoes),
  rastreio: (endereco: string) => new v1.Rastreio(endereco, credentials.createInsecure(), opcoes),
}

export const abrir = (servidor: Server, porta: number) =>
  new Promise<number>((pronto, falhou) => servidor.bindAsync(`127.0.0.1:${porta}`, ServerCredentials.createInsecure(), (erro, real) => (erro ? falhou(erro) : pronto(real))))

export const erro = (code: status, details: string) => ({ code, details })
/** No fio todo campo de mensagem pode faltar. Aqui dentro, não. */
export function exigir<T>(valor: T | null | undefined, campo: string): T {
  if (valor === null || valor === undefined || valor === '') throw erro(status.INVALID_ARGUMENT, `faltou ${campo}`)
  return valor
}
```

A função `exigir` existe por uma característica do formato: **todo campo de mensagem pode faltar**. O contrato não sabe dizer “obrigatório”. Essa conferência é do código.

O `service_config` carrega as regras de repetição. Elas valem para todas as chamadas daqueles métodos, sem laço escrito à mão. Repare no que **não** está na lista: as linhas contínuas. Repetir uma conversa pela metade precisa de cuidado, e o [entregador](/conceitos/frota-de-entregas-com-grpc-posicoes) cuida da sua.

> [!nao] Reaproveitar a mesma mensagem em tudo
>
> É tentador usar `Entrega` como pergunta e como resposta. No dia em que a pergunta precisar de um campo a mais, ele aparece também na resposta, sem sentido. As ferramentas de conferência de estilo também recomendam pares próprios.

> [!atencao] Sem cadeado, por enquanto
>
> As ligações usam `createInsecure`, sem criptografia, e só atendem no próprio computador. Entre máquinas, troque por certificados. O assunto está em [segurança no gRPC](/conceitos/hardening-no-grpc).
