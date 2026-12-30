> [!definicao]
>
> Um **teste A/B** é um [experimento sorteado](/conceitos/experimento-controlado) entre duas versões. Para perceber uma mudança de $\Delta$ pontos em uma taxa $p$, com $\alpha = 5\%$ e poder de 80%, são precisos, **por grupo**:

$$
n \approx \frac{16\,p(1 - p)}{\Delta^2}
$$

> [!analogia] Duas placas de sorvete
>
> Na segunda, a placa azul: 30 sorvetes. Na terça, a vermelha: 45. A vermelha é melhor? Terça fez mais calor. O jeito certo é ter as **duas ao mesmo tempo**, e cada freguês ver uma, por sorteio. Calor, feriado e chuva atingem as duas igual.

```figura
titulo: Quantas visitas por grupo?
plano: -0.15 3.15 -1500 32500
altura: 270
marcas: 1 10000
controle: d 0.3 3 1 0.1
controle: p 1 20 5 1
leitura: taxa de {p}%, para notar {d} ponto: {16*p*(100-p)/d^2} visitas por grupo
curva verde: 16*p*(100-p)/x^2 0.12 3.15
ponto ambar: d 16*p*(100-p)/d^2
```

## Passo a passo: antes

**A página converte 5%. Quero perceber se passar para 6%.**

### 1. Diferença

$\Delta = 0{,}01$

### 2. Aplique

$\frac{16 \cdot 0{,}05 \cdot 0{,}95}{0{,}0001} = 7600$ por grupo

### 3. Total

15 200 visitas

### 4. Quanto tempo?

com 1000 visitas por dia, 16 dias

### 5. Arredonde para semanas inteiras

3 semanas: cada dia da semana entra igual

Para notar **metade** da diferença, são **4 vezes** mais visitas.

## Passo a passo: depois

**A: 380 em 7600 (5,0%). B: 456 em 7600 (6,0%).**

### 1. Diferença

$1$ ponto

### 2. Erro padrão

$\sqrt{\frac{0{,}05 \cdot 0{,}95 + 0{,}06 \cdot 0{,}94}{7600}} \approx 0{,}37$ ponto

### 3. z

$\frac{1}{0{,}37} \approx 2{,}70$, com $p \approx 0{,}7\%$

### 4. Intervalo

de 0,27 a 1,73 ponto

B ganha, e o ganho pode ser de 5% a 35% sobre a taxa antiga. Prometa o do meio, com cautela.

## O erro de espiar

Olhar todo dia e parar quando $z > 1{,}96$ parece esperto. É como jogar dardos e desenhar o alvo quando um cai em um bom lugar. A chance de alarme falso:

| Espiadas | Alarme falso |
| --- | --- |
| 1 | 5% |
| 5 | 14% |
| 10 | 19% |
| 20 | 25% |

Saídas: não olhar, usar um limite mais alto nas olhadas (métodos **sequenciais**) ou o jeito [bayesiano](/conceitos/atualizar-uma-taxa-com-a-beta), com regra de parada definida antes.

## Outras armadilhas

> [!atencao] Sorteie pessoas, e não cliques
>
> Se a mesma pessoa vê A de manhã e B à tarde, os grupos se misturam. E os cliques de uma pessoa não são [independentes](/conceitos/eventos-independentes).

> [!atencao] Confira a divisão
>
> Era para ser 50/50 e deu 7600 contra 7100? Não é acaso ($z \approx 4$): há um defeito no sorteio ou no registro. **Não analise** antes de consertar.

> [!nao] O efeito novidade
>
> Usuários antigos clicam no botão novo por curiosidade. Em duas semanas, passa. Veja se o efeito cai com o tempo.

> [!sim] Medidas de proteção
>
> A conversão subiu, e as devoluções também. Antes de começar, liste o que **não pode** piorar: tempo de carregamento, cancelamentos, reclamações.

## E se não der significativo?

Você aprendeu que a diferença, se existe, é pequena: olhe o intervalo. De $-0{,}2$ a $+0{,}3$ ponto quer dizer “tanto faz”: fique com a mais simples. De $-2$ a $+3$ quer dizer “não sabemos”: faltaram dados. A maioria das ideias testadas não melhora nada, mesmo nas grandes empresas.

## Treine

**1.** Taxa de 20%, quero notar 2 pontos. Por grupo?

> [!resposta] Ver a resposta
>
> $\frac{16 \cdot 0{,}16}{0{,}0004} = 6400$.

**2.** O site tem 200 visitas por dia. Dá para esse teste?

> [!resposta] Ver a resposta
>
> Levaria 64 dias: melhor testar mudanças maiores.

**3.** Com 3 dias de um teste de 14, B está ganhando com $p = 0{,}03$. O que fazer?

> [!resposta] Ver a resposta
>
> Continuar até o fim combinado.
