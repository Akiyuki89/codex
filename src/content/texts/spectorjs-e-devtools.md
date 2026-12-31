> [!definicao]
>
> O **Spector.js** é uma extensão que grava **um quadro** do WebGL e mostra todos os pedidos, na ordem, com a imagem depois de cada um. A aba **Performance** do navegador grava alguns segundos do **JavaScript** e mostra que função gastou o tempo. Uma olha a placa, e a outra, o processador.

> [!analogia] A nota do supermercado
>
> Você gastou mais do que devia, e o total não explica. Então abre a **nota** e lê item por item. Lá está: o mesmo queijo passou três vezes no caixa. O erro é banal, e só aparece para quem lê a lista. Spector.js é essa nota, com fotos.

```animacao
nota-do-supermercado-threejs
```

## Ler um quadro no Spector.js

**Do clique à resposta**

```fluxo
Instalar -> extensão Spector.js, no Chrome ou no Firefox
Abrir a sua página -> o ícone fica vermelho quando há canvas
Gravar -> o botão vermelho captura um quadro
Commands -> a lista de pedidos, em ordem
Clicar em um pedido -> imagem, shader, uniforms e texturas
```

O que procurar, e o que costuma ser:

| Na lista | Suspeita |
| --- | --- |
| Centenas de `drawElements` com a mesma geometria | Falta `InstancedMesh` |
| `drawElements` que não muda nada na imagem | Objeto atrás de outro, ou transparente demais |
| `texImage2D` em todo quadro | Textura com `needsUpdate = true` no laço |
| `compileShader` no meio do uso | Material novo criado durante o jogo |
| A cena inteira duas vezes | Sombra, reflexo, ou efeito esquecido |

Para achar os seus objetos na lista, dê `name` aos materiais: o nome aparece no shader.

## A mesma ideia, em dez linhas

A extensão funciona porque **escuta** as chamadas ao WebGL. Dá para fazer uma versão pequena, e ela explica muita coisa:

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const forma = new THREE.BoxGeometry(0.4, 0.4, 0.4);
for (let i = 0; i < 30; i++) {
  const cubo = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "teal" })); // um material por cubo
  cubo.position.set((i % 6) * 0.6 - 1.5, Math.floor(i / 6) * 0.6 - 1.2, 0);
  cena.add(cubo);
}
renderer.render(cena, camera); // aquece: compila os shaders

const gl = renderer.getContext(), contagem = {};
for (const nome in gl) {
  if (typeof gl[nome] !== "function") continue;
  const original = gl[nome];
  gl[nome] = (...entrada) => { contagem[nome] = (contagem[nome] ?? 0) + 1; return original.apply(gl, entrada); };
}
renderer.render(cena, camera);
Object.entries(contagem).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([nome, vezes]) => console.log(String(vezes).padStart(4), nome));
```

O console lista as ordens que mais se repetem em **um** quadro:

```text console
  30 uniformMatrix4fv
  30 drawElements
   1 clear
```

Para cada cubo, duas ordens: mandar o **lugar** dele e mandar desenhar. O Three.js já evita repetir o que não mudou. O que sobra é a conversa que se poupa ao [juntar pedidos](/conceitos/draw-calls).

## A aba Performance

Aperte F12, abra **Performance**, clique em gravar, use a cena por três segundos e pare. As barras são as suas funções: quanto mais **larga**, mais tempo. Procure:

- **Barras largas suas:** física, buscas na cena, contas em laço.
- **`Major GC`:** a faxina da memória. Sinal de objetos criados em todo quadro, como `new THREE.Vector3()` dentro do laço.
- **Buracos vazios:** o JavaScript terminou e está esperando. O problema é a placa.

Dê nome aos seus trechos, para achar rápido:

```js trecho
aCadaQuadro(() => {
  performance.mark("ia");
  // decidir o que cada inimigo faz
  performance.measure("inteligência dos inimigos", "ia");
});
```

Na gravação, aparece uma faixa **Timings** com esse nome. Em `performance.getEntriesByType("measure")`, os mesmos números saem no código.

## No celular

O navegador do computador enxerga o do celular pelo cabo USB: `chrome://inspect` para Android, e o menu **Desenvolvedor** do Safari para iPhone. Tudo o que está aqui funciona lá, com os tempos do **aparelho de verdade**.

## Qual abrir primeiro

```ramos
O que eu quero saber?
Por que a placa recebeu tantos pedidos -> Spector.js
Que função minha é lenta -> aba Performance
Por que a memória cresce -> aba Memory, e renderer.info
Que etapa custa na placa, em WebGPU -> Inspector do Three.js
Como está a árvore da cena -> extensão Three.js DevTools
```

O simulador de celular do F12 muda o **tamanho** da tela. A aba Performance tem um freio de processador ("4x slowdown"), que ajuda a achar trancos. Nenhum dos dois imita a placa fraca do celular.

> [!nao] Medi com o F12 aberto e tudo ficou lento
>
> Ferramenta aberta pesa, e Spector.js gravando pesa muito mais. Use para **achar** o problema. O número final se mede com tudo fechado.

> [!atencao] Um quadro por vez
>
> Abra a captura, vá ao primeiro pedido e avance devagar, vendo a cena se formar. Em cinco minutos aparece alguma coisa que você jurava que não estava ali.
