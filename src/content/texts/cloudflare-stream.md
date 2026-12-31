> [!definicao]
>
> O **Cloudflare Stream** é um serviço que **recebe o seu vídeo, prepara e entrega**. Você manda um arquivo; ele cria versões em várias qualidades, corta em pedaços curtos e serve cada pedaço de perto do visitante. Vem com um player pronto para colar na página.

> [!analogia] Os fascículos da banca
>
> Ninguém leva a enciclopédia inteira num dia. A banca entrega **um fascículo por vez**. Sobrou dinheiro? Vem a edição colorida. Apertou? Vem a edição em preto e branco. A coleção não para. O vídeo chega assim: um pedaço de cada vez, mais caprichado ou mais leve conforme a sua internet.

```animacao
fasciculos-da-banca-cloudflare
```

## Por que não pôr o arquivo na página

Um `video.mp4` solto no site funciona, até aparecer gente:

- quem tem internet lenta recebe o mesmo arquivo pesado e trava;
- se o formato for estranho para o aparelho, nem abre;
- todo mundo baixa a mesma qualidade, até no celular.

O Stream resolve com o **HLS**: uma lista em texto diz quais qualidades existem e onde está cada pedaço. O player lê a lista e decide.

## Como o player escolhe

Este é um **modelo** da decisão, com números inventados. A cada pedaço, o player mede a internet e pega a melhor qualidade que cabe com folga:

```js player.mjs
const qualidades = [
  { nome: "1080p", precisa: 5.0 },
  { nome: "720p", precisa: 2.8 },
  { nome: "480p", precisa: 1.4 },
  { nome: "360p", precisa: 0.8 },
];
const internet = [6.5, 6.2, 2.0, 1.1, 3.9, 7.0]; // megabits por segundo

internet.forEach((mbps, i) => {
  const cabe = qualidades.find((q) => q.precisa <= mbps * 0.8);
  const { nome } = cabe ?? qualidades.at(-1);
  const inicio = String(i * 4).padStart(2, "0");
  console.log(`${inicio}s  internet ${mbps.toFixed(1)}  ->  ${nome}`);
});
```

```text a qualidade muda no meio do vídeo
00s  internet 6.5  ->  1080p
04s  internet 6.2  ->  720p
08s  internet 2.0  ->  480p
12s  internet 1.1  ->  360p
16s  internet 3.9  ->  720p
20s  internet 7.0  ->  1080p
```

A imagem piora por alguns segundos, mas **não para**. É o que você vê quando um filme fica borrado e logo volta.

## Do arquivo ao player

**O caminho do vídeo**

```fluxo
Você envia o arquivo
O Stream converte em várias qualidades
O vídeo ganha um código (UID)
O player na página pede os pedaços
A borda entrega de perto
```

No painel, a tela **Stream** tem o botão de envio. O código para a página é um quadro:

```html trecho da página
<iframe
  src="https://customer-CODIGO.cloudflarestream.com/UID_DO_VIDEO/iframe"
  style="border: none" width="1280" height="720"
  allow="autoplay; encrypted-media; picture-in-picture"
  allowfullscreen></iframe>
```

O site não precisa estar na Cloudflare para mostrar o vídeo.

## Quando quem envia é o usuário

Não passe o vídeo pelo seu servidor. Peça ao Stream um **endereço de envio único** e entregue ao navegador. Segundo a documentação:

```ramos
Que tipo de envio?
Até 200 MB e internet boa -> um POST comum
Acima de 200 MB -> protocolo tus, obrigatório
Internet que cai -> protocolo tus, que continua de onde parou
```

Você precisa dizer a **duração máxima**. Ela fica reservada no seu espaço até o envio terminar ou o link vencer. Pôr "10 horas" em todo link enche a sua cota sem um vídeo sequer.

## Quanto custa

Preços da página oficial em dezembro de 2026: **US$ 5 por mil minutos guardados** no mês, pagos antes, e **US$ 1 por mil minutos assistidos**. Enviar e converter não custam. O tamanho do arquivo não importa, só a duração.

```js conta.mjs
const aulas = 40, minutosPorAula = 12, alunos = 300, assistem = 0.7;

const guardados = aulas * minutosPorAula;
const assistidos = guardados * alunos * assistem;

const espaco = Math.ceil(guardados / 1000) * 5;
const entrega = (assistidos / 1000) * 1;

console.log("guardados :", guardados, "min -> US$", espaco.toFixed(2));
console.log("assistidos:", assistidos, "min -> US$", entrega.toFixed(2));
console.log("no mês    : US$", (espaco + entrega).toFixed(2));
```

```text um curso pequeno, no mês
guardados : 480 min -> US$ 5.00
assistidos: 100800 min -> US$ 100.80
no mês    : US$ 105.80
```

> [!nao] O carregamento antecipado conta
>
> O que o player baixa **antes** de você assistir entra na conta como minuto entregue. Vídeo que começa sozinho no topo da página inicial cobra por todo visitante, até por quem nem olhou.

## Stream ou R2?

Um clipe curto, de fundo, sem controle de acesso, vive bem como arquivo no [R2](/conceitos/r2-da-cloudflare). Aula, curso, vídeo longo ou enviado por usuário pede o Stream: as qualidades, o player e o vídeo privado já vêm prontos.

> [!atencao] Pedaço por pedaço
>
> Vídeo bom na internet é vídeo em pedaços, com várias qualidades. O Stream faz isso por você e cobra por minuto.
