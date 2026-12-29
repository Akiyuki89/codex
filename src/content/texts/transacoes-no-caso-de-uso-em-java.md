> [!definicao]
>
> A **transação** deve cobrir **um caso de uso inteiro**: ou tudo o que ele grava vale, ou nada. Por isso ela começa na borda dele, e não dentro de cada repositório.

> [!analogia] O casamento no cartório
>
> O juiz abre o livro. A noiva assina, o noivo assina, duas testemunhas assinam. Só então **vale**. Se o noivo desiste na segunda assinatura, não existe “meio casamento”: rasga-se a folha. Imagine se cada assinatura valesse sozinha, na hora. Haveria uma noiva casada com ninguém. Quem abre e fecha o livro não é cada pessoa que assina. É quem conduz a **cerimônia**.

```animacao
casamento-no-cartorio-java
```

## O estrago

Transferir um item de um pedido para outro grava **dois** pedidos. Sem transação na borda, cada `guardar` vale por si:

```java src/main/java/cantina/aplicacao/MoverItens.java
package cantina.aplicacao;

/** Passa todos os itens de um pedido para outro, e fecha o de destino. */
public class MoverItens {
    private final Pedidos pedidos;

    public MoverItens(Pedidos pedidos) { this.pedidos = pedidos; }

    public void executar(int de, int para) {
        var origem = pedidos.comNumero(de).orElseThrow(() -> new PedidoNaoEncontrado(de));
        var destino = pedidos.comNumero(para).orElseThrow(() -> new PedidoNaoEncontrado(para));
        var itens = origem.esvaziar();
        pedidos.guardar(origem);              // 1ª gravação
        itens.forEach(destino::adicionar);    // e se o destino já foi fechado?
        destino.fechar();
        pedidos.guardar(destino);             // 2ª gravação
    }
}
```

## O Spring por fora

Não queremos `@Transactional` importado na `aplicacao`. Então, **embrulhe na montagem**, que já é do lado de fora:

```java src/main/java/cantina/config/Montagem.java
package cantina.config;

import cantina.aplicacao.*;
import org.springframework.context.annotation.*;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
class Montagem {
    @Bean MoverItens semTransacao(Pedidos pedidos) { return new MoverItens(pedidos); }

    @Bean MoverItens comTransacao(Pedidos pedidos, TransactionTemplate transacao) {
        return new MoverItens(pedidos) {
            @Override public void executar(int de, int para) {
                transacao.executeWithoutResult(t -> super.executar(de, para));
            }
        };
    }
}
```

(`esvaziar()` é um método novo do `Pedido`: devolve os itens e fica sem nenhum.)

O pedido 2 já está fechado, e o caso de uso falha no meio:

```text saída
semTransacao: o pedido 2 já foi fechado
  itens no pedido da Bia: 0
comTransacao: o pedido 2 já foi fechado
  itens no pedido da Bia: 2
```

Sem a transação, os itens da Bia **sumiram**: saíram do primeiro e nunca chegaram ao segundo. Com ela, tudo voltou.

## Três jeitos de pôr

| Jeito | Prós | Contras |
| --- | --- | --- |
| `@Transactional` no caso de uso | Curto, todos conhecem | A `aplicacao` importa o Spring |
| Embrulhar na montagem | A `aplicacao` continua pura | Mais código por caso |
| Uma porta `Transacao` com `executar(Runnable)` | Pura e explícita | Uma dependência a mais |

E aqui cabe uma opinião: o **primeiro** é um bom acordo para a maioria das equipes. É uma anotação, não muda como a classe funciona, e os testes continuam sem Spring. Escreva o acordo e siga. O que não vale é cada arquivo de um jeito.

## Nada de rede lá dentro

Enquanto a transação está aberta, ela segura uma conexão do banco e, às vezes, trava linhas.

**A ordem certa**

```fluxo
buscar, decidir e gravar (dentro)
confirmar
avisar a cozinha (depois)
```

Se o aviso for **antes** do `commit` e o `commit` falhar, a cozinha prepara um pedido que não existe. Se for depois e o programa cair no meio, ninguém avisa. Quando isso importa, a solução é o [outbox](/conceitos/outbox-no-spring).

- [ ] A transação cobre o caso de uso inteiro
- [ ] Os repositórios não abrem a sua própria
- [ ] Não há HTTP nem fila dentro dela
- [ ] Existe um teste que falha no meio e confere que nada ficou

> [!nao] Um pedido por vez
>
> Se quase todo caso de uso grava **um só** conjunto, como um pedido com os seus itens, as transações ficam curtas, e as brigas por linhas travadas, raras.

> [!atencao] Transação no controlador
>
> Aberta cedo demais, ela dura até o JSON ser escrito. Com um cliente lento, a conexão fica presa esperando a internet dele.
