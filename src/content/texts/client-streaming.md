> [!definicao]
>
> Em **client streaming**, o cliente envia **várias** mensagens, e o servidor devolve **uma** resposta ao final.

> [!analogia] A mudança de casa
>
> As caixas chegam uma a uma. Só quando a última entra, o responsável confere a lista e assina: "42 caixas, tudo certo".

## Enviar um arquivo

```proto
message EnviarArquivoRequest {
  oneof parte {
    Inicio inicio = 1; // só na primeira
    bytes pedaco = 2;
  }
}
message Inicio { string nome = 1; int64 tamanho = 2; }
```

```ts
async function EnviarArquivo(chamada, responder) {
  let recebidos = 0;
  try {
    for await (const { inicio, pedaco } of chamada) {
      if (inicio) { await abrir(inicio.nome); continue; }
      recebidos += pedaco.length;
      if (recebidos > LIMITE) {
        return responder({ code: grpc.status.INVALID_ARGUMENT, details: "arquivo grande demais" });
      }
      await gravar(pedaco); // só pede o próximo depois de gravar
    }
    responder(null, { recebidos });
  } catch (erro) {
    await descartarParcial(); // o cliente caiu no meio
  }
}
```

O `for await` já controla o ritmo: enquanto você grava, o cliente **espera**.

## Cuidados

| Risco | O que fazer |
| --- | --- |
| Confiar no tamanho que o cliente disse | Conte os bytes recebidos |
| Juntar tudo na memória | Grave conforme chega |
| Caiu no pedaço 900 de 1000 | Apague o parcial, ou permita retomar |
| Um item inválido em mil | Decida antes: recusa tudo ou relata no resumo |

> [!sim] Pedaços de 16 a 64 KB
>
> Pequeno demais desperdiça, e grande demais ocupa memória.

> [!atencao] Para arquivos de verdade
>
> Um envio direto ao S3, com [URL assinada](/conceitos/amazon-s3), tira esse peso do seu serviço.
