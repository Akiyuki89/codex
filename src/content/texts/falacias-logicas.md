> [!definicao]
>
> Uma **falácia** é um argumento **inválido** que **parece** válido. A conclusão pode até ser verdadeira, mas não por causa dele.

> [!analogia] A nota falsa
>
> Uma nota falsa boa tem a cor certa, o tamanho certo e o desenho certo. Quem não olha contra a luz aceita. A falácia tem “se”, tem “logo”, tem tom de certeza. Olhar contra a luz é perguntar: **existe um jeito de as premissas serem verdade e a conclusão não?**

```figura
titulo: Ter rabo não faz de você um gato
plano: 0 10 0 6
altura: 250
eixos: nenhum
circulo neutro: 5 2.9 2.7
texto neutro: 5 5 | tem rabo
disco verde: 4 2.4 1.1 | gatos
disco erro: 6.6 2.4 0.35
texto erro: 5.9 1.4 | cachorro
```

## As duas mais comuns

**Afirmar o consequente.** “Todo gato tem rabo. Rex tem rabo. Logo, Rex é gato.” Rex é o cachorro do desenho. O erro é andar na seta ao contrário:

$$
P \to Q, \quad Q \quad\not\therefore\quad P
$$

**Negar o antecedente.** “Se é gato, tem rabo. Rex não é gato. Logo, Rex não tem rabo.” O rabo de Rex discorda:

$$
P \to Q, \quad \neg P \quad\not\therefore\quad \neg Q
$$

Veja as duas na tabela, procurando a linha em que as premissas são V e a conclusão é F.

$$
\begin{array}{cc|ccc|cc} P & Q & P \to Q & Q & P & \neg P & \neg Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \end{array}
$$

```conta
A linha que derruba as duas: $P = F$, $Q = V$
P \to Q = F \to V = V | a regra vale: Rex não desmente “gato tem rabo”
\text{premissas } P \to Q,\; Q:\; V, V | afirmar o consequente: premissas certas
\text{conclusão } P:\; \erro{F} | e a conclusão é falsa
\text{premissas } P \to Q,\; \neg P:\; V, V | negar o antecedente: premissas certas
\text{conclusão } \neg Q:\; \erro{F} | falsa de novo: os dois argumentos são **inválidos**
```

## Outras que você ouve toda semana

- **Falso dilema.** “Ou você está comigo, ou está contra mim.” E quem não liga?
- **Círculo.** “Ele é honesto porque ele mesmo disse, e ele não mente.” A conclusão estava escondida na premissa.
- **Depois, logo por causa.** “Usei a meia da sorte e ganhei.” Veja [correlação não é causa](/conceitos/correlacao-nao-e-causa).
- **Atacar a pessoa.** “Você fuma, então sua opinião sobre cigarro não vale.” Quem fala não muda a conta.
- **Generalizar depressa.** “Conheci dois franceses antipáticos; franceses são assim.” Dois casos não são todos.
- **Falácia da falácia.** “Seu argumento é ruim, logo sua conclusão é falsa.” Também não segue!

> [!atencao] Falácia não prova o contrário
>
> Achar um erro no argumento de alguém mostra que **aquele** caminho não leva lá. A conclusão ainda pode ser verdade por outro caminho.

## O teste do absurdo

Troque os assuntos e mantenha a forma. “Todo político promete. João promete. Logo, João é político.” Mesma forma: “toda baleia respira. João respira. Logo, João é uma **baleia**.” Se a versão boba falha, a séria também falha.

> [!sim] Seja gentil
>
> Conhecer falácias serve para conferir os **próprios** raciocínios primeiro.

## Treine

**1.** “Se o servidor caiu, o site não abre. O site não abre. Logo, o servidor caiu.” Que falácia é essa?

> [!resposta] Ver a resposta
>
> $P$: o servidor caiu. $Q$: o site não abre. A pessoa usou $P \to Q$ e $Q$ para concluir $P$.
>
> É **afirmar o consequente**: pode ser a sua internet.

**2.** “Ou aumentamos o preço, ou fechamos a empresa.” Que falácia?

> [!resposta] Ver a resposta
>
> **Falso dilema**: dá para cortar gastos, vender mais…

**3.** Ache a versão boba de “todo gênio é incompreendido; sou incompreendido; logo, sou gênio”.

> [!resposta] Ver a resposta
>
> Mantenha a forma “todo A é B; sou B; logo, sou A”.
>
> Todo peixe bebe água; eu bebo água; logo, sou um **peixe**.
