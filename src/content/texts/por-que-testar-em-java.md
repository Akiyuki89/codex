> [!definicao]
>
> Um **teste automatizado** é um pedaço de código que chama o seu programa com valores conhecidos e confere se a resposta é a esperada. Se não for, ele avisa.

> [!analogia] Provar a sopa
>
> A Lia faz sopa há vinte anos e **prova** toda panela antes de servir. Não é falta de confiança. É que o sal pode ter vindo diferente, ou alguém pode ter mexido no fogo. Uma colherada custa dois segundos. Servir cem pratos salgados custa a tarde. O teste é a colherada, só que um robô prova **todas** as panelas, toda vez que alguém toca na cozinha.

```animacao
provar-a-sopa-java
```

## O teste que você já faz

Você escreve o código, roda, digita um valor, olha a tela e pensa “certo”. Isso é um teste, feito à mão. O problema vem depois:

- Amanhã você muda outra coisa. Vai conferir **tudo** de novo?
- São quinze casos. Você confere três e supõe o resto
- Daqui a seis meses, ninguém lembra qual era o resultado certo

O teste automatizado é essa mesma conferência, **escrita**.

## Um teste sem ferramenta nenhuma

A cantina dá 10% de desconto em compras **a partir de** R$ 50,00. Os valores estão em centavos:

```java Desconto.java
int aplicar(int centavos) {
    return centavos > 5000 ? centavos * 90 / 100 : centavos;
}

void conferir(String caso, int esperado, int veio) {
    IO.println((esperado == veio ? "ok     " : "FALHOU ") + caso + ": esperava " + esperado + ", veio " + veio);
}

void main() {
    conferir("compra pequena", 1000, aplicar(1000));
    conferir("compra grande", 5400, aplicar(6000));
    conferir("exatos R$ 50", 4500, aplicar(5000));
}
```

Rodando com `java Desconto.java`:

```text saída
ok     compra pequena: esperava 1000, veio 1000
ok     compra grande: esperava 5400, veio 5400
FALHOU exatos R$ 50: esperava 4500, veio 5000
```

Os dois primeiros casos passam, e à mão você talvez parasse ali. O terceiro mostrou o defeito: “a partir de” inclui o 50, e o código usou `>` onde devia ser `>=`. **Erros moram nas bordas.**

Na prática, ninguém escreve o método `conferir`. Existe o JUnit, que faz isso e muito mais.

## O que você ganha

| Sem testes | Com testes |
| --- | --- |
| Medo de mexer no que funciona | Muda, roda, e em segundos sabe |
| O cliente acha o defeito | O computador acha antes |
| “O que este método deveria fazer?” | O teste mostra, com exemplo |
| O defeito volta | Um teste impede a volta |

## Tamanhos de teste

| Tipo | Confere | Velocidade | Quantos |
| --- | --- | --- | --- |
| **Unidade** | Uma classe ou regra, sozinha | Milésimos de segundo | Muitos |
| **Integração** | O código com um banco ou serviço de verdade | Segundos | Alguns |
| **Ponta a ponta** | O sistema inteiro, como o usuário vê | Minutos | Poucos |

É a **pirâmide de testes**: larga embaixo, fina em cima. Quanto mais alto, mais lento, e mais difícil saber **onde** está o defeito quando falha.

## O que testar primeiro

Não dá para testar tudo no primeiro dia. Comece por onde o erro custa caro:

1. Contas com dinheiro, datas e limites
2. Regras com muitos “se”
3. Todo defeito que já apareceu: escreva o teste **antes** de consertar

Não gaste tempo testando um getter, ou o que é responsabilidade da biblioteca.

- [ ] As regras de dinheiro têm teste
- [ ] Os testes rodam com um comando
- [ ] Cada defeito consertado ganhou um teste

> [!nao] Teste não prova ausência de erro
>
> Ele prova que **aqueles casos** funcionam. Um caso em que ninguém pensou continua descoberto. Por isso escolher bem os casos importa mais do que ter muitos.

> [!atencao] Deixar para o final
>
> “Depois eu testo” costuma virar nunca. E código escrito sem pensar em teste fica difícil de testar. Escreva junto, enquanto a regra está fresca.
