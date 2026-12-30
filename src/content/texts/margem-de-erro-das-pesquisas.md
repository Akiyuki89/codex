> [!definicao]
>
> A **margem de erro** de uma pesquisa é metade da largura do [intervalo de confiança](/conceitos/intervalo-de-confianca) de uma proporção, no pior caso ($p = 50\%$):

$$
ME = 1{,}96\sqrt{\frac{0{,}5 \cdot 0{,}5}{n}} \approx \frac{1}{\sqrt{n}}
$$

> [!analogia] O tamanho do dedo na foto
>
> “O candidato tem 40%, com margem de 2.” Pense em uma foto um pouco **borrada**: você vê que a placa diz 40, mas pode ser 38 ou 42. Mais gente ouvida é mais foco. Mas se a câmera foi apontada para o lugar errado, a foto fica nítida... da coisa errada.

```figura
titulo: Mil pessoas ajudam muito; outras mil, pouco
plano: -250 5250 -0.6 11.5
altura: 260
marcas: 1000 2
controle: n 100 5000 2000 100
leitura: {n} entrevistas: margem de {98/raiz(n)} pontos
curva verde: 98/raiz(x) 75 5250
ponto ambar: n 98/raiz(n)
tracejado ambar: n 0 n 98/raiz(n)
```

## A tabela

| Entrevistas | Margem |
| --- | --- |
| 100 | 9,8 pontos |
| 400 | 4,9 |
| 1 000 | 3,1 |
| 2 000 | 2,2 |
| 10 000 | 1,0 |

O tamanho do **país** não entra na conta: 2 mil servem para Portugal e para a Índia.

## Passo a passo: o empate técnico

**A tem 42%, B tem 38%, com 2000 entrevistas e margem de 2,2.**

### 1. Os intervalos

> [!analogia]
>
> 39,8 a 44,2. B: 35,8 a 40,2. Encostam

### 2. A conta certa é a da diferença

$42 - 38 = 4$ pontos

### 3. Erro padrão da diferença

$\sqrt{\frac{0{,}42 + 0{,}38 - 0{,}04^2}{2000}} \approx 2{,}0$ pontos

### 4. Quantos erros padrão?

$\frac{4}{2{,}0} = 2{,}0$

### 5. Leia

A chance de A estar mesmo na frente é alta, perto de 98%

> [!atencao] “Empate técnico” não é empate
>
> Intervalos que se encostam não querem dizer “tanto faz”. No exemplo, A é claramente o favorito. E a margem da **diferença** é de quase 4 pontos, e não de 2,2: quando um sobe, o outro costuma descer.

## O que a margem esconde

- **Amostra torta:** quem atende ao telefone é diferente de quem não atende.
- **Quem mente** ou tem vergonha de responder.
- **Quem muda de ideia** ou não vai votar.
- **A pergunta:** “você apoia **ajudar** os pobres?” e “você apoia **gastar** com assistência?” dão respostas bem diferentes.

Estudos com centenas de eleições mostram que o erro real costuma ser umas **duas vezes** a margem anunciada.

> [!nao] Nos subgrupos, a margem explode
>
> Dos 2000, só 150 são jovens do Norte. A margem para eles é de **8 pontos**. “Candidato cai 5 pontos entre os jovens do Norte” provavelmente é ruído.

> [!sim] Vinte pesquisas valem mais que uma
>
> Cada uma tem seu acaso e seus vícios. A **média** de várias, feitas por institutos diferentes, reduz o acaso e parte dos vícios.

## Treine

**1.** Margem para 625 entrevistas?

> [!resposta] Ver a resposta
>
> $\frac{98}{25} \approx 3{,}9$ pontos.

**2.** Um candidato foi de 20% para 21,5%, com margem de 2. Subiu?

> [!resposta] Ver a resposta
>
> Não dá para dizer: a variação cabe no acaso.

**3.** Para 1% com 2000 entrevistas, a margem é 2,2?

> [!resposta] Ver a resposta
>
> Não: $1{,}96\sqrt{\frac{0{,}01 \cdot 0{,}99}{2000}} \approx 0{,}44$ ponto.
