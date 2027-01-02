> [!definicao]
>
> **Modelo de receita** é o jeito de o jogo ganhar dinheiro. A escolha muda o próprio jogo: quem vende uma vez quer que você **termine contente**; quem vende todo dia quer que você **volte todo dia**.

> [!analogia] Três jeitos de vender o pião
>
> Um vende o pião por dez reais. Outro dá o pião e vende a **corda**. O terceiro vende um saquinho fechado, e talvez haja um pião dentro. Os dois primeiros explicam o que você leva. O terceiro vende **vontade de tentar de novo**.

```animacao
saquinho-fechado-cpp
```

## Os modelos

| Modelo | Como | Cuidado |
| --- | --- | --- |
| **Preço único** | Paga e joga | Precisa vender bem no começo |
| **Expansão** | Mais conteúdo, depois | O jogo base tem de estar inteiro |
| **Grátis com enfeites** | Roupas, cores | Exige muita gente, e novidade sempre |
| **Anúncios** | Ver para ganhar algo | Paga pouco por pessoa, irrita muito |
| **Assinatura** | Mensalidade, ou catálogo de uma loja | Depende de contrato |
| **Passe de temporada** | Prêmios por jogar em um período | Cria obrigação, e medo de perder |
| **Apoio** | Financiamento coletivo | Você vendeu uma promessa |

## Quanto cobrar

Olhe dez jogos parecidos em tamanho e acabamento, e veja o preço **e** a nota. Depois faça a conta:

```cpp conta.cpp
#include <print>

int main() {
    const double custo = 48'000;                     // um ano de contas pagas, em reais
    for (double preco : {20.0, 35.0, 50.0}) {
        double medio = preco * 0.75;                 // quase todo mundo compra em promoção
        double liquido = medio * 0.92 * 0.70 * 0.85; // devoluções, loja, impostos (suposição)
        std::println("a R$ {:>2.0f}: sobram R$ {:>5.2f} por cópia, e empata com {:>5.0f} cópias", preco, liquido, custo / liquido);
    }
}
```

```bash
g++ -std=c++23 conta.cpp -o conta && ./conta
```

```text saída
a R$ 20: sobram R$  8.21 por cópia, e empata com  5846 cópias
a R$ 35: sobram R$ 14.37 por cópia, e empata com  3340 cópias
a R$ 50: sobram R$ 20.53 por cópia, e empata com  2338 cópias
```

As porcentagens são **suposições** para mostrar a conta. Troque pelas suas, com um contador.

Use os preços **por região** que a loja sugere, e revise. O preço convertido do dólar costuma ser alto demais para o Brasil.

## Caixas-surpresa

A **loot box** é uma compra em que não se sabe o que vem. Ela funciona pelo mesmo mecanismo da aposta: o **quase** dá vontade de tentar de novo. Crianças são as mais expostas.

A Lei 15.211, de 2025, em vigor desde **17 de março de 2026**, **proíbe** essas caixas em jogos voltados a crianças e adolescentes ou de acesso provável por eles. Outros países restringem ou proíbem também. Na Europa, o sistema PEGI passou a dar classificação mínima de 16 anos a jogos novos com itens pagos sorteados.

Dúvida se o seu caso entra? Pergunte a um advogado **antes** de programar.

## Truques que não valem o que custam

| Truque | O que é |
| --- | --- |
| Moeda que esconde o preço | 480 cristais são quantos reais? |
| Pacote que nunca fecha | A peça custa 90, e vendem de 100 |
| Relógio falso | "Só hoje", todo dia |
| Botão trocado | "Comprar" onde estava o "fechar" |
| Dificuldade que só o cartão resolve | O jogo fica ruim de propósito |

Funcionam por um tempo. Depois vêm a devolução, a nota baixa e, cada vez mais, a lei.

## Uma régua

Você explicaria a compra, em voz alta, à mãe de um jogador de doze anos? Se a frase engasga, mude a compra.

> [!nao] Grátis não é barato
>
> Um jogo grátis precisa de servidores, eventos, suporte e novidade por anos. Para uma pessoa só, vender um jogo terminado é mais saudável.

> [!atencao] Promoção
>
> Uma promoção de lançamento pequena ajuda quem já estava de olho. Um corte enorme no primeiro mês ensina todos a **esperar**.
