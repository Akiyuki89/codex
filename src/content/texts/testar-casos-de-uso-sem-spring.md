> [!definicao]
>
> Um teste de **caso de uso** cria a classe com `new`, entrega **dublês** no lugar das portas de saída e confere o resultado. Não há Spring, banco nem rede.

> [!analogia] O simulador de voo
>
> O piloto treina pane de motor cem vezes, em uma tarde, sem sair do chão. O painel é **igual**. O que é de mentira é o céu lá fora. Ninguém derrubaria um avião de verdade para ver se ele sabe reagir. Depois vem o voo de verdade, com instrutor. Mas ele chega lá já tendo errado tudo o que tinha para errar, em um lugar onde errar **não custa nada**.

```animacao
simulador-de-voo-java
```

## O teste

```java src/test/java/cantina/aplicacao/FecharPedidoTest.java
package cantina.aplicacao;

import static org.assertj.core.api.Assertions.*;

import cantina.adaptador.memoria.PedidosEmMemoria;
import cantina.dominio.*;
import java.util.*;
import org.junit.jupiter.api.*;

class FecharPedidoTest {
    final Pedidos pedidos = new PedidosEmMemoria();
    final List<String> recados = new ArrayList<>();
    final FecharPedido fechar = new FecharPedido(pedidos, recados::add);

    int umPedidoDa(String cliente, Item... itens) { return new AbrirPedido(pedidos).executar(cliente, List.of(itens)); }

    static final Item DOIS_SUCOS = new Item("suco", 2, new Dinheiro(800));

    @Test
    @DisplayName("fecha, soma e avisa a cozinha")
    void fecha() {
        int numero = umPedidoDa("Bia", DOIS_SUCOS);

        var recibo = fechar.executar(numero);

        assertThat(recibo.total()).isEqualTo(new Dinheiro(1600));
        assertThat(pedidos.comNumero(numero).orElseThrow().situacao()).isEqualTo(Pedido.Situacao.FECHADO);
        assertThat(recados).singleElement().asString().contains("Bia");
    }

    @Test
    @DisplayName("não fecha duas vezes, nem avisa de novo")
    void duasVezes() {
        int numero = umPedidoDa("Bia", DOIS_SUCOS);
        fechar.executar(numero);

        assertThatThrownBy(() -> fechar.executar(numero)).isInstanceOf(RegraQuebrada.class).hasMessageContaining("já foi fechado");
        assertThat(recados).hasSize(1);
    }

    @Test
    @DisplayName("pedido vazio não fecha")
    void vazio() {
        int numero = umPedidoDa("Rui");
        assertThatThrownBy(() -> fechar.executar(numero)).isInstanceOf(RegraQuebrada.class);
        assertThat(recados).isEmpty();
    }

    @Test
    @DisplayName("número que não existe")
    void naoExiste() {
        assertThatThrownBy(() -> fechar.executar(99)).isInstanceOf(PedidoNaoEncontrado.class);
    }
}
```

Rodando com `java src/test/java/cantina/aplicacao/FecharPedidoTest.java`:

```text saída
passou: fecha
passou: vazio
passou: duasVezes
passou: naoExiste
Tests run: 4, Failures: 0
os quatro juntos: menos de 1 segundo
```

Olhe o que **não** há: `@SpringBootTest`, contêiner, porta, senha de banco. Uma pessoa nova na equipe baixa o projeto e roda.

## Dublê em memória ou Mockito?

| | Em memória | Mockito |
| --- | --- | --- |
| Escreve-se | Uma vez, para todos | Em cada teste |
| O teste conta | O que aconteceu | Quais métodos foram chamados |
| Mudar por dentro | O teste continua valendo | O teste quebra |
| Bom para | Repositórios | “Não deve chamar”, simular falhas |

Com o repositório em memória, o teste faz o que a cantina faz: abre, fecha, olha. Com `when(pedidos.comNumero(1)).thenReturn(...)`, ele descreve o **código** por dentro.

Repare na lambda: `recados::add` virou um `Avisos` inteiro. Porta pequena dá dublê pequeno.

## O dublê também precisa estar certo

O `PedidosEmMemoria` devolve uma **cópia**, e é de propósito. Se devolvesse o mesmo objeto, este erro passaria batido:

```java
pedido.fechar();
// esqueceram o pedidos.guardar(pedido)
```

Em memória, o pedido pareceria fechado. No banco, não estaria. Um [teste de contrato](/conceitos/testes-de-contrato-em-java) aplicado ao dublê e ao verdadeiro garante que os dois se comportem igual, e é o próximo artigo.

## O que testar aqui

- O caminho feliz, uma vez
- Cada recusa que a Lia saberia explicar
- O que **não** deve acontecer: não avisar, não cobrar, não gravar

E o que não:

- SQL, JSON, códigos do HTTP: são dos adaptadores
- As contas do `Dinheiro`: têm o seu próprio teste, ainda menor

- [ ] O teste usa `new`, sem Spring
- [ ] O nome do teste é uma frase da cantina
- [ ] Confere resultados, e não chamadas
- [ ] A suíte de regras roda em segundos

> [!nao] Quantos de cada?
>
> Muitos destes, alguns de adaptadores e poucos de ponta a ponta. Se a maioria dos seus sobe o Spring, as regras devem estar morando no lugar errado.

> [!atencao] O tempo
>
> Se o caso de uso usa a hora, receba um `Clock` e passe `Clock.fixed(...)` no teste. Um teste que falha só no dia 31 é um clássico.
