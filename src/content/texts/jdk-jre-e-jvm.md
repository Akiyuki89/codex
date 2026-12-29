> [!definicao]
>
> São três caixas, uma dentro da outra. A **JVM** executa programas. O **JRE** é a JVM mais as peças prontas de que os programas precisam. O **JDK** é o JRE mais as ferramentas para **criar** programas.

> [!analogia] A cozinha do padeiro
>
> Só o **forno** já assa. Essa é a JVM. Forno com **farinha, fermento e sal** na prateleira faz o pão de uma receita pronta: é o JRE. Agora junte **balança, batedeira e caderno**, e dá para **inventar** receitas: é o JDK. Quem só quer comer pão não precisa da batedeira. Você vai ser o padeiro.

```animacao
cozinha-do-padeiro-java
```

## As siglas, por extenso

| Sigla | Em inglês | Em português simples |
| --- | --- | --- |
| **JVM** | Java Virtual Machine | O motor que executa |
| **JRE** | Java Runtime Environment | O motor e as peças básicas |
| **JDK** | Java Development Kit | Tudo isso e a caixa de ferramentas |

```ramos
JDK: para criar
- JRE: para executar
- javac: compila
- jshell: testa uma linha
- jar: empacota
- javadoc: gera a documentação
```

## Qual eu instalo?

**O JDK.** Se você vai escrever programas, a resposta é sempre essa, e pode parar de ler aqui sem culpa.

O JRE separado era comum quando pessoas instalavam Java só para abrir um programa. Desde a versão 11, a Oracle nem oferece mais. Alguns fornecedores ainda publicam um, usado em **servidores**, onde só se executa.

## Olhar dentro da caixa

Com o JDK instalado, dá para listar as ferramentas. São quase trinta. Estas são as que você vai encontrar primeiro:

```bash
cd $JAVA_HOME/bin && ls java javac jshell jar javadoc javap jcmd
```

```text saída
jar
java
javac
javadoc
javap
jcmd
jshell
```

`$JAVA_HOME` é um apelido para a pasta onde o JDK foi instalado. O próximo artigo de instalação explica.

| Ferramenta | Para quê | Quando você vai usar |
| --- | --- | --- |
| `java` | Executar | Já |
| `javac` | Compilar | Já |
| `jshell` | Testar uma linha | Já |
| `jar` | Juntar tudo em um arquivo | No módulo de projetos |
| `javadoc` | Criar páginas de documentação | Neste módulo |
| `jcmd` | Ver um programa por dentro | No módulo da JVM |

## As peças básicas

E a “farinha na prateleira”, o que é? É a **biblioteca padrão**: milhares de pedaços prontos, feitos por quem cria o Java. Escrever na tela, ler um arquivo, saber a data de hoje, ordenar uma lista. Nada disso você precisa inventar.

Um exemplo. Que dia da semana será o Natal de 2030?

```java Natal.java
void main() {
    var natal = LocalDate.of(2030, 12, 25);
    IO.println(natal.getDayOfWeek());
}
```

Rodando com `java Natal.java`:

```text saída
WEDNESDAY
```

*Wednesday* é quarta-feira. Você não calculou ano bissexto nenhum. A peça `LocalDate` já sabia.

- [ ] Sei que vou instalar o JDK
- [ ] Sei que a JVM vem dentro dele
- [ ] Entendi o que é a biblioteca padrão

> [!nao] Instalar os três
>
> Baixar JVM, JRE e JDK separados não existe. O JDK já traz os outros dentro.

> [!atencao] O comando java funciona, e o javac não
>
> Sinal clássico de que o computador tem só a parte de **executar**. Instale um JDK completo e abra um terminal novo.
