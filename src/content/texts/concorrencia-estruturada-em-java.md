> [!definicao]
>
> **Concorrência estruturada** é tratar um grupo de tarefas como **um bloco**: elas nascem dentro dele e nenhuma continua viva depois que ele acaba. Em Java, a classe é `StructuredTaskScope`.

> [!analogia] O passeio da escola
>
> A professora leva a turma ao museu. A regra é antiga: **saímos juntos, voltamos juntos**. Ninguém fica para trás, e o ônibus não sai antes da contagem. Se alguém passa mal, o passeio **acaba para todos**, e ela chama os grupos de volta. O jeito sem estrutura é soltar trinta crianças na cidade e torcer para que apareçam no fim do dia.

```animacao
passeio-ao-museu-java
```

## O que dá errado sem ela

```java
Future<Integer> preco = equipe.submit(() -> buscarPreco());
Future<Integer> frete = equipe.submit(() -> buscarFrete());
return preco.get() + frete.get();
```

Se `buscarPreco` falha, o `get` lança, e o método termina. A busca do frete **continua rodando** para ninguém. Em um dia ruim, são milhares dessas, gastando conexões.

## O bloco

```java Museu.java
import java.util.concurrent.StructuredTaskScope;

int preco() throws InterruptedException { Thread.sleep(200); return 650; }

int frete() throws InterruptedException { Thread.sleep(300); return 700; }

void main() throws Exception {
    try (var grupo = StructuredTaskScope.open()) {
        var preco = grupo.fork(() -> preco());
        var frete = grupo.fork(() -> frete());

        grupo.join();

        IO.println("total: " + (preco.get() + frete.get()));
    }
}
```

No Java 25 ela é uma **prévia** (*preview*): está pronta para experimentar, e ainda pode mudar. Por isso precisa ser ligada:

```bash
java --enable-preview --source 25 Museu.java
```

```text saída
total: 1350
```

1. `open()` abre o grupo
2. `fork` começa cada subtarefa, em uma thread virtual nova
3. `join` espera todas. É **obrigatório** antes do `get`
4. O `try` fecha o grupo. Dali em diante, garantido, não há ninguém trabalhando

## Quando uma falha

```java Falha.java
import java.util.concurrent.StructuredTaskScope;

int preco() { throw new IllegalStateException("loja fechada"); }

int frete() throws InterruptedException {
    try {
        Thread.sleep(5000);
        return 700;
    } catch (InterruptedException e) {
        IO.println("frete: me avisaram para parar");
        throw e;
    }
}

void main() throws Exception {
    long inicio = System.nanoTime();
    try (var grupo = StructuredTaskScope.open()) {
        grupo.fork(() -> preco());
        grupo.fork(() -> frete());
        grupo.join();
    } catch (StructuredTaskScope.FailedException e) {
        IO.println("não deu: " + e.getCause().getMessage());
    }
    IO.println("esperou os 5 s? " + ((System.nanoTime() - inicio) / 1_000_000 > 4000 ? "sim" : "não"));
}
```

Rodando com `java Falha.java`:

```text saída
frete: me avisaram para parar
não deu: loja fechada
esperou os 5 s? não
```

O preço falhou, e o frete foi **avisado para parar**. Ninguém ficou trabalhando à toa.

## Outras regras de fim

O `open` aceita um *joiner*, que decide quando o passeio acaba:

| Joiner | Termina quando |
| --- | --- |
| (nenhum) | Todas deram certo, ou a primeira falhou |
| `Joiner.anySuccessfulResultOrThrow()` | A **primeira** que der certo. As outras são canceladas |
| `Joiner.allSuccessfulOrThrow()` | Todas certas, e devolve a lista de resultados |
| `Joiner.awaitAll()` | Todas acabaram, com ou sem erro |

Dá para pôr um tempo limite para o grupo inteiro, na configuração do `open`: `cf -> cf.withTimeout(Duration.ofSeconds(2))`.

## Enquanto é prévia

Uma prévia pode mudar de uma versão para outra: os nomes acima são os do 25. Para um sistema em produção, muita gente espera ela ficar pronta e, até lá, segue a mesma ideia com o que já existe:

- `try` com o executor, para que nada sobre depois do bloco
- `invokeAll` para esperar todas
- Cancelar as outras no `catch`

- [ ] Nenhuma tarefa sobrevive ao método que a criou
- [ ] Erro em uma avisa as outras
- [ ] Todas têm tempo limite

> [!nao] O que ela ganha na investigação
>
> Como cada tarefa sabe quem é o grupo dela, a foto das threads sai em forma de **árvore**. Dá para ver que aquelas três consultas pertencem ao mesmo pedido.

> [!atencao] Engolir a interrupção
>
> O cancelamento é um **pedido**. Se a subtarefa pega `InterruptedException` e continua como se nada fosse, o grupo todo fica esperando por ela.
