> [!definicao]
>
> **Native Image** é a ferramenta do **GraalVM** que compila um programa Java inteiro, com o pedaço do Java que ele usa, em um **executável** comum do sistema. Para rodar, não há JVM.

> [!analogia] O filme e a peça
>
> Na **peça**, os atores se arrumam, o cenário sobe, a cortina abre: meia hora até a primeira fala. Mas eles sentem a plateia e **melhoram** a cada noite. O **filme** começa no instante em que se aperta o botão. Está gravado. Também não muda: se faltou uma cena, ninguém no cinema pode improvisá-la. E gravar levou meses.

```animacao
filme-e-peca-java
```

## Um programa pequeno

```java Comanda.java
import java.util.*;

public class Comanda {
    static final Map<String, Integer> CARDAPIO = Map.of("bolo", 1250, "suco", 800, "torta", 1500);

    public static void main(String[] args) throws Exception {
        int total = 0;
        for (var nome : args) total += CARDAPIO.getOrDefault(nome, 0);
        System.out.println("total: " + total + " centavos");
    }
}
```

```bash
javac -d classes Comanda.java
native-image --no-fallback -cp classes Comanda comanda
```

Levou 18 segundos, 16 núcleos trabalhando e 1,4 GB de memória para compilar este programinha. Saiu um arquivo `comanda` de 13 MB. Rodei os dois em uma máquina, o segundo **sem Java instalado**:

| | Tempo do `bolo suco` |
| --- | --- |
| `java -cp classes Comanda bolo suco` | 0,030 s |
| `./comanda bolo suco` | 0,004 s |

## A cantina inteira

Com Spring Boot, há um perfil pronto:

```bash
./mvnw -Pnative native:compile
```

A compilação levou um minuto e 25 segundos e chegou a 4,4 GB de memória. Depois, com 512 MB e 2 núcleos, até ficar pronta:

```text saída
um .jar            1,99 s   134 MB
nativo             0,09 s    38 MB
```

Vinte vezes mais rápido para abrir, e menos de um terço da memória.

## O que não foi visto não existe

O compilador percorre o programa a partir do `main` e leva só o que **alcança**. Isso quebra o que o Java decide na hora. Acrescentei uma classe cujo nome vem de fora:

```java
var classe = Class.forName(args[1]);        // o nome só é conhecido ao rodar
System.out.println(classe.getDeclaredConstructor().newInstance());
```

Na JVM, `Moldura` aparece. No executável:

```text
Exception in thread "main" java.lang.ClassNotFoundException: Moldura
```

Compilou sem reclamar e falhou **ao rodar**. A solução é declarar, em `META-INF/native-image/reachability-metadata.json`:

```json
{ "reflection": [ { "type": "Moldura",
    "methods": [ { "name": "<init>", "parameterTypes": [] } ] } ] }
```

Compilei de novo, e funcionou. O Spring, o Hibernate e muitas bibliotecas já trazem esses arquivos. As que não trazem são o seu trabalho. Quem ajuda é um agente, que observa o programa na JVM e escreve o arquivo: `-agentlib:native-image-agent=config-output-dir=...`.

O mesmo vale para recursos lidos do classpath, *proxies* e [serialização](/conceitos/evitar-serializacao-nativa-em-java).

## Vale a pena?

| | JVM | Nativo |
| --- | --- | --- |
| Abrir | Segundos | Milésimos |
| Memória | Mais | Menos |
| Velocidade depois de horas no ar | Em geral maior, por causa do JIT | Boa |
| Compilar | Segundos | Minutos |
| Investigar um problema | Todas as ferramentas | Parte delas |

- **Sim**: comandos de terminal, funções que ligam e desligam, dezenas de cópias pequenas
- **Provavelmente não**: um servidor que fica semanas no ar

No meio do caminho está o [cache AOT](/conceitos/cds-e-cache-aot-no-spring): metade do ganho na partida, quase nenhum risco.

- [ ] A partida ou a memória são um problema medido
- [ ] Os testes rodam **no executável** (`-PnativeTest`), e não só na JVM
- [ ] O servidor de build tem memória para isso
- [ ] As bibliotecas que uso dão suporte

> [!nao] Um executável por sistema
>
> O arquivo feito no Linux não abre no Windows, e o de processador Intel não serve em ARM. Compile em cada um.

> [!atencao] Testei na JVM, publiquei o nativo
>
> São dois programas diferentes. O caminho pouco usado, com reflexão, só falha quando alguém passar por ele.
