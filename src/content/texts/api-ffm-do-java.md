> [!definicao]
>
> A **API FFM** (*Foreign Function & Memory*, funções e memória de fora) deixa o Java chamar funções que **não foram escritas em Java** e usar memória **fora do heap**. Está pronta desde o Java 22.

> [!analogia] O intérprete da feira
>
> Na barraca do lado, o vendedor só fala alemão e tem o queijo que você quer. Você precisa de um **intérprete**. Antes, diz a ele: “vou entregar uma **palavra** e quero um **número** de volta”. Se você disser errado, ele traduz errado. Para mostrar o queijo, você usa uma **mesinha emprestada**, que devolve quando a conversa acaba. Se esquecer coisas nela, não reclame depois.

```animacao
interprete-da-feira-java
```

## Por que alguém faria isso

Há bibliotecas excelentes em C: vídeo, criptografia, bancos de dados, aprendizado de máquina. Reescrever em Java não faz sentido. A maioria de nós as usa **sem perceber**, dentro de uma dependência. Este artigo mostra o que há lá dentro.

## Contar letras em C

A função `strlen` existe em todo sistema. Recebe um texto e devolve o tamanho:

```java Interprete.java
import java.lang.foreign.*;
import java.lang.invoke.MethodHandle;

void main() throws Throwable {
    Linker interprete = Linker.nativeLinker();

    MethodHandle strlen = interprete.downcallHandle(
        interprete.defaultLookup().findOrThrow("strlen"),
        FunctionDescriptor.of(ValueLayout.JAVA_LONG, ValueLayout.ADDRESS));

    try (Arena mesinha = Arena.ofConfined()) {
        MemorySegment texto = mesinha.allocateFrom("pão");
        long tamanho = (long) strlen.invokeExact(texto);
        IO.println("o C contou " + tamanho);
    }
}
```

Rodando com `java Interprete.java`:

```text saída
o C contou 4
```

Quatro? “Pão” tem três letras. É que o C conta **bytes**, e o `ã` ocupa dois. Já é um primeiro aviso de que você saiu de casa.

## Peça por peça

1. **`Linker`** é o intérprete: sabe como uma chamada em C funciona nesta máquina
2. **`findOrThrow("strlen")`** acha a função
3. **`FunctionDescriptor`** diz o combinado: devolve um `long`, recebe um endereço
4. **`Arena`** é a mesinha: a memória emprestada
5. **`allocateFrom`** copia o texto para lá, no formato do C
6. No fim do `try`, a memória é **devolvida**

## A mesinha tem borda

Em C, escrever além do espaço reservado estraga o que estiver ao lado, em silêncio. Aqui, o Java confere:

```java Borda.java
import java.lang.foreign.*;

void main() {
    try (Arena mesinha = Arena.ofConfined()) {
        MemorySegment notas = mesinha.allocate(ValueLayout.JAVA_INT, 4);
        notas.setAtIndex(ValueLayout.JAVA_INT, 3, 10);
        IO.println("a quarta nota: " + notas.getAtIndex(ValueLayout.JAVA_INT, 3));
        notas.setAtIndex(ValueLayout.JAVA_INT, 9, 10);
    } catch (IndexOutOfBoundsException e) {
        IO.println("a décima não cabe: " + e.getClass().getSimpleName());
    }
}
```

Rodando com `java Borda.java`:

```text saída
a quarta nota: 10
a décima não cabe: IndexOutOfBoundsException
```

Usar a memória depois de fechar a arena também lança uma exceção. O perigo que resta é a **função em C**: ela não tem borda nenhuma. Um combinado errado pode derrubar a JVM inteira, sem exceção para pegar.

## Pedir licença

Como o risco é real, o Java quer que você **autorize** quem fala com código nativo:

```bash
java --enable-native-access=ALL-UNNAMED -jar programa.jar
```

Sem isso, no Java 25 sai um **aviso**. O próprio aviso diz que, no futuro, será **bloqueado**. Se ele aparecer no seu log, repare no nome da classe: em geral é uma biblioteca, e vale atualizá-la.

## E o JNI?

| | JNI | FFM |
| --- | --- | --- |
| Desde | 1997 | 2024 |
| Precisa escrever C | Sim, a cola entre os dois | Não |
| Memória | Por sua conta | Arena, com borda |
| Hoje | Código que já existe | Código novo |

Para bibliotecas grandes, a ferramenta **jextract** lê o arquivo de cabeçalho do C e escreve o lado Java para você.

- [ ] Procurei antes uma biblioteca Java pronta
- [ ] O combinado bate com a documentação da função
- [ ] Toda arena está em um `try`
- [ ] O contato com o C ficou em **uma** classe só

> [!nao] Funções diferentes em cada sistema
>
> A biblioteca em C precisa existir para Windows, Linux e macOS, e para cada tipo de processador. O seu `.jar` deixa de rodar em qualquer lugar. Pense nisso antes de escolher.

> [!atencao] Trocar por velocidade
>
> Cruzar a fronteira tem um custo a cada chamada. Para somar números, o JIT já faz um ótimo trabalho. Chame C quando há uma biblioteca inteira que vale a pena, e não por uma conta.
