> [!definicao]
>
> Três conselhos em siglas. **DRY**: cada regra mora em um lugar só. **KISS**: prefira a solução simples. **YAGNI**: não faça agora o que *talvez* precise depois.

> [!analogia] O canivete de quarenta lâminas
>
> Tem saca-rolhas, lupa, serrinha e palito. É **pesado**, não cabe no bolso, e, para cortar uma maçã, a faca de cozinha ganha. Alguém pensou em tudo o que você *poderia* precisar. Você usa duas lâminas. As outras trinta e oito você carrega, limpa e nunca abre. Código feito “para o futuro” é esse canivete: o peso é hoje, e o uso, talvez.

```animacao
canivete-de-quarenta-laminas-java
```

## DRY: a regra, e não as letras

```java Dry.java
record Item(String nome, int centavos) { }

int freteDoPedido(int centavos) { return centavos >= 10_000 ? 0 : 1_500; }
boolean mostraFreteGratis(int centavos) { return centavos >= 10_000; }

int idadeMinimaParaCadastro() { return 18; }
int produtosPorPagina() { return 18; }

void main() {
    IO.println("frete de 90 reais: " + freteDoPedido(9_000));
    IO.println("mostra o selo? " + mostraFreteGratis(9_000));
}
```

Há duas repetições aí, e só **uma** é um problema.

- O `10_000` aparece duas vezes e é a **mesma regra**. Mudou em um lugar e não no outro? O selo promete, e o caixa cobra
- O `18` também aparece duas vezes, e é **coincidência**. Juntar os dois em uma constante `DEZOITO` faria a página de produtos mudar junto com a lei

A pergunta é: se um mudar, o outro **tem** que mudar? Se sim, junte.

```java Junto.java
static final int MINIMO_FRETE_GRATIS = 10_000;

boolean temFreteGratis(int centavos) { return centavos >= MINIMO_FRETE_GRATIS; }
int frete(int centavos) { return temFreteGratis(centavos) ? 0 : 1_500; }

void main() {
    for (int c : new int[] {9_000, 10_000}) IO.println(c + ": selo " + temFreteGratis(c) + ", frete " + frete(c));
}
```

Rodando com `java Junto.java`:

```text saída
frete de 90 reais: 1500
mostra o selo? false

9000: selo false, frete 1500
10000: selo true, frete 0
```

## Duas vezes, tudo bem

Na primeira vez, escreva. Na segunda, repita e faça uma careta. Na **terceira**, você já viu o que é igual e o que varia. Aí junte.

Juntar cedo demais cria um método com cinco parâmetros e três `if`, tentando servir a dois casos que **pareciam** iguais. Desfazer isso dá mais trabalho que a repetição.

## KISS: simples para quem lê

Simples não é o que tem menos letras. É o que exige guardar **menos coisas na cabeça**.

```java
// curto
return a != null ? a.b() != null ? a.b().c() : null : null;

// simples
if (a == null || a.b() == null) return null;
return a.b().c();
```

## YAGNI: ainda não

“E se um dia a gente vender em dólar?” Então, nesse dia, você muda. Hoje, um `Conversor` com três moedas que ninguém usa precisa ser lido, testado e atualizado.

| Faça agora | Deixe para depois |
| --- | --- |
| O que é caro mudar depois: formato do banco, endereço público da API | Opções de configuração que ninguém pediu |
| Testes | Uma segunda implementação “por garantia” |
| Segurança | Um motor genérico de regras |

YAGNI **não** é desculpa para código ruim. Ele fala de funções a mais, e não de cuidado a menos.

## Quando brigam

DRY pede para juntar. KISS diz que a versão junta ficou complicada. Quem ganha? Quase sempre, **KISS**. Repetição se vê e se conserta. Uma abstração errada se espalha.

- [ ] Cada regra de negócio tem um endereço só
- [ ] Não juntei coisas que só se parecem
- [ ] Todo código tem quem o use hoje
- [ ] O que não é usado foi apagado, e não comentado

> [!nao] O Git guarda
>
> Não deixe código comentado “para o caso de precisar”. Ele está no histórico, e lá não atrapalha ninguém.

> [!atencao] Uma biblioteca comum para tudo
>
> Dez sistemas que dependem de um `comum.jar` não mudam mais sozinhos. Entre sistemas diferentes, um pouco de repetição é o preço da independência.
