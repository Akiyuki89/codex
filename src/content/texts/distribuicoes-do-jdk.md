> [!definicao]
>
> O código do Java é público e se chama **OpenJDK**. Uma **distribuição** é esse código já montado, testado e empacotado por alguém, pronto para instalar. Existem várias, e todas são Java de verdade.

> [!analogia] Pão francês é pão francês
>
> A receita do pão francês é conhecida. A padaria da esquina faz. O mercado faz. O posto de gasolina faz. Você compra em qualquer um, corta ao meio, e o seu **sanduíche fica igual**. O que muda é o horário, o preço e quem atende se vier queimado. Com o JDK é assim: mesma receita, padarias diferentes.

```animacao
pao-frances-java
```

## Por que há tantos

Ao procurar “baixar Java”, aparecem dez opções, e o iniciante trava. Respire: qualquer uma serve para aprender.

| Distribuição | Quem faz | Bom saber |
| --- | --- | --- |
| [Eclipse Temurin](https://adoptium.net/) | Comunidade Adoptium | Gratuita, neutra, muito usada |
| [Amazon Corretto](https://aws.amazon.com/corretto/) | Amazon | Gratuita. Comum em quem usa a nuvem dela |
| [Microsoft Build of OpenJDK](https://learn.microsoft.com/en-us/java/openjdk/download) | Microsoft | Gratuita. Comum no Azure |
| [Azul Zulu](https://www.azul.com/downloads/) | Azul | Gratuita, com suporte pago à parte |
| [Oracle JDK](https://www.oracle.com/java/technologies/downloads/) | Oracle | Gratuita **por um período**. Leia abaixo |

## O cuidado com a licença da Oracle

A Oracle libera cada LTS de graça, inclusive para empresas, só **por um tempo**. A versão 25 está prevista até **setembro de 2028**. Depois, as novas correções passam a ter outra licença, que cobra de empresas em produção. Foi o que aconteceu com a 21 no fim de 2026.

Para estudar, não muda nada. Para uma empresa, pode virar uma conta grande e inesperada. É por isso que tantas preferem as outras da tabela.

## Todas passam na mesma prova

Existe uma bateria enorme de testes oficiais, o **TCK**, que confere se um Java se comporta como Java. As distribuições conhecidas passam por ela. Então você pode desenvolver com uma e publicar com outra.

## Descobrir qual está instalada

O programa pode perguntar ao próprio Java:

```java QuemFez.java
void main() {
    IO.println(System.getProperty("java.vendor"));
    IO.println(System.getProperty("java.version"));
}
```

Rodando com `java QuemFez.java`:

```text saída
Eclipse Adoptium
25.0.5.1
```

*Vendor* é fornecedor. Aqui, quem montou foi a **Eclipse Adoptium**, no pacote Temurin.

## Como escolher sem sofrer

**Escolha em uma linha**

```fluxo
A empresa já usa uma? A mesma
Trabalha em uma nuvem? A dela combina
Nenhum dos dois? Temurin
```

- [ ] Sei que OpenJDK é o código e distribuição é o pacote
- [ ] Vou de Temurin, ou da que a minha empresa usa
- [ ] Sei que a licença da Oracle tem prazo

> [!nao] Baixar de um site qualquer
>
> Páginas de “Java grátis” podem trazer programa indesejado junto. Use o endereço oficial da distribuição.

> [!atencao] Mesmo Java, prazos diferentes
>
> Cada organização decide até quando corrige cada versão. Antes de adotar uma na empresa, confira a tabela de [suporte](https://adoptium.net/support/) dela.
