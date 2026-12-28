> [!definicao]
>
> O **Meta Ads** vende anúncios no **Facebook, Instagram, Messenger, Threads e em aplicativos parceiros**, todos pelo mesmo Gerenciador de Anúncios.

> [!analogia] O cão farejador
>
> Você não ensina ao cão o mapa da cidade. Dá a ele **uma meia da pessoa certa** para cheirar, e ele procura. Se a meia for de outro, ele acha **outro**, com enorme competência. E se a cada dez minutos você trocar a meia, ele só anda em círculos.

```animacao
cao-farejador-trafego
```

## As três camadas

| Camada | Decide |
| --- | --- |
| **Campanha** | O objetivo e, se quiser, a verba total |
| **Conjunto de anúncios** | Conversão desejada, público, lugares, período |
| **Anúncio** | Vídeo ou imagem, texto, botão, página |

## Os objetivos

| Objetivo | Peça quando quiser |
| --- | --- |
| Reconhecimento | Ser lembrado por muita gente |
| Tráfego | Cliques |
| Engajamento | Mensagens, reações, visualizações |
| Cadastros | Contatos |
| Promoção do app | Instalações |
| **Vendas** | Compras |

O sistema leva a sério. Peça **Tráfego**, e ele acha quem clica em tudo e não compra nada. Uma loja quase sempre quer **Vendas**, com o evento de compra.

## A fase de aprendizado

Quando um conjunto começa, o sistema testa pessoas e lugares, e o custo **balança**. A orientação conhecida da Meta é buscar cerca de **50 resultados por semana em cada conjunto** para ele se firmar. A conta que sai daí é útil:

> Verba semanal por conjunto ≈ 50 × custo por resultado

```js conjuntos.mjs
const cpa = 40
const verbaSemanal = 3_000

for (const conjuntos of [1, 2, 6]) {
  const resultados = verbaSemanal / conjuntos / cpa
  const situacao = resultados >= 50 ? 'aprende' : 'fica no aprendizado'
  console.log(`${conjuntos} conjunto(s): ${resultados.toFixed(1)} por semana, ${situacao}`)
}
```

```bash
node conjuntos.mjs
```

```text
1 conjunto(s): 75.0 por semana, aprende
2 conjunto(s): 37.5 por semana, fica no aprendizado
6 conjunto(s): 12.5 por semana, fica no aprendizado
```

Com R$ 3.000 por semana, **um** conjunto aprende, e seis passam fome. É por isso que contas simples costumam ganhar das cheias de divisões. Trate os 50 como referência, e não como lei: a Meta já anunciou exceções.

## Público: menos botões

A automação da Meta se chama **Advantage+**. Ela pode cuidar do público, dos lugares e da verba. Você dá sugestões, e o sistema vai além delas se achar gente melhor.

Com isso, quem seleciona o público é cada vez mais o **criativo**. Um vídeo que começa com “você que mói café em casa” acha quem mói café em casa. As listas próprias continuam valiosas, e estão em [públicos personalizados](/conceitos/publicos-personalizados-e-semelhantes).

## Uma primeira montagem

- [ ] Pixel e [Conversions API](/conceitos/conversions-api-da-meta) com o mesmo código de evento.
- [ ] Uma campanha de Vendas, com o evento de compra.
- [ ] Um conjunto, público amplo, na sua região de entrega.
- [ ] De três a seis anúncios com **ideias** diferentes.
- [ ] Sete dias sem mexer, salvo defeito.

## Quando usar

> [!sim] Produto visual, compra por impulso ou descoberta
>
> E lojas que podem mostrar o uso.

> [!nao] Produto que quase ninguém pode ter
>
> Um equipamento de R$ 400.000 para hospitais se perde num público de milhões.

## O erro mais comum

Impulsionar uma publicação pelo botão azul e achar que isso é a plataforma inteira. O botão serve para dar alcance a um texto. Para vender, use o Gerenciador, com objetivo de vendas e medição.

> [!atencao] Leia os comentários
>
> Eles são pesquisa grátis: “entrega no Norte?”, “serve em cafeteira italiana?”. Três pessoas com a mesma dúvida indicam o próximo anúncio e a frase que falta na página.
