> [!definicao]
>
> **Compilar** é transformar o seu texto em bytecode, com o comando `javac`. **Executar** é mandar a JVM rodar esse bytecode, com o comando `java`.

> [!analogia] Gravar e dar play
>
> Você canta no celular e aperta **parar**: nasce um arquivo de áudio. Agora, dá para apertar **play** quantas vezes quiser, sem cantar de novo. Compilar é **gravar**. Executar é **dar play**. Quer mudar a letra? Grave outra vez. Apertar play mais forte não muda a música.

```animacao
gravar-e-dar-play-java
```

## Chegar à pasta certa

O terminal está sempre **dentro de alguma pasta**. Se o seu arquivo está em outra, ele não acha.

| Quero | Windows | macOS e Linux |
| --- | --- | --- |
| Saber onde estou | `cd` | `pwd` |
| Ver os arquivos | `dir` | `ls` |
| Entrar em uma pasta | `cd cantina` | `cd cantina` |
| Voltar uma | `cd ..` | `cd ..` |

Antes de qualquer comando Java, liste os arquivos. O seu `.java` está ali? Então siga.

## O atalho: um arquivo só

```java Troco.java
void main() {
    int pago = 20;
    int conta = 12;
    IO.println("Troco: " + (pago - conta));
}
```

```bash
java Troco.java
```

```text saída
Troco: 8
```

Com `.java` no nome, o comando compila **na memória** e já executa. Não sobra nenhum arquivo. Perfeito para estudar.

## O caminho completo

Projetos têm vários arquivos. Aqui há dois, e um usa o outro:

```java Preco.java
public class Preco {
    static int daCoxinha() {
        return 7;
    }
}
```

```java Caixa.java
public class Caixa {
    public static void main(String[] args) {
        System.out.println("Duas coxinhas: " + 2 * Preco.daCoxinha());
    }
}
```

Compile os dois, pedindo que os `.class` fiquem em uma pasta separada, `saida`:

```bash
javac -d saida Caixa.java Preco.java
ls saida
```

```text saída
Caixa.class
Preco.class
```

Agora execute. `-cp saida` diz **onde procurar**, e `Caixa` é por onde começar:

```bash
java -cp saida Caixa
```

```text saída
Duas coxinhas: 14
```

`-cp` vem de **classpath**, o caminho das classes. É só uma lista de pastas.

## O erro que todo mundo comete

Pôr `.class` no fim:

```bash
java -cp saida Caixa.class
```

```text saída
Error: Could not find or load main class Caixa.class
Caused by: java.lang.ClassNotFoundException: Caixa.class
```

O Java entendeu que você queria uma classe chamada “Caixa ponto class”, e ela não existe. Tire o `.class` e pronto.

| Mensagem | Causa provável |
| --- | --- |
| `Could not find or load main class` | Nome errado, com `.class`, ou pasta errada |
| `file not found` | Você não está na pasta do arquivo |
| `class X is public, should be declared in a file named X.java` | Nome do arquivo diferente do nome da classe |

## Mudou? Grave de novo

**O vaivém de quem programa**

```fluxo
Editar o .java
Compilar com javac
Executar com java
Olhar o resultado
Voltar ao começo
```

Você vai repetir isso milhares de vezes. Por isso existem as IDEs e ferramentas como Maven e Gradle, que fazem o ciclo com um botão. Por baixo, é **exatamente** o que você acabou de fazer.

- [ ] Sei entrar na pasta do meu programa
- [ ] Rodei um arquivo com o atalho
- [ ] Compilei dois arquivos e executei com `-cp`

> [!nao] Guardar os .class junto do código
>
> Eles podem ser refeitos a qualquer hora. Deixe em uma pasta separada e não envie para o Git.

> [!atencao] Compilar sem erro não é estar certo
>
> O compilador confere a **escrita**. Se você somar em vez de subtrair no troco, ele não reclama. Quem descobre isso são os testes, e você.
