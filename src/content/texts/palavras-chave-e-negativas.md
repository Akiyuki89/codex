> [!definicao]
>
> A **palavra-chave** é o **assunto que você escolhe**. A **correspondência** diz **quanta liberdade** o Google tem para interpretá-lo. A **palavra negativa** diz onde você **não** quer aparecer.

> [!analogia] “Me vê uma manga”
>
> Na feira, você pede manga. O feirante entende a fruta. Na costureira, a mesma palavra é parte da camisa. O feirante esperto ouve “manga” e olha **onde a conversa acontece**. E, depois da terceira pessoa pedindo manga de camisa, ele põe uma placa: **“aqui não tem roupa”**. A placa é a negativa.

```animacao
manga-da-feira-trafego
```

## As três correspondências

| Tipo | Como se escreve | Pode aparecer para |
| --- | --- | --- |
| **Ampla** | café em grãos | Buscas relacionadas: “torrefação perto de mim” |
| **Frase** | "café em grãos" | Buscas que **contêm o significado**: “café em grãos para expresso” |
| **Exata** | [café em grãos] | Buscas com **o mesmo significado**: “grãos de café” |

Nem a exata é letra por letra. O Google inclui variações com a mesma intenção.

A **ampla** é o padrão de quem digita sem símbolo nenhum. O Google recomenda usá-la com lances automáticos, porque o sistema avalia cada busca. Sem vendas suficientes para ensinar, ela gasta em curiosidade alheia.

## Palavra-chave × termo de pesquisa

Você comprou `"coador de pano"`. As pessoas digitaram:

| Termo de pesquisa | O que fazer |
| --- | --- |
| comprar coador de pano grande | Ótimo: talvez mereça anúncio próprio |
| coador de pano como lavar | Bloquear “como” e “lavar” |
| coador de pano atacado | Depende: você vende atacado? |
| molde coador de pano para imprimir | Bloquear “molde” e “imprimir” |

Este relatório é a **melhor leitura da semana**. Ele mostra o que as pessoas querem, nas palavras delas.

## Negativas não adivinham

Aqui mora a pegadinha. As positivas entendem significado. As negativas são **literais**: não cobrem plural nem sinônimo, embora cubram erro de digitação e maiúsculas.

Um simulador pequeno mostra os três tipos:

```js negativas.mjs
const palavras = (t) => t.toLowerCase().split(/\s+/)

function bloqueia(negativa, tipo, busca) {
  const n = palavras(negativa), b = palavras(busca)
  if (tipo === 'ampla') return n.every((p) => b.includes(p))
  if (tipo === 'exata') return n.join(' ') === b.join(' ')
  return ` ${b.join(' ')} `.includes(` ${n.join(' ')} `)
}

const buscas = ['curso de barista grátis', 'grátis curso de barista', 'cursos de barista grátis']
for (const [tipo, negativa] of [['ampla', 'curso grátis'], ['frase', 'curso de barista'], ['exata', 'curso de barista grátis']]) {
  console.log(tipo.padEnd(6), buscas.map((b) => (bloqueia(negativa, tipo, b) ? 'bloqueia' : 'passa')).join(' | '))
}
```

```bash
node negativas.mjs
```

```text
ampla  bloqueia | bloqueia | passa
frase  bloqueia | bloqueia | passa
exata  bloqueia | passa | passa
```

A terceira busca, com “cursos” no plural, **passou nas três**. Cadastre as duas formas.

## Uma lista para o primeiro dia

Para quem vende produto, comece bloqueando: `grátis`, `gratuito`, `como fazer`, `pdf`, `vagas`, `emprego`, `salário`, `usado`, `reclame aqui`, `telefone sac`. Depois ajuste ao seu caso: quem vende curso não quer bloquear “curso”.

Guarde as que valem para tudo numa **lista compartilhada** e aplique em todas as campanhas.

## Quando usar cada uma

> [!sim] Exata e frase
>
> Verba pequena, conta nova, mercado caro.

> [!sim] Ampla
>
> Conta com medição certa, muitas vendas e lance automático.

> [!nao] Bloquear por antipatia
>
> “Barato” parece ruim, e às vezes compra muito. Olhe os números antes.

## O erro mais comum

Bloquear uma palavra ampla demais. Quem vende coador e cadastra a negativa `pano` bloqueia **o próprio produto**. Antes de salvar, passe a negativa pela lista de termos que já venderam.

> [!atencao] As buscas ensinam a loja inteira
>
> Se todo mês cem pessoas procuram “coador de pano com cabo de madeira” e você não tem, isso não é negativa. É uma **ideia de produto**, dada de graça.
