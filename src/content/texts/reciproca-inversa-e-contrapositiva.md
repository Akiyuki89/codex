> [!definicao]
>
> Partindo de $P \to Q$: a **recíproca** é $Q \to P$; a **inversa** é $\neg P \to \neg Q$; a **contrapositiva** é $\neg Q \to \neg P$. **Só a contrapositiva** é equivalente à original.

> [!analogia] O cachorro e o rabo
>
> “Se é meu cachorro, então tem rabo.” Você acha um bicho **sem rabo**. É o seu cachorro? Não! Isso é a **contrapositiva**: sem rabo, então não é ele. Agora você acha um bicho **com** rabo. É o seu cachorro? Pode ser um gato. A **recíproca** não vale.

```figura
titulo: Quem equivale a quem
plano: 0 10 0 6
altura: 260
eixos: nenhum
retangulo verde: 0.4 3.7 4 1.7
texto verde: 2.4 4.9 | original
texto neutro: 2.4 4.2 | P → Q
retangulo ambar: 5.6 3.7 4 1.7
texto ambar: 7.6 4.9 | recíproca
texto neutro: 7.6 4.2 | Q → P
retangulo ambar: 0.4 0.4 4 1.7
texto ambar: 2.4 1.6 | inversa
texto neutro: 2.4 0.9 | ¬P → ¬Q
retangulo verde: 5.6 0.4 4 1.7
texto verde: 7.6 1.6 | contrapositiva
texto neutro: 7.6 0.9 | ¬Q → ¬P
segmento verde: 4.4 3.7 5.6 2.1
tracejado ambar: 5.6 3.7 4.4 2.1
```

As duas verdes dizem a mesma coisa. As duas amarelas também, entre si: a inversa é a contrapositiva da recíproca.

## Um exemplo inteiro

**Original:** se choveu, então a rua molhou. (V)

- **Recíproca:** se a rua molhou, então choveu. **Não garantido**: pode ter sido o caminhão-pipa.
- **Inversa:** se não choveu, então a rua não molhou. **Não garantido**, pelo mesmo caminhão.
- **Contrapositiva:** se a rua não molhou, então não choveu. **Certeza.**

## Por que a contrapositiva vale

$P \to Q$ só é falsa com $P$ verdadeira e $Q$ falsa. A contrapositiva $\neg Q \to \neg P$ só é falsa com $\neg Q$ verdadeira e $\neg P$ falsa. É o **mesmo caso**, dito de trás para a frente.

> [!atencao] Todo mundo cai na recíproca
>
> “Todo golpista pede urgência. Esta mensagem pede urgência. Logo, é golpe.” Pode ser, e vale desconfiar, mas não **segue** da primeira frase. Seu chefe também pede urgência.

## Para que serve

Às vezes provar $P \to Q$ é difícil, e a contrapositiva é fácil. Como as duas são a mesma coisa, prove a fácil. Veja em [prova pela contrapositiva](/conceitos/prova-pela-contrapositiva).

> [!sim] Receita para não errar
>
> Escreva $P$ e $Q$ em dois papéis. Contrapositiva: **troque** os papéis de lugar **e** ponha um “não” em cada um. Fez só uma das coisas? Então mudou o sentido.

## Treine

**1.** Dê a contrapositiva de “se é paulista, então é brasileiro”.

> [!resposta] Ver a resposta
>
> Se não é brasileiro, então não é paulista.

**2.** Dê a recíproca. É verdadeira?

> [!resposta] Ver a resposta
>
> Se é brasileiro, então é paulista. **Falsa**.

**3.** “Se tem senha errada, não entra.” Ele entrou. O que se conclui?

> [!resposta] Ver a resposta
>
> Pela contrapositiva: a senha **não** estava errada.
