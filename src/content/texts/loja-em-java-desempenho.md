> [!definicao]
>
> **Otimizar** é achar o ponto mais apertado, mexer só nele e medir de novo. Este artigo mostra quatro mudanças na loja, com o que cada uma rendeu, inclusive a que quase não rendeu.

> [!analogia] A ponte de uma faixa
>
> A avenida tem quatro faixas e acaba em uma **ponte de uma só**. A prefeitura pinta a avenida e troca os semáforos. A fila é a mesma. Alguém nota que os carros **param em cima da ponte** para pagar o pedágio. Levam a cabine para antes dela, e a fila some. A ponte continua com uma faixa.

```animacao
ponte-de-uma-faixa-java
```

## 1. A linha do bolo

Todos querem o **mesmo** bolo, e isso é uma linha só no banco. Quem a muda deixa os outros esperando até o fim da transação. É a ponte.

A primeira versão que se escreve é: tire do estoque, salve o pedido, salve o aviso. A nossa faz o estoque **por último**. São os mesmos comandos, em outra ordem. A 600 compras por segundo:

| Ordem | 95 em cada 100, até | 99 em cada 100, até |
| --- | --- | --- |
| Estoque primeiro | 145 ms (em outra rodada, 557) | 250 ms (892) |
| Estoque por último | **13 ms** (12) | **29 ms** (35) |

Note a segunda rodada. No limite, um sistema fica **instável**: ora aguenta, ora desaba. Por isso cada medição foi repetida.

## 2. O gargalo escondido

A compra respondia em 13 ms, e daria para comemorar. Mas olhe o fim da venda:

```text saída
no fim da venda: PAGO 4434, AGUARDANDO 4567
para pagar, metade até 8 s; 95 em cada 100, até 15 s; média 7.90 s
```

Metade dos clientes estava sem resposta, e cada um esperou em média **8 segundos** pelo cartão. A conta é simples: 16 cobradores, cada cobrança leva uns 53 ms, e isso dá cerca de **300 por segundo**. Chegavam 600.

Como quem cobra passa o tempo **esperando** a maquininha, dá para ter muitos mais. Com threads virtuais, são baratos:

```yaml
spring.rabbitmq.listener.simple.concurrency: 64
```

| Cobradores | Espera média até “pago” |
| --- | --- |
| 16 | 7,9 s |
| 64 | **0,14 s** |

Foi a maior melhoria de todas, e nenhum gráfico de “tempo de resposta” a mostraria. Antes de subir para 640, porém, pergunte à empresa do cartão quantas chamadas ela aceita.

## 3. A vitrine

Todas as visitas liam os mesmos produtos no banco. Guardamos uma **foto** por um quarto de segundo:

```java src/main/java/loja/adaptador/banco/CatalogoNaMemoria.java
package loja.adaptador.banco;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.locks.ReentrantLock;
import loja.aplicacao.Catalogo;
import loja.dominio.Produto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

/** Guarda a vitrine por um instante. Uma pessoa por vez vai ao banco; as outras veem a foto anterior. */
@Component @Primary
class CatalogoNaMemoria implements Catalogo {
    private record Foto(List<Produto> produtos, long tirada) { }

    private final ProdutosNoPostgres banco;
    private final long valePor;
    private final ReentrantLock camera = new ReentrantLock();
    private volatile Foto foto;

    CatalogoNaMemoria(ProdutosNoPostgres banco, @Value("${loja.vitrine.vale-por:250ms}") Duration valePor) {
        this.banco = banco;
        this.valePor = valePor.toNanos();
    }

    @Override public List<Produto> todos() {
        var atual = foto;
        if (atual != null && System.nanoTime() - atual.tirada() < valePor) return atual.produtos();
        if (atual == null) camera.lock(); else if (!camera.tryLock()) return atual.produtos();
        try {
            if (foto == atual) foto = new Foto(banco.todos(), System.nanoTime());
            return foto.produtos();
        } finally {
            camera.unlock();
        }
    }
}
```

É só mais um adaptador para a porta `Catalogo`. Nenhuma linha do miolo mudou. A 600 por segundo, o ganho foi pequeno. A 900, no limite da máquina, a vitrine fez diferença:

| A 900 compras por segundo | Vitrine, 95 em cada 100 | Compra, 95 em cada 100 |
| --- | --- | --- |
| Lendo do banco | 231 ms | 266 ms |
| Da memória | **2,5 ms** | 221 ms |

A compra quase não melhorou: ela continua presa na ponte. Mas quem só olha parou de sofrer junto.

O preço: um produto novo leva até 250 ms para aparecer. Foi um **teste** que nos lembrou disso.

## 4. Quem chegou tarde

Depois do centésimo bolo, milhares ainda tentam. Cada um gravava o pedido, descobria que acabou e desfazia tudo. Uma linha no `FazerPedido` evita a viagem:

```java
if (produto.esgotado()) throw new SemEstoque(produto.nome());   // quem decide mesmo é o banco
```

| Bolo esgotado, 900 por segundo | Metade, até | 95 em cada 100, até |
| --- | --- | --- |
| Sem a linha | 1,41 ms | 8,8 ms |
| Com a linha | **0,48 ms** | **1,5 ms** |

A foto pode estar atrasada, e não há problema: ela só serve para **recusar**. Quem vende continua sendo o banco, com a conferência no mesmo comando.

## O que não fizemos

- **Aumentar o pool de conexões.** Mais gente entrando na ponte não alarga a ponte
- **Estoque no Redis.** Mais rápido, e mais um lugar para a verdade se perder. O requisito já estava cumprido três vezes
- **Imagem nativa.** A loja fica aberta. Abrir em décimos de segundo não paga o build lento

Um cuidado ficou claro nos testes: a loja **recém-aberta**, sem aquecer, foi outra: no ensaio com duas cópias, 5 em cada 100 compras passaram de 1 segundo, com apenas 300 por segundo. O Java aprende enquanto roda. Abra antes, e mande visitas.

## O placar

| Requisito | Resultado |
| --- | --- |
| Nunca passar do estoque | 100 vendidos em 13.500 tentativas |
| Cobrar uma vez | 2.160 pedidos e 2.160 cobranças, com queda no meio |
| 200 compras por segundo, 95% abaixo de 300 ms | 3,56 ms, e 16 ms com o triplo |
| O miolo não conhece o Spring | Conferido a cada build |

## O que você sabe agora

Começou com `Hello, World`, e chegou a um sistema que aguenta a multidão, cai e se levanta sem perder um bolo. Para continuar:

- [ ] Rode a loja e refaça **uma** das medições
- [ ] Acrescente o cancelamento: que situação nova? quem devolve o bolo?
- [ ] Apague os avisos enviados há mais de 30 dias
- [ ] Mostre a outra pessoa, e explique por que o estoque vem por último

> [!nao] Os números são desta máquina
>
> Loja com 4 processadores, banco com 2, tudo no mesmo computador, 15 segundos por rodada. Na sua, os valores mudam. A **ordem** das melhorias costuma se repetir.

> [!atencao] Otimizar para sempre
>
> Requisito cumprido com folga? Pare. A próxima hora rende mais perguntando à Lia o que os clientes acharam.
