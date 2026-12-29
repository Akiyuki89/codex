> [!definicao]
>
> O **limite** de um contêiner é quanto de memória e de processador ele pode usar. Se passar da memória, o sistema o **mata** na hora. Se passar do processador, ele é **freado**.

> [!analogia] O barco e o peso
>
> A placa do barco diz: 500 quilos. O capitão põe 500 quilos de **passageiros**. Esqueceu o motor, o combustível, as âncoras e ele mesmo. O barco afunda, e o cálculo dele estava “certo”. Quem sabe navegar reserva um quarto do peso para o que **não é passageiro**. E o rio não manda carta avisando que o limite passou.

```animacao
barco-e-peso-java
```

## O que a JVM escolhe sozinha

Ela percebe que está em um contêiner e se ajusta:

```text saída
limite 512 MB, 4 núcleos: heap de  128 MB, coletor Serial
limite   1 GB, 4 núcleos: heap de  256 MB, coletor Serial
limite   4 GB, 1 núcleo:  heap de 1024 MB, coletor Serial
limite   4 GB, 4 núcleos: heap de 1024 MB, coletor G1
```

Duas surpresas:

- O heap fica com **um quarto** do limite. Com 512 MB pagos, o seu programa usa 128
- Com menos de 2 núcleos, ou pouco menos de 2 GB, ela escolhe o coletor **Serial**, e não o G1. É uma boa escolha para programa pequeno, desde que você saiba. (Do Java 27 em diante, o padrão é o G1 em qualquer tamanho.)

## Repartir

Diga a porcentagem, e não o número. Assim, mudar o limite do contêiner basta:

```bash
java -XX:MaxRAMPercentage=70 -jar cantina.jar
```

O que ocupa o resto?

| Fora do heap | Quanto, mais ou menos |
| --- | --- |
| Classes carregadas (metaspace) | 60 a 150 MB com Spring |
| Código traduzido pelo JIT | 30 a 100 MB |
| Pilhas das threads | Até 1 MB cada, das comuns |
| Memória direta, usada na rede | Varia |

Por isso, 70% serve para limites de 1 GB para cima. Em 512 MB, comece por 50% e meça. O metaspace não encolhe porque o barco é pequeno.

## Passar do limite

Um programa que enche a memória, em um contêiner de 256 MB. Primeiro, com um heap maior que o barco:

```text saída
java -Xmx1g Encher
50 MB
100 MB
150 MB
200 MB
saiu com 137
```

Nenhuma exceção, nenhuma linha de log. O sistema matou o processo. **137** é 128 mais 9, o número do sinal de morte. No Kubernetes, aparece como `OOMKilled`.

Agora, com 75%:

```text saída
java -XX:MaxRAMPercentage=75 Encher
50 MB
100 MB
150 MB
a JVM avisou: Java heap space
saiu com 3
```

Também falhou, mas a **JVM** percebeu. Há mensagem, dá para gravar um [retrato da memória](/conceitos/dump-de-heap-em-java) e para sair com ordem.

O segundo é muito melhor de investigar. Junte `-XX:+ExitOnOutOfMemoryError`: um programa sem memória fica estranho, e é preferível abrir outro.

## Processador

Freado, o programa continua certo, só que devagar. Dói na **partida**, quando a JVM carrega classes e traduz código. A mesma cantina, até ficar pronta:

```text saída
0,25 de um núcleo    16,5 s
0,5                   8,1 s
1                     3,9 s
2                     1,9 s
4                     1,7 s
```

Com um quarto de núcleo, quase dezessete segundos. Se a plataforma só espera dez para declarar o programa morto, ele nunca abre: é morto e recomeça, para sempre.

E há um engano silencioso: a JVM olha o **limite** para decidir quantas threads usar no coletor e no `parallelStream`. Com limite 1, ela trabalha como se a máquina tivesse um núcleo só.

- [ ] O heap é uma porcentagem, e sobra espaço para o resto
- [ ] Existe um limite de memória, e eu o escolhi medindo
- [ ] Sei qual coletor está em uso
- [ ] O tempo de partida foi medido **com** o limite de CPU

> [!nao] Conferir em um minuto
>
> `java -XX:+PrintFlagsFinal -version | grep -E "MaxHeapSize|UseG1GC"`, dentro do contêiner, mostra o que ela escolheu.

> [!atencao] `-Xmx` igual ao limite
>
> É o erro mais comum. Funciona no teste, com pouca gente, e morre no primeiro dia cheio, quando o heap finalmente enche.
