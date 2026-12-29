> [!definicao]
>
> Os **parâmetros da JVM** são opções passadas ao comando `java`, **antes** do nome do programa. Eles não mudam o que o seu código faz. Mudam as condições em que ele roda.

> [!analogia] Regular o banco do carro
>
> Antes de dirigir, você ajusta o **banco**, os **espelhos** e põe o **cinto**. Três coisas, meio minuto. Ninguém abre o capô para mexer na injeção por ter lido em um fórum. Se um dia o carro falhar, aí sim se mede, e um mecânico mexe em **uma** peça por vez. O heap é o banco. O dump automático é o cinto: não serve para nada, até o dia em que serve.

```animacao
regular-o-banco-java
```

## Onde se escreve

```bash
java -Xmx512m -jar cantina.jar --porta=8080
#    └ para a JVM         └ para o seu programa
```

Trocar a ordem é um erro comum: depois do `.jar`, a JVM não olha mais.

Os nomes seguem um padrão:

| Começa com | O que é | Exemplo |
| --- | --- | --- |
| `-` | Opção comum | `-cp` |
| `-D` | Valor para o **programa** ler | `-Duser.timezone=UTC` |
| `-X` | Opção da JVM, estável há anos | `-Xmx512m` |
| `-XX:+Nome` | Ligar algo. Com `-`, desligar | `-XX:+UseZGC` |
| `-XX:Nome=valor` | Dar um valor | `-XX:MaxRAMPercentage=70` |

## O banco: quanto de memória

Sem você dizer nada, o heap pode chegar a **um quarto** da memória da máquina. Em um contêiner de 512 MB, medido aqui:

```text saída
$ docker run --rm -m 512m eclipse-temurin:25-jdk java -XX:+PrintFlagsFinal -version | grep MaxHeapSize
   size_t MaxHeapSize      = 134217728      {product} {ergonomic}
```

São 128 MB. Você paga por 512 e usa 128. Em contêiner, diga uma **porcentagem**:

```text saída
$ docker run --rm -m 512m eclipse-temurin:25-jdk java -XX:MaxRAMPercentage=70 -XX:+PrintFlagsFinal -version | grep MaxHeapSize
   size_t MaxHeapSize      = 377487360      {product} {ergonomic}
```

Agora são 360 MB. O resto fica para as pilhas, as classes, o JIT e a rede. Passar de 75% em contêiner pequeno é pedir para o sistema derrubar o processo.

Fora de contêiner, `-Xmx` com um número resolve. O `-Xms` diz com quanto **começar**.

## O cinto: provas para o dia ruim

```bash
-XX:+HeapDumpOnOutOfMemoryError
-XX:HeapDumpPath=/dumps
-XX:+ExitOnOutOfMemoryError
-Xlog:gc*:file=/logs/gc.log:time:filecount=5,filesize=20m
```

1. Quando faltar memória, **grave a foto** do heap
2. Grave em uma pasta que **não some** com o contêiner
3. E **termine**. Um programa que ficou sem memória segue meio vivo, respondendo errado. Melhor cair e ser reiniciado
4. Guarde o diário das limpezas, em até cinco arquivos de 20 MB

## O que está valendo

Em um programa já rodando, pergunte a ele:

```java Aberta.java
void main() throws InterruptedException { Thread.sleep(4000); }
```

Rodando com `java Aberta.java`:

```text saída
jvm_args: -Xmx64m -XX:+UseSerialGC 
-XX:MaxHeapSize=67108864
-XX:SoftMaxHeapSize=67108864
-XX:+UseSerialGC
```

## Os que costumam bastar

| Situação | Opções |
| --- | --- |
| Contêiner | `-XX:MaxRAMPercentage=70` mais o cinto |
| Máquina própria | `-Xmx` com número mais o cinto |
| Resposta tem de ser sempre rápida | O mesmo, com `-XX:+UseZGC` |
| Partida rápida | `-XX:AOTCache=...` |

- [ ] Sei dizer por que cada opção está ali
- [ ] O heap mais uma folga cabem no contêiner
- [ ] A pasta do dump existe e tem espaço
- [ ] A lista está no repositório, e não só no servidor

> [!nao] Sem mexer no comando
>
> A variável de ambiente `JAVA_TOOL_OPTIONS` é lida por todo `java` que abrir. Ajuda em imagens prontas. Ele avisa no log que a usou: `Picked up JAVA_TOOL_OPTIONS`.

> [!atencao] Heap igual ao tamanho do contêiner
>
> `-Xmx512m` em um contêiner de 512 MB parece aproveitar tudo. Só que falta lugar para o resto. O processo morre com o código 137, e no log do Java não há **nenhum** erro.
