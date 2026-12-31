> [!definicao]
>
> Um **orçamento** de cena é uma lista de limites: tantos triângulos, tantos megabytes, tantos pedidos. Serve para o artista saber quanto pode gastar **antes** de modelar, e para o programador recusar um arquivo sem discussão. Sem ele, cada peça parece razoável, e a soma não cabe.

> [!analogia] Os envelopes do mês
>
> O salário caiu, e a família separa em envelopes: aluguel, comida, luz, passeio. Ninguém proíbe o passeio. Só se sabe **quanto** há para ele. Se a comida estourou, sai de algum lugar, e todos veem de onde. Sem envelope, o dinheiro acaba no dia 20, e ninguém sabe em quê.

```animacao
envelopes-do-mes-threejs
```

## Um ponto de partida

| Limite por cena | Celular comum | Computador comum |
| --- | --- | --- |
| Download, já comprimido | 3 a 5 MB | 10 a 15 MB |
| Triângulos na tela | 100 a 300 mil | 1 a 2 milhões |
| Pedidos de desenho | 100 | 500 |
| Memória de texturas | 100 a 150 MB | 500 MB |
| Luzes com sombra | 1 | 2 ou 3 |

São valores de **experiência**, para começar a conversa, e não uma regra oficial. Ajuste com medição no aparelho do seu público.

## Dividir o dinheiro

A tentação é repartir por igual. Não faça isso. Gaste onde o olho **para**:

```js dividir.js
const total = 200_000; // triângulos, no celular
const cena = [
  ["tênis (o produto)", 1, 0.5],
  ["pedestal", 1, 0.02],
  ["plantas", 6, 0.03],
  ["parede e chão", 1, 0.01],
];
let gasto = 0;
for (const [nome, quantos, parte] of cena) {
  const cada = Math.round(total * parte);
  gasto += cada * quantos;
  console.log(nome.padEnd(18), `${quantos} x ${cada.toLocaleString("pt-BR")}`.padStart(12));
}
console.log("reserva:", (total - gasto).toLocaleString("pt-BR"), "triângulos");
```

```bash
node dividir.js
```

```text saída
tênis (o produto)   1 x 100.000
pedestal              1 x 4.000
plantas               6 x 6.000
parede e chão         1 x 2.000
reserva: 58.000 triângulos
```

O produto leva metade, e sobra uma **reserva** de quase 30%. Sempre aparece alguma coisa no fim do projeto.

## A conta que estoura primeiro

Uma imagem de 2.048 × 2.048 em JPG pesa 800 kB no download. Na placa, ela vira pixels crus:

```js texturas.js
const mapas = ["cor", "normal", "rugosidade e metal", "oclusão"];
for (const lado of [4096, 2048, 1024, 512]) {
  const uma = (lado * lado * 4 * (4 / 3)) / 1024 / 1024; // 4 bytes por pixel, mais os mipmaps
  console.log(`${lado}`.padStart(4), "| uma:", uma.toFixed(1).padStart(5), "MB | os 4 mapas de um material:", (uma * mapas.length).toFixed(0).padStart(3), "MB");
}
```

```bash
node texturas.js
```

```text saída
4096 | uma:  85.3 MB | os 4 mapas de um material: 341 MB
2048 | uma:  21.3 MB | os 4 mapas de um material:  85 MB
1024 | uma:   5.3 MB | os 4 mapas de um material:  21 MB
 512 | uma:   1.3 MB | os 4 mapas de um material:   5 MB
```

Dois materiais com mapas de 4K acabam com o orçamento do celular inteiro. Descer **um** degrau de tamanho divide por quatro. O formato [KTX2](/conceitos/ktx2) fica comprimido também na placa, e divide de novo por quatro ou mais.

## O porteiro

Este programa confere um arquivo e recusa o que passa do combinado. Rode antes de aceitar um modelo no projeto:

```js conferir.js
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { statSync } from "node:fs";

const limite = { "arquivo (kB)": 600, "triângulos": 20_000, "malhas": 10, "maior textura": 1024 };
const arquivo = process.argv[2];
const raiz = (await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(arquivo)).getRoot();
const pecas = raiz.listMeshes().flatMap((malha) => malha.listPrimitives());
const medida = {
  "arquivo (kB)": Math.round(statSync(arquivo).size / 1000),
  "triângulos": pecas.reduce((soma, p) => soma + (p.getIndices() ?? p.getAttribute("POSITION")).getCount() / 3, 0),
  "malhas": pecas.length,
  "maior textura": Math.max(0, ...raiz.listTextures().map((t) => Math.max(...t.getSize()))),
};
let passou = true;
for (const [nome, valor] of Object.entries(medida)) {
  const certo = valor <= limite[nome];
  passou &&= certo;
  console.log(certo ? "ok      " : "ESTOUROU", nome.padEnd(14), valor, "de", limite[nome]);
}
process.exitCode = passou ? 0 : 1;
```

```bash
node conferir.js abacate.glb
```

```text saída
ESTOUROU arquivo (kB)   8110 de 600
ok       triângulos     682 de 20000
ok       malhas         1 de 10
ESTOUROU maior textura  2048 de 1024
```

É um abacate lindo, com poucos triângulos, e com imagens grandes demais para o tamanho dele. O `exitCode` diferente de zero faz o robô de integração **barrar** a entrega.

## Quando estoura

```ramos
O que passou do limite?
Texturas -> diminuir um degrau, juntar em atlas, usar KTX2
Triângulos -> simplificar, trocar relevo por mapa de normais
Pedidos -> juntar malhas, usar instâncias
Download -> Draco ou Meshopt, e carregar o resto depois
Tudo um pouco -> tirar alguma coisa da cena
```

A última opção é a mais esquecida e a que mais funciona.

> [!nao] Cabe no orçamento e mesmo assim está lento
>
> O orçamento olha para os **arquivos**. Efeitos de tela, sombras, transparência e luzes não aparecem nele, e gastam pixels. Faça o [teste da janela](/conceitos/gargalo-de-cpu-ou-gpu).

> [!atencao] Escreva no contrato
>
> Para quem compra modelos ou contrata um artista, uma tabela de cinco linhas evita semanas de vai e volta. Mande também o `conferir.js`: a pessoa testa antes de entregar.
