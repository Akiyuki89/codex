> [!definicao]
>
> Uma operação é **idempotente** quando repeti-la **não muda nada** além da primeira vez. Buscar e apagar já são assim. Criar e cobrar não são, e precisam de ajuda: uma **chave** que identifica o pedido.

> [!analogia] O botão do elevador
>
> Você aperta o botão. Chega um vizinho apressado e aperta de novo. E de novo. O elevador vem **uma vez**. A luz acesa diz: “já anotei”. Agora imagine se cada aperto mandasse um elevador: seis cabines subindo para uma pessoa só. Um botão de “pagar” sem cuidado é assim. A tela travou, a pessoa apertou de novo, e a cobrança foi feita duas vezes.

```animacao
botao-do-elevador-java
```

## Por que chega duas vezes

- A pessoa clicou de novo
- A resposta se perdeu no caminho, e o celular [tentou outra vez](/conceitos/resiliencia-no-spring)
- O servidor da frente repetiu o pedido
- Uma fila entregou a mensagem em dobro

Em todos eles, a primeira vez **pode ter funcionado**. Quem repete não tem como saber.

## A chave

Quem chama inventa um código **antes** de tentar, e usa o mesmo em todas as tentativas daquele pagamento:

```http
POST /cobrancas
Idempotency-Key: 6f1c-pedido-41
Content-Type: application/json

{"cliente":"Bia","centavos":1500}
```

## Guardar no banco

```sql src/main/resources/db/migration/V1__cobrancas.sql
create table cobranca (
    id       bigint generated always as identity primary key,
    cliente  text not null,
    centavos int  not null
);
create table chave_usada (
    chave    text primary key,
    pedido   text not null,
    resposta text,
    criada   timestamptz not null default now()
);
```

A `primary key` é a peça que resolve tudo: o banco **não deixa** existir duas iguais.

```java src/main/java/cantina/Cobrancas.java
package cantina;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

record NovaCobranca(String cliente, int centavos) { }

@Service
class Cobrancas {
    private final JdbcClient banco;
    Cobrancas(JdbcClient banco) { this.banco = banco; }

    @Transactional
    public String cobrar(String chave, NovaCobranca nova) {
        int primeira = banco.sql("""
                insert into chave_usada (chave, pedido) values (?, ?)
                on conflict (chave) do nothing""")
            .params(chave, nova.toString()).update();

        if (primeira == 0) return repetida(chave, nova);

        long id = banco.sql("insert into cobranca (cliente, centavos) values (?, ?) returning id")
            .params(nova.cliente(), nova.centavos()).query(Long.class).single();
        String resposta = "cobrança " + id;
        banco.sql("update chave_usada set resposta = ? where chave = ?").params(resposta, chave).update();
        return resposta;
    }

    private String repetida(String chave, NovaCobranca nova) {
        record Usada(String pedido, String resposta) { }
        var antes = banco.sql("select pedido, resposta from chave_usada where chave = ?")
            .param(chave).query(Usada.class).single();
        if (!antes.pedido().equals(nova.toString())) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "esta chave já foi usada em outro pedido");
        }
        return antes.resposta();
    }
}
```

```java src/main/java/cantina/CobrancaController.java
package cantina;

import org.springframework.web.bind.annotation.*;

@RestController
class CobrancaController {
    private final Cobrancas cobrancas;
    CobrancaController(Cobrancas cobrancas) { this.cobrancas = cobrancas; }

    @PostMapping("/cobrancas")
    String cobrar(@RequestHeader("Idempotency-Key") String chave, @RequestBody NovaCobranca nova) {
        return cobrancas.cobrar(chave, nova);
    }
}
```

O `insert` devolve quantas linhas entraram. **1**: a chave é nova, siga. **0**: alguém já a usou, devolva o que foi respondido naquela vez.

## O teste

Vinte pedidos com a mesma chave, **ao mesmo tempo**:

```text saída
vinte pedidos iguais ao mesmo tempo:
  20 cobrança 1
outra chave:
  cobrança 2
chave velha, valor diferente:
  {"detail":"esta chave já foi usada em outro pedido","status":422,"title":"Unprocessable Content"}
cobranças no banco: 2
```

Os vinte receberam a mesma resposta, e o banco tem **uma** cobrança para eles.

Como o segundo sabia a resposta do primeiro, se chegaram juntos? O PostgreSQL faz o segundo `insert` **esperar** a transação do primeiro terminar. Se ela confirmar, o segundo recebe 0 e lê a resposta. Se ela falhar, a chave some junto, e o segundo passa a ser o primeiro.

## O jeito que falha

```java
if (!jaExiste(chave)) {      // dois perguntam ao mesmo tempo...
    gravar(chave);
    cobrar();                // ...e os dois cobram
}
```

Entre perguntar e gravar, cabe outro pedido. É a mesma [corrida](/conceitos/condicao-de-corrida-em-java) das threads, e um `synchronized` não ajuda quando há dois servidores.

## Quando o efeito é fora do banco

Se a cobrança acontece em **outra** empresa, a transação do seu banco não a alcança. Mande a **sua** chave para ela: as empresas de pagamento sérias aceitam uma. Se ela não aceitar, grave “vou cobrar” antes e confira depois o que realmente aconteceu.

- [ ] A chave é única no banco, por restrição
- [ ] A chave e o efeito estão na mesma transação
- [ ] Mesma chave com conteúdo diferente é recusada
- [ ] A chave é ligada a quem pediu, para ninguém ler a resposta de outro
- [ ] Chaves velhas são apagadas depois de alguns dias

> [!nao] Às vezes, há uma chave natural
>
> “Um pedido só pode ter uma cobrança” já é uma regra. Um `unique (pedido_id)` na tabela de cobranças resolve sem cabeçalho nenhum.

> [!atencao] Criar a chave no servidor
>
> Se cada tentativa recebe uma chave nova, nada é reconhecido como repetido. Ela tem que nascer com **quem chama**, antes da primeira tentativa.
