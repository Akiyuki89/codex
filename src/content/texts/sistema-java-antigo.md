> [!definicao]
>
> **Sistema legado** é aquele que continua importante, mas em que todo mundo tem **medo** de mexer. O medo vem da falta de testes e de quem o conheça, e não da idade.

> [!analogia] A fiação da casa antiga
>
> A casa tem sessenta anos e gente morando. Ninguém corta a energia por um ano para trocar todos os fios. O eletricista chega e **não ri** do que vê: aquele fio torto alimenta a geladeira. Ele testa cada tomada, desenha o mapa, põe etiqueta nos disjuntores. Depois troca um **cômodo** por vez. À noite, todo mundo tem luz. Em um ano, a casa está segura, e nunca ficou no escuro.

```animacao
fiacao-da-casa-java
```

## A primeira semana

1. **Faça rodar.** Na sua máquina, do zero. Anote cada passo que faltava no manual. Esse texto já é a sua primeira contribuição
2. **Ache o que importa.** Quais telas são usadas todo dia? O log de acesso responde melhor que as pessoas
3. **Siga um pedido** do começo ao fim, com o depurador. Um só, até o banco
4. **Converse** com quem usa. A regra “estranha” costuma ter uma história
5. Ponha no Git, se não estiver. Acontece

E segure a vontade de criticar. Cada `if` esquisito pode ser um cliente que ligou furioso em 2011.

## Fotografar antes de mexer

Este método calcula o frete. Ninguém sabe a regra, e não há teste:

```java Frete.java
class Frete {
    static int calc(int v, String t, boolean x) {
        int r = 0;
        if (t != null && t.equals("C")) { if (v > 10000) r = 0; else r = 800; if (x) r = r + 300; }
        else { if (v > 15000 && !x) r = 0; else { r = 1200; if (v > 15000) r = r - 200; } }
        if (v == 0) r = 0;
        return r;
    }
}
```

Não tente adivinhar. **Registre** o que ele responde hoje, para muitas entradas. É a fotografia:

```java Foto.java
import java.util.function.*;

interface Regra { int calc(int v, String t, boolean x); }

List<String> fotografar(Regra regra) {
    var foto = new ArrayList<String>();
    for (int v : new int[] {0, 1, 9999, 10000, 10001, 15000, 15001, 90000})
        for (String t : new String[] {"C", "E", null})
            for (boolean x : new boolean[] {false, true})
                foto.add("valor " + v + ", tipo " + t + ", expresso " + x + " -> " + regra.calc(v, t, x));
    return foto;
}

// a versão limpa, escrita depois de entender
int novo(int centavos, String tipo, boolean expresso) {
    if (centavos == 0) return 0;
    if ("C".equals(tipo)) return (centavos > 10000 ? 0 : 800) + (expresso ? 300 : 0);
    if (centavos > 15000) return expresso ? 1200 : 0;
    return 1200;
}

void main() {
    var antes = fotografar(Frete::calc);
    var depois = fotografar(this::novo);
    IO.println(antes.size() + " situações");
    for (int i = 0; i < antes.size(); i++)
        if (!antes.get(i).equals(depois.get(i))) IO.println("antes: " + antes.get(i) + "   agora: " + depois.get(i).replaceAll(".*-> ", ""));
}
```

Rodando com `java Foto.java`:

```text saída
48 situações
antes: valor 15001, tipo E, expresso true -> 1000   agora: 1200
antes: valor 15001, tipo null, expresso true -> 1000   agora: 1200
antes: valor 90000, tipo E, expresso true -> 1000   agora: 1200
antes: valor 90000, tipo null, expresso true -> 1000   agora: 1200
```

A versão limpa parecia certa. A foto achou a diferença: existe um desconto de R$ 2 no expresso caro, que passou despercebido no meio dos `if`.

Está certo ou é um engano de quinze anos? **Pergunte.** Mas não mude sem querer. Escolha valores nas **beiradas**: 10000 e 10001, zero, nulo.

## Trocar por partes

Reescrever tudo do zero parece mais limpo. Só que o sistema antigo continua mudando, o novo nunca o alcança, e o projeto é cancelado no segundo ano. O caminho que termina é outro:

**Um cômodo por vez**

```fluxo
um desvio na frente do sistema
a tela nova atende só o frete
o resto continua no antigo
conferir, desligar o frete antigo
próxima parte
```

Chama-se *strangler fig*, a figueira que cresce em volta da árvore. Entre os dois mundos, uma [camada de tradução](/conceitos/camada-anticorrupcao-em-java), para as esquisitices do velho não entrarem no novo.

## O que dá mais resultado primeiro

1. Build que roda com **um comando**, em um [pipeline](/conceitos/pipeline-de-java-com-github-actions)
2. Log que dê para ler, e uma medida de uso
3. Bibliotecas com falhas conhecidas
4. O [Java novo](/conceitos/atualizar-o-java-de-versao): menos risco e mais desempenho sem tocar nas regras
5. Só então, o código das partes que **mudam muito**

O que é feio e ninguém toca há oito anos pode continuar feio.

- [ ] Roda na minha máquina, e o passo a passo está escrito
- [ ] Fotografei o comportamento antes de mudar
- [ ] Cada mudança é pequena e pode ser desfeita
- [ ] Sei quais partes são usadas de verdade

> [!nao] Vocabulário de museu
>
> Você vai encontrar Struts, JSP, EJB, servidores como JBoss e WebLogic, arquivos `.ear` e muito XML. Não precisa dominar. Aprenda o bastante para seguir o caminho de um pedido.

> [!atencao] Arrumar tudo de passagem
>
> Foi consertar uma linha e reformatou o arquivo. Agora ninguém acha a linha. Mudança de regra em um commit, limpeza em outro.
