> [!definicao]
>
> **AOT** (*ahead of time*, antes da hora) é adiantar um trabalho que a JVM faria toda vez que abre. No Java 25, o resultado fica em um arquivo, o **cache AOT**.

> [!analogia] A mochila pronta na véspera
>
> De manhã, o Rui procura o estojo, acha um pé do tênis, assina a agenda. Quinze minutos, **todo dia**, para as mesmas coisas. A Ana arruma na véspera: mochila na porta, tênis do lado. De manhã, é pegar e sair. Ela não corre mais que o Rui. Só fez **antes** o que não precisava ser feito na pressa. E, se o horário mudou, ela arruma de novo.

```animacao
mochila-na-vespera-java
```

## O que demora na partida

Ao abrir, um programa Java acha centenas de classes, confere, liga umas às outras e começa a interpretar. Nada disso muda de um dia para o outro. É trabalho repetido.

## Treinar e usar

```java Cardapio.java
void main() {
    var precos = new TreeMap<String, Integer>();
    for (var item : List.of("bolo", "café", "suco")) precos.merge(item, item.length() * 100, Integer::sum);
    IO.println(precos.entrySet().stream().map(Object::toString).collect(Collectors.joining(", ")));
    var formato = java.time.format.DateTimeFormatter.ofPattern("EEEE", Locale.of("pt", "BR"));
    IO.println(LocalDate.of(2026, 12, 29).format(formato));
}
```

Empacote e rode uma vez **em treino**:

```bash
javac -d saida Cardapio.java
jar --create --file cardapio.jar --main-class Cardapio -C saida .
java -XX:AOTCacheOutput=cardapio.aot -jar cardapio.jar
```

O programa faz o que sempre faz e, ao terminar, deixa o `cardapio.aot`. Daí em diante:

```text saída
bolo=400, café=400, suco=400
terça-feira
```

Quanto se ganha? Aqui vai a média de vinte partidas de cada jeito:

```text saída
sem o cache: 52 ms
com o cache: 44 ms
```

Em um programa deste tamanho, a diferença é pequena. Ela cresce com o número de classes. Um sistema com Spring, que carrega milhares, sente muito mais.

## Um bom treino

O arquivo guarda o que o treino **viu**. Se você só abriu e fechou, ele aprendeu a abrir. Faça o programa passar pelo que é comum: um pedido, uma consulta, uma resposta.

Três regras para ele servir depois:

1. O **mesmo** Java, no mesmo tipo de máquina
2. O **mesmo** classpath, na mesma ordem
3. O `.jar` **não mudou**

Se algo não bate, o Java ignora o arquivo e abre do jeito normal. O programa funciona, só que sem o ganho. Para descobrir se foi usado mesmo, `-XX:AOTMode=on` faz ele **falhar** em vez de seguir calado.

## Outros dois caminhos

| | O que faz | Custa |
| --- | --- | --- |
| CDS | Guarda as classes já lidas. O do próprio JDK vem ligado | Quase nada |
| Cache AOT | Guarda as classes **já ligadas** e as anotações do JIT | Um treino a cada versão |
| GraalVM Native Image | Gera um programa sem JVM | Compilação longa, e reflexão precisa ser declarada |

O terceiro abre em milissegundos e gasta pouca memória. Em troca, perde o JIT, que aprende com o uso. Serve bem a comandos de terminal e a funções que ligam e desligam na nuvem.

- [ ] A partida é mesmo um problema aqui
- [ ] O treino faz parte da montagem da imagem
- [ ] Ele é refeito a cada versão

> [!nao] De onde vem
>
> O trabalho se chama **Project Leyden**. O cache apareceu no Java 24, e o 25 juntou o treino em um comando só. No 26, ele passou a servir a qualquer coletor de lixo, inclusive o ZGC.

> [!atencao] Otimizar quem abre uma vez por mês
>
> Um servidor que fica semanas no ar não ganha nada relevante com meio segundo a menos na partida. Isso importa quando o programa abre **muitas vezes**: testes, comandos, funções na nuvem, máquinas que sobem no pico.
