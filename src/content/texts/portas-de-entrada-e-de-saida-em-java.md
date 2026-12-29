> [!definicao]
>
> Uma **porta** é uma interface na fronteira do sistema. A **porta de entrada** é o que o mundo pode **pedir**. A **porta de saída** é o que o sistema precisa que o mundo **faça por ele**.

> [!analogia] As duas janelas do drive-thru
>
> Na primeira janela, você **pede**. A lanchonete não quer saber se é carro, moto ou bicicleta: o pedido é igual. No fundo, há outra janela, por onde **chega o pão**. A lanchonete diz “preciso de 50 pães às seis”, e não importa qual padaria traz. Ninguém pede hambúrguer na janela do pão. Uma é para quem **usa** a lanchonete. A outra, para quem a lanchonete **usa**.

```animacao
janelas-do-drive-thru-java
```

## Quem começa a conversa

É a única pergunta para distinguir:

| | Porta de entrada | Porta de saída |
| --- | --- | --- |
| Quem chama | O mundo | O sistema |
| Quem cumpre | O sistema | O mundo |
| Exemplo | `FecharPedido` | `Pedidos`, `Avisos` |
| Outros nomes | *Input*, *driving*, primária | *Output*, *driven*, secundária |

**O caminho de um pedido**

```fluxo
navegador
PedidoController (adaptador de entrada)
FecharPedido (porta de entrada)
Pedidos (porta de saída)
PedidosNoPostgres (adaptador de saída)
```

## As de saída

```java src/main/java/cantina/aplicacao/Pedidos.java
package cantina.aplicacao;

import cantina.dominio.Pedido;
import java.util.Optional;

/** O que as regras precisam de quem guarda pedidos. */
public interface Pedidos {
    int proximoNumero();
    Optional<Pedido> comNumero(int numero);
    void guardar(Pedido pedido);
}
```

```java src/main/java/cantina/aplicacao/Avisos.java
package cantina.aplicacao;

public interface Avisos {
    void cozinha(String texto);
}
```

O desenho é feito **de dentro para fora**. Não pergunte “o que o PostgreSQL sabe fazer?”. Pergunte “do que `FecharPedido` precisa?”. Por isso não há `findAll`, nem `delete`, nem `Page`. Ninguém pediu.

Compare duas versões da mesma porta:

| Ruim | Bom |
| --- | --- |
| `publicarNoRabbit(String fila, byte[] corpo)` | `cozinha(String texto)` |
| `ResultSet consultar(String sql)` | `Optional<Pedido> comNumero(int numero)` |
| `salvarOuAtualizar(PedidoEntity e)` | `guardar(Pedido pedido)` |

Na coluna da esquerda, trocar de tecnologia muda a porta. Na da direita, não.

## As de entrada: precisa de interface?

Muitos exemplos criam um par para cada caso de uso:

```java
public interface FecharPedidoUseCase { Recibo executar(int numero); }
public class FecharPedidoService implements FecharPedidoUseCase { ... }
```

Na saída, a interface é **necessária**: é ela que inverte a seta. Na entrada, a seta **já aponta para dentro**. O controlador pode conhecer a classe `FecharPedido` sem quebrar regra nenhuma.

Então, a porta de entrada pode ser a **própria classe**, com o seu método público. É o que fazemos aqui. Crie a interface quando houver um motivo de verdade: outro módulo que só pode ver a interface, ou duas implementações.

## Quantas portas?

Uma por **assunto**, e não uma por método. `Pedidos`, `Avisos`, `Pagamentos`. Se uma porta tem quinze métodos e cada caso usa dois, [divida](/conceitos/segregacao-de-interfaces-em-java).

E o relógio? Se a regra depende da hora, a hora vem de fora. O Java já tem a porta pronta: `java.time.Clock`.

- [ ] As portas de saída moram junto dos casos de uso
- [ ] Os nomes não citam tecnologia
- [ ] Cada método existe porque um caso de uso precisa
- [ ] Interface na entrada só com motivo

> [!nao] Teste também é gente
>
> Um teste bate na porta de entrada, como a web. E cumpre as de saída, com dublês. As portas foram inventadas, em boa parte, para isso.

> [!atencao] Porta que promete demais
>
> `Optional<Pedido> comNumero` esconde que pode haver rede no meio, e que ela cai. Tudo bem o código não saber **qual** rede. Mas alguém precisa decidir o que acontece quando falha, e isso é o assunto de [erros entre camadas](/conceitos/erros-entre-camadas-em-java).
