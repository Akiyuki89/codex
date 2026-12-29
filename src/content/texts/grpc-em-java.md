> [!definicao]
>
> **gRPC** é um jeito de um programa chamar um método de **outro** programa pela rede. Você descreve os métodos e as mensagens em um arquivo **.proto**, e uma ferramenta gera o código Java dos dois lados.

> [!analogia] O código dos pilotos
>
> Piloto e torre não conversam como nós. Existe um **livro** que os dois decoraram: cada situação tem uma frase certa, curta, na mesma ordem. Ninguém diz “oi, tudo bem, eu queria saber se dava para pousar”. Diz quatro palavras, e o outro lado já sabe onde cada uma se encaixa. É rápido e quase não dá margem a engano. Só que quem não leu o livro **não entende nada**.

```animacao
codigo-dos-pilotos-java
```

## O livro

```proto src/main/proto/cantina.proto
syntax = "proto3";
package cantina;
option java_multiple_files = true;
option java_package = "cantina.contrato";

service Estoque {
  rpc Consultar (Pedido) returns (Saldo);
  rpc Acompanhar (Pedido) returns (stream Saldo);
}

message Pedido { string produto = 1; }
message Saldo  { string produto = 1; int32 quantidade = 2; }
```

Os números, `= 1` e `= 2`, são o **lugar** de cada campo na mensagem. É por eles que o outro lado se guia, e não pelo nome. Por isso, um número usado **nunca** muda de dono.

No Initializr, escolha *gRPC Server*. O projeto já vem com o plugin que lê o `.proto` e gera as classes a cada compilação.

## O servidor

```java src/main/java/cantina/EstoqueService.java
package cantina;

import cantina.contrato.*;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
class EstoqueService extends EstoqueGrpc.EstoqueImplBase {
    private final Map<String, Integer> saldos = Map.of("café", 40, "pão", 12);

    @Override
    public void consultar(Pedido p, StreamObserver<Saldo> resposta) {
        Integer q = saldos.get(p.getProduto());
        if (q == null) {
            resposta.onError(Status.NOT_FOUND.withDescription("não vendo " + p.getProduto()).asRuntimeException());
            return;
        }
        resposta.onNext(Saldo.newBuilder().setProduto(p.getProduto()).setQuantidade(q).build());
        resposta.onCompleted();
    }

    @Override
    public void acompanhar(Pedido p, StreamObserver<Saldo> resposta) {
        for (int q = 3; q >= 1; q--) {
            resposta.onNext(Saldo.newBuilder().setProduto(p.getProduto()).setQuantidade(q).build());
        }
        resposta.onCompleted();
    }
}
```

`EstoqueImplBase`, `Pedido` e `Saldo` foram **gerados**. Você só preencheu os métodos. O `StreamObserver` é por onde a resposta sai: `onNext` manda, `onCompleted` encerra.

## O cliente

```java src/main/java/cantina/Cliente.java
package cantina;

import cantina.contrato.*;
import io.grpc.*;
import java.util.concurrent.TimeUnit;

class Cliente {
    public static void main(String[] args) {
        var canal = ManagedChannelBuilder.forTarget("localhost:9090").usePlaintext().build();
        var estoque = EstoqueGrpc.newBlockingStub(canal);

        var saldo = estoque.withDeadlineAfter(2, TimeUnit.SECONDS)
            .consultar(Pedido.newBuilder().setProduto("café").build());
        System.out.println("há " + saldo.getQuantidade() + ", em " + saldo.getSerializedSize() + " bytes");

        try {
            estoque.withDeadlineAfter(2, TimeUnit.SECONDS)
                .consultar(Pedido.newBuilder().setProduto("sushi").build());
        } catch (StatusRuntimeException e) {
            System.out.println(e.getStatus().getCode() + ": " + e.getStatus().getDescription());
        }

        estoque.withDeadlineAfter(2, TimeUnit.SECONDS)
            .acompanhar(Pedido.newBuilder().setProduto("pão").build())
            .forEachRemaining(s -> System.out.println("restam " + s.getQuantidade()));
        canal.shutdown();
    }
}
```

Rodando com `java src/main/java/cantina/Cliente.java`:

```text saída
há 40, em 9 bytes
NOT_FOUND: não vendo sushi
restam 3
restam 2
restam 1
```

A resposta inteira coube em poucos bytes, porque o nome dos campos **não viaja**. O mesmo em JSON, `{"produto":"café","quantidade":40}`, tem 35.

## O prazo

O `withDeadlineAfter` diz quanto você aceita esperar. O prazo viaja junto: se a torre chamar um terceiro, ele também sabe quanto tempo **resta**. Sem prazo, uma chamada pode esperar para sempre, e o padrão é **não ter** prazo.

## Quando usar

| Situação | Melhor |
| --- | --- |
| Programas seus conversando entre si, muito | **gRPC** |
| Mandar um fluxo contínuo de dados | **gRPC** |
| Linguagens diferentes, com o mesmo contrato | **gRPC** |
| API para o navegador | REST |
| API pública, para qualquer um | REST |
| Depurar com o `curl` | REST |

- [ ] Toda chamada tem prazo
- [ ] Número de campo removido fica como `reserved`
- [ ] Em produção, a conexão é cifrada, sem `usePlaintext`
- [ ] O `.proto` está em um lugar que os dois times veem

> [!nao] Proto3 e o valor zero
>
> Um campo não enviado chega como `0` ou `""`, e não como `null`. Se “não sei” é diferente de “zero”, marque o campo com `optional`.

> [!atencao] Um canal por chamada
>
> Abrir um canal é caro. Crie **um** ao abrir o programa e use sempre o mesmo. Ele aguenta milhares de chamadas ao mesmo tempo.
