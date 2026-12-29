> [!definicao]
>
> Um **framework** é uma base pronta: ele cuida do que todo sistema web precisa, e você escreve só a parte do seu negócio. Em Java, os mais conhecidos são **Spring Boot**, **Quarkus**, **Micronaut** e os servidores **Jakarta EE**.

> [!analogia] O apartamento mobiliado
>
> Você pode construir a casa tijolo por tijolo. Ou alugar um **apartamento mobiliado**: cama, fogão e mesa já estão lá, e você leva as roupas. Um tem de tudo, inclusive três jogos de panela que você nunca vai usar, e todos os vizinhos sabem como consertar a torneira. Outro é compacto, com móveis dobráveis já **montados na fábrica**: você entra e está pronto. Os dois são bons. Depende de quanto tempo você fica e de quantas vezes se muda.

```animacao
apartamento-mobiliado-java
```

## Lado a lado

| | Spring Boot 4 | Quarkus 4 | Micronaut 5 | Servidor Jakarta EE |
| --- | --- | --- | --- | --- |
| Java mínimo | 17 | 21 | 25 | Depende da versão |
| Prepara as peças | Ao abrir (ou ao compilar, se você pedir) | Ao **compilar** | Ao **compilar** | Ao abrir |
| Partida | Alguns segundos | Rápida | Rápida | Mais lenta |
| Exemplos e respostas | Muitíssimos | Muitos | Alguns | Muitos, vários antigos |
| Vagas que pedem | A maioria | Crescendo | Poucas | Empresas grandes e governo |

## A mesma API em cada um

Um endereço que responde um texto. No **Spring Boot**:

```java
@RestController
class Cardapio {
    @GetMapping("/bolo")
    String bolo() { return "sai em 10 minutos"; }
}
```

No **Quarkus**, com as etiquetas do Jakarta REST:

```java
@Path("/bolo")
class Cardapio {
    @GET
    String bolo() { return "sai em 10 minutos"; }
}
```

No **Micronaut**:

```java
@Controller
class Cardapio {
    @Get("/bolo")
    String bolo() { return "sai em 10 minutos"; }
}
```

Viu? Quem aprende um, lê os outros. O que muda são os nomes.

## O que é “preparar ao compilar”

Quando o Spring abre, ele **procura** as suas classes, lê as etiquetas e liga umas às outras. Isso leva um tempo e um pouco de memória, a cada partida.

Quarkus e Micronaut fazem essa procura **durante a compilação** e gravam o resultado. Ao abrir, está tudo ligado. É a diferença entre montar o móvel em casa e recebê-lo montado.

Faz diferença quando o programa abre **muitas vezes**: funções que ligam e desligam na nuvem, máquinas que sobem em um pico. Em um servidor que fica semanas no ar, quase nenhuma.

O Spring diminuiu a distância: também sabe preparar antes, e aproveita o cache [AOT](/conceitos/aot-em-java) do Java.

## Como escolher

```ramos
Qual framework
A empresa já usa um? | sim: use o mesmo
É o seu primeiro? | sim: Spring Boot
Precisa abrir em milissegundos, muitas vezes? | sim: olhe Quarkus e Micronaut
O cliente exige um servidor de aplicação? | sim: Jakarta EE
O time já conhece um deles? | sim: esse, sem dúvida
```

O último ponto pesa mais do que parece. Um time que domina uma ferramenta “pior” entrega antes de um que está aprendendo a “melhor”.

## Não case com ele

Se a regra do seu negócio está cheia de etiquetas do framework, trocar é reescrever. Se ela está em classes comuns, e o framework só **chama** essas classes, trocar é trocar a borda. Os módulos de arquitetura deste curso cuidam disso.

Este curso segue com **Spring Boot**, porque é o que você mais vai encontrar.

- [ ] A escolha tem um motivo escrito
- [ ] O time sabe, ou tem tempo para aprender
- [ ] A versão ainda recebe correções

> [!nao] Versão que ainda recebe correções
>
> Cada versão do Spring Boot recebe correções gratuitas por cerca de um ano. Fique em uma suportada, e planeje a troca. Sistemas parados na versão 2 já não recebem as gratuitas.

> [!atencao] Escolher por gráfico de velocidade
>
> Aquele teste respondia “olá” em uma máquina enorme. O seu sistema passa 95% do tempo esperando o banco. O framework raramente é o que o deixa lento.
