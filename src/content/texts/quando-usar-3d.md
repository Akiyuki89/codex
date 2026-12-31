> [!definicao]
>
> Usar 3D é uma **decisão de projeto**, com custo e benefício. Ele ajuda quando a pessoa precisa **explorar** algo por vários lados. Atrapalha quando só deixa a página mais pesada.

> [!analogia] A maquete na imobiliária
>
> Para vender um apartamento na planta, a **maquete** responde perguntas: "o sol bate aqui?", "a cozinha dá para a sala?". Para vender uma vaga de garagem, ninguém monta maquete. Uma **foto** resolve.

```animacao
maquete-ou-foto-threejs
```

## Quanto pesa

Montei um projeto com um cubo, luz, câmera e controle de mouse, e gerei a versão final com o Vite:

```text vite build
dist/index.html 0.19 kB │ gzip: 0.17 kB
dist/assets/index-SG6uHAfY.js 563.58 kB │ gzip: 138.58 kB
```

Perto de **139 kB** viajam pela rede só para o cubo. É menos do que muita foto de capa. O número não cresce muito quando você usa mais recursos da biblioteca. O que cresce é o resto:

| Item | Tamanho comum |
| --- | --- |
| A biblioteca | Uma vez, perto de 139 kB |
| Um modelo de produto bem cuidado | 1 a 5 MB |
| Um modelo baixado sem tratamento | 20 a 100 MB |
| Uma textura de 4096 por 4096, na placa de vídeo | 64 MB, e 85 MB com as cópias menores |

As faixas dos modelos são uma ordem de grandeza, para você ter uma régua. A da textura é conta: 4096 × 4096 pixels × 4 bytes.

## As perguntas

- [ ] A pessoa vai **girar, aproximar ou montar** alguma coisa?
- [ ] A forma no espaço ajuda a entender?
- [ ] O público tem aparelho e internet para isso?
- [ ] Há alguém para cuidar de modelos, luz e desempenho?
- [ ] Existe uma versão sem 3D para quem precisar?

Três ou mais "não" são um bom sinal para procurar outro caminho.

```ramos
O que resolve?
Girar um produto por todos os lados -> Three.js
Mostrar um produto em um ângulo -> Foto
Uma animação que sempre se repete -> Vídeo curto
Um cartão que vira ao passar o mouse -> CSS com perspective
Um ícone que se mexe -> SVG
Um gráfico de vendas por mês -> Gráfico em 2D: barras em 3D atrapalham a leitura
```

## Os custos que não aparecem no download

- **Bateria e calor**: a placa trabalha enquanto a cena estiver animada.
- **Acessibilidade**: leitor de tela não lê o que há no canvas. A informação precisa existir também em HTML.
- **Enjoo**: movimento de câmera incomoda parte das pessoas. Respeite quem pede menos movimento.
- **Buscadores**: texto desenhado em 3D não conta como texto da página.
- **Manutenção**: a biblioteca lança várias versões por ano.

> [!sim] Carregue o 3D depois
>
> Mostre uma foto de imediato e troque pela cena quando ela estiver pronta. Quem não esperar já viu o produto.

> [!nao] Obrigar a pessoa a passar pela cena
>
> Preço, tamanho e botão de compra ficam em HTML, sempre visíveis. O 3D é um apoio.

> [!atencao] O teste do vídeo
>
> Grave a tela com a sua ideia funcionando e mostre a três pessoas. Se ninguém perguntar "posso mexer?", o vídeo já era o produto. Você acaba de economizar semanas.
