> [!definicao]
>
> Um **stream paralelo** divide os itens em pedaços e os processa **ao mesmo tempo**, em vários núcleos do processador. Troca-se `stream()` por `parallelStream()`.

> [!analogia] Descascar batatas
>
> Cem quilos de batata e quatro pessoas: ótimo, cada uma pega um saco. **Três** batatas e quatro pessoas: até combinar quem faz o quê, uma já teria terminado sozinha. E se todas jogam as cascas e **anotam no mesmo papelzinho**, uma escreve por cima da outra, e a conta sai errada.

```animacao
descascar-batatas-java
```

## Trabalho pesado: ajuda

```java Pesado.java
boolean primo(int n) {
    for (int i = 2; (long) i * i <= n; i++) if (n % i == 0) return false;
    return n > 1;
}

void medir(String nome, IntStream numeros) {
    long t = System.nanoTime();
    long achados = numeros.filter(this::primo).count();
    IO.println(nome + ": " + achados + " primos em " + (System.nanoTime() - t) / 1_000_000 + " ms");
}

void main() {
    medir("um só   ", IntStream.range(0, 3_000_000));
    medir("paralelo", IntStream.range(0, 3_000_000).parallel());
}
```

Rodando com `java Pesado.java`:

```text saída
um só   : 216816 primos em 438 ms
paralelo: 216816 primos em 114 ms
```

## Trabalho leve: não

```java Leve.java
void medir(String nome, java.util.function.Supplier<Integer> conta) {
    for (int i = 0; i < 20_000; i++) conta.get();
    long t = System.nanoTime();
    for (int i = 0; i < 20_000; i++) conta.get();
    IO.println(nome + ": " + (System.nanoTime() - t) / 20_000 + " ns por vez");
}

void main() {
    var lista = List.of(7, 5, 6, 9, 3, 1, 8, 2);
    medir("um só   ", () -> lista.stream().mapToInt(n -> n).sum());
    medir("paralelo", () -> lista.parallelStream().mapToInt(n -> n).sum());
}
```

Rodando com `java Leve.java`:

```text saída
um só   : 84 ns por vez
paralelo: 42018 ns por vez
```

Com oito números, combinar o serviço custou muito mais que somar.

## O papelzinho rabiscado

```java Papel.java
void main() {
    var errada = new ArrayList<Integer>();
    try {
        IntStream.range(0, 100_000).parallel().forEach(errada::add);
        IO.println("Deveria ter 100000, tem " + errada.size());
    } catch (ArrayIndexOutOfBoundsException e) {
        IO.println("Caiu no meio: a lista foi estragada");
    }

    var certa = IntStream.range(0, 100_000).parallel().boxed().toList();
    IO.println("Com toList: " + certa.size());
}
```

Rodando com `java Papel.java`:

```text saída
Deveria ter 100000, tem 18189
Com toList: 100000
```

Várias partes escreveram na mesma `ArrayList` ao mesmo tempo. Às vezes some gente, às vezes cai com erro, e às vezes **funciona no teste**. Deixe a esteira encaixotar: `toList` sabe juntar os pedaços na ordem certa.

## A decisão

| Pergunta | Precisa ser |
| --- | --- |
| São **muitos** itens? | Dezenas de milhares ou mais |
| A conta de cada um é **pesada**? | Sim |
| Mexe em algo de fora? | Não |
| Espera rede, banco ou arquivo? | **Não** |
| É dentro de um site que atende muita gente? | De preferência, não |

As duas últimas têm motivo: todos os streams paralelos do programa dividem **o mesmo grupo** de trabalhadores, um por núcleo. Se eles ficam parados esperando a internet, todos os outros esperam também. Para isso existem as threads virtuais.

- [ ] Medi com dados de verdade
- [ ] Nenhuma etapa altera variável de fora
- [ ] Não há espera de rede ou disco

> [!nao] parallel por garantia
>
> “Mais rápido, por que não?” Porque quase sempre fica mais lento, e o defeito que ele traz só aparece de vez em quando.

> [!atencao] findFirst em paralelo
>
> Para saber quem é **o primeiro**, os pedaços precisam se entender, e o ganho some. Se qualquer um serve, `findAny`.
