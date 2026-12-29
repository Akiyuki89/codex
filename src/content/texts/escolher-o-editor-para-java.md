> [!definicao]
>
> Um **editor** é onde você escreve o código. Uma **IDE** é um editor que **entende** a linguagem: completa palavras, sublinha erros, executa e ajuda a procurar defeitos.

> [!analogia] Três bicicletas
>
> Dá para ir à escola com qualquer uma. A **com marcha e computador de bordo** faz quase tudo por você, e é mais pesada. A **leve** sai rápido, e você prende nela só o que quiser. A **antiga do tio** é firme e conhece todas as ruas do bairro. Nenhuma pedala sozinha. Escolha uma, ajuste o banco e **vá**.

```animacao
tres-bicicletas-java
```

## As três mais usadas

| | IntelliJ IDEA | VS Code | Eclipse |
| --- | --- | --- | --- |
| **Ajuda em Java** | Excelente, pronta | Muito boa, com extensão | Muito boa |
| **Peso** | Maior | Menor | Médio |
| **Preço** | Parte gratuita e parte paga | Gratuito | Gratuito |
| **Bom para** | Começar e trabalhar | Quem já usa | Quem encontra no trabalho |

Desde o fim de 2025, o IntelliJ é **um programa só**. Ao abrir, ele oferece um teste da parte paga. Pode recusar: a gratuita atende a trilha inteira.

## Minha sugestão

**Nunca programou?** IntelliJ IDEA. Tudo já vem ligado.

**Já usa o VS Code** para outra coisa? Fique nele. Instale a extensão **Extension Pack for Java** e siga o [guia oficial](https://code.visualstudio.com/docs/java/java-tutorial).

**Computador fraco,** com 4 GB de memória? VS Code.

## Primeiro projeto no IntelliJ

1. **New Project**
2. Em *Language*, escolha **Java**
3. Em *JDK*, escolha o **25**. Se não aparecer, a própria lista oferece baixar
4. Dê um nome, como `cantina`, e crie
5. Abra o arquivo `Main.java` e clique na **setinha verde**

O resultado aparece embaixo, em uma área chamada *Run*.

## O que a IDE faz por você

**Enquanto você digita**

```fluxo
Completa o resto da palavra
Sublinha em vermelho o que não compila
Sugere o conserto
Executa com um clique
Para no meio, para você olhar
```

O último item se chama **depurar**, ou *debug*. Você marca uma linha, o programa **congela** ali e mostra quanto vale cada coisa. Vai ser o seu melhor amigo em poucas semanas.

## Cinco atalhos que pagam o esforço

| Quero | IntelliJ no Windows e no Linux | VS Code |
| --- | --- | --- |
| Conserto sugerido | Alt + Enter | Ctrl + . |
| Procurar tudo | Shift duas vezes | Ctrl + P |
| Mudar um nome em todo lugar | Shift + F6 | F2 |
| Arrumar o alinhamento | Ctrl + Alt + L | Shift + Alt + F |
| Ir para onde aquilo foi criado | Ctrl + B | F12 |

- [ ] Escolhi **um** editor e vou ficar um mês com ele
- [ ] Criei um projeto e vi o resultado aparecer
- [ ] Sei usar o conserto sugerido

> [!nao] Passar a semana escolhendo tema e plugin
>
> É gostoso e não ensina nada. Instale, abra e escreva o primeiro programa hoje.

> [!atencao] Rode pelo terminal também
>
> O botão verde esconde etapas. Quem só conhece o botão trava quando precisa rodar em um servidor, que não tem botão. O artigo sobre [compilar e executar](/conceitos/compilar-e-executar-java-pelo-terminal) mostra o que ele faz por trás.
