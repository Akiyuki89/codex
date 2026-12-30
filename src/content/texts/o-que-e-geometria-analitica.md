> [!definicao]
>
> A **geometria analítica** estuda figuras usando **números**. Cada ponto vira um par $(x, y)$, e cada figura vira uma **equação** que os pontos dela obedecem.

> [!analogia] O endereço da cidade
>
> Para explicar onde fica uma loja, você pode fazer um desenho em um guardanapo. Ou pode dizer: “rua 3, número 2”. O desenho mostra, mas é impreciso e não dá para somar. O endereço é seco, mas cabe em um telefonema, e com dois endereços um aplicativo **calcula** a distância. A geometria analítica troca o guardanapo pelo endereço.

```figura
titulo: O mesmo círculo, em desenho e em conta
plano: -4 4 -3.6 3.6
altura: igual
passo: Um desenho: um círculo de raio 3.
circulo verde: 0 0 3
passo: Escolha um ponto dele. Ele tem um endereço: (x, y).
circulo verde: 0 0 3
ponto ambar: 2.4 1.8 | (2,4; 1,8) @ 3.05 2.3
passo: O endereço forma um triângulo, e Pitágoras dá x² + y² = 9.
circulo verde: 0 0 3
poligono lilas: 0 0 2.4 0 2.4 1.8
ponto ambar: 2.4 1.8
passo: Todo ponto do círculo obedece à mesma regra. Nenhum outro obedece.
circulo verde: 0 0 3
ponto ambar: 2.4 1.8
ponto ambar: -1.8 2.4
ponto ambar: 0 -3
ponto erro: 1 1 | 1² + 1² = 2, não 9 @ 1 0.55
```

## A tradução

Toda a matéria é um dicionário de duas colunas:

| No desenho | Na conta |
| --- | --- |
| um ponto | um par $(x, y)$ |
| uma figura | uma equação |
| o ponto está na figura | os números **cabem** na equação |
| duas figuras se cruzam | as duas equações valem **juntas** |
| tamanho | uma raiz quadrada |

Leia a terceira linha outra vez. Ela é a mais importante: **estar na figura é fazer a conta dar certo**.

## Um exemplo inteiro

**O ponto $(2, 5)$ está na reta $y = 2x + 1$?**

### 1. Separe os números

$x = 2$ e $y = 5$

### 2. Ponha no lugar

$5 = 2 \cdot 2 + 1$

### 3. Faça a conta

$5 = 5$

### 4. Leia

Deu certo: o ponto **está** na reta

E o ponto $(3, 6)$? A conta seria $6 = 2 \cdot 3 + 1 = 7$. Deu errado, então ele **não está**. Sem desenhar nada.

## Por que não confiar só no desenho

O lápis engana. Duas retas que parecem paralelas podem se cruzar daqui a 200 metros. Três pontos que parecem alinhados podem estar um milímetro tortos. A conta não tem esse problema: ou dá zero, ou não dá.

> [!sim] O desenho continua sendo seu amigo
>
> Rabisque **sempre**, mesmo torto. O rabisco diz o que esperar, e a conta dá o valor exato. Se os dois discordarem, há um erro em algum lugar.

## O que vem neste módulo

- **Pontos e vetores:** medir, dividir e apontar.
- **Retas e circunferências:** as duas figuras mais usadas.
- **Cônicas:** o que aparece ao cortar um cone, das antenas às órbitas.
- **Espaço:** o mesmo, com uma terceira coordenada.

## Onde aparece

O mapa do celular, um jogo, o corte de uma máquina e o desenho de uma letra na tela fazem a mesma coisa: guardam **coordenadas** e calculam com elas. A tela não sabe o que é um círculo. Ela sabe quais pontos obedecem a uma conta.

> [!atencao] De onde veio
>
> A ideia apareceu no século XVII, com René Descartes e Pierre de Fermat, cada um por seu caminho. É por isso que se diz plano **cartesiano**: de *Cartesius*, o nome de Descartes em latim.

## Treine

**1.** O ponto $(1, 4)$ está na reta $y = 3x + 1$?

> [!resposta] Ver a resposta
>
> $3 \cdot 1 + 1 = 4$. **Sim.**

**2.** O ponto $(3, 4)$ está no círculo $x^2 + y^2 = 25$?

> [!resposta] Ver a resposta
>
> $9 + 16 = 25$. **Sim.**

**3.** E o ponto $(5, 1)$, no mesmo círculo?

> [!resposta] Ver a resposta
>
> $25 + 1 = 26$, e não 25. **Não:** está um tiquinho para fora.
