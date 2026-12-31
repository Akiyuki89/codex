> [!definicao]
>
> O **`<model-viewer>`** é uma tag de HTML feita pelo Google para mostrar **um** modelo glTF. Ela é um componente web, então funciona em qualquer site: WordPress, React, ou uma página pura. Por dentro ela usa o Three.js. Por fora, você escreve atributos.

> [!analogia] O porta-retrato digital
>
> Você põe o cartão de memória, liga na tomada, e as fotos passam. Não há menu de programação, nem precisa. Ele faz uma coisa só, e faz bem. No dia em que você quiser editar a foto, ele não serve: aí é o **computador**, que no nosso caso é o Three.js.

```animacao
porta-retrato-digital-threejs
```

## Uma página completa

```html index.html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Robô de brinquedo</title>
  <script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js"></script>
  <style>
    model-viewer { width: 100%; height: 380px; background: #dfe8f3; }
    .ponto { border: 0; border-radius: 99px; padding: 6px 12px; background: #1a1d29; color: white; }
  </style>
</head>
<body>
  <model-viewer
    id="robo"
    src="/robo.glb"
    alt="Robô de brinquedo amarelo, com olhos redondos e braços finos"
    camera-controls
    camera-orbit="25deg 80deg auto"
    shadow-intensity="1"
    animation-name="Wave"
    autoplay
    ar
  >
    <button class="ponto" slot="hotspot-cabeca" data-position="0 4.2 1" data-normal="0 0 1">Cabeça de metal</button>
  </model-viewer>
</body>
</html>
```

O robô aparece enquadrado, com luz e sombra, acena, e gira com o mouse ou com o dedo. Nenhuma linha de JavaScript foi escrita.

## Os atributos que mais importam

| Atributo | O que faz |
| --- | --- |
| `src` | O arquivo `.glb` |
| `alt` | A descrição lida pelo leitor de tela |
| `poster` | Imagem mostrada até o modelo chegar |
| `camera-controls` | Deixa a pessoa girar e aproximar |
| `auto-rotate` | Gira sozinho quando ninguém mexe |
| `camera-orbit` | Ângulo de lado, ângulo de cima e distância |
| `shadow-intensity` | Força da sombra, de 0 a 1 |
| `environment-image` | O HDR que ilumina |
| `exposure` | Mais claro ou mais escuro |
| `loading="lazy"` | Só baixa perto de aparecer na tela |
| `ar` | Mostra o botão de realidade aumentada |

O `alt` não é enfeite. Sem ele, quem não enxerga só ouve "modelo 3D".

## Conversar com ele por JavaScript

A tag tem eventos e propriedades. Dá para trocar a cor de um material, por exemplo:

```html conversa.html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Trocar a cor</title>
  <script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js"></script>
</head>
<body>
  <model-viewer id="robo" src="/robo.glb" alt="Robô de brinquedo" style="width: 100%; height: 340px"></model-viewer>
  <button id="azul">Pintar de azul</button>

  <script type="module">
    const robo = document.querySelector("#robo");

    robo.addEventListener("load", () => {
      console.log("materiais:", robo.model.materials.map((m) => m.name).join(", "));
      console.log("animações:", robo.availableAnimations.length);
    });

    document.querySelector("#azul").addEventListener("click", () => {
      const tinta = robo.model.materials.find((m) => m.name === "Main");
      tinta.pbrMetallicRoughness.setBaseColorFactor("#2f6fd6");
    });
  </script>
</body>
</html>
```

O console mostra o que o arquivo trouxe:

```text console
materiais: Grey, Main, Black
animações: 14
```

O nome do material vem do programa de modelagem. Dê nomes claros no Blender, e este código fica legível.

## Quanto pesa

O arquivo minificado tem perto de 1 MB, e viaja com cerca de 290 kB depois da compressão. O Three.js já está **dentro** dele. Se a página também usa Three.js por conta própria, a pessoa baixa duas vezes.

Use sempre o `loading="lazy"` e um `poster` leve. A página abre com a foto, e o modelo vem quando alguém rola até lá.

## Até onde ele vai

```ramos
model-viewer ou Three.js?
Um produto por vez, para girar -> model-viewer
Ver o objeto na sala, com pouco trabalho -> model-viewer
Trocar cor e peça de um modelo -> model-viewer, com um pouco de JavaScript
Vários objetos que se mexem juntos -> Three.js
Shader próprio, física ou jogo -> Three.js
```

> [!nao] O modelo não aparece quando abro o arquivo com dois cliques
>
> O endereço começa com `file://`, e o navegador não deixa a página ler o `.glb`. Sirva a pasta com um servidor local, como `npx vite`. Se o modelo está em outro domínio, ele precisa permitir o acesso.

> [!atencao] Comece por ele
>
> Numa loja, ponha o `<model-viewer>` primeiro, em poucos produtos, e veja se alguém usa. Se o resultado pedir mais, o investimento em uma cena própria já tem motivo.
