> [!definicao]
>
> **VR**, a realidade virtual, cobre a sua visão inteira: você deixa de ver a sala. **AR**, a realidade aumentada, continua mostrando a sala e coloca objetos nela. A **WebXR** é a parte do navegador que conversa com os óculos e com a câmera do celular para fazer as duas coisas, sem instalar aplicativo.

> [!analogia] A viagem e a lembrança
>
> Na viagem, você sai de casa: outro céu, outra rua, outro chão. Quando volta, traz uma lembrança e põe na **sua** estante. A VR é a viagem. A AR é a lembrança: a casa continua a mesma, com um objeto a mais.

```animacao
viagem-e-lembranca-threejs
```

## Lado a lado

| | VR | AR |
| --- | --- | --- |
| O que você vê | Só a cena | A sala, mais a cena |
| Aparelho comum | Óculos | Celular, e óculos com câmera |
| Fundo da cena | Um céu, uma sala modelada | Transparente |
| Nome da sessão | `immersive-vr` | `immersive-ar` |
| Bom para | Visitar, treinar, jogar | Ver um móvel no lugar, medir, explicar |
| O maior risco | Enjoo | O objeto flutuar fora do chão |

Óculos recentes fazem as duas. Eles têm câmeras na frente, e mostram a sala filmada.

## Onde funciona

Situação em dezembro de 2026, segundo o caniuse e a documentação dos navegadores:

| Onde | VR | AR |
| --- | --- | --- |
| Meta Quest, no navegador dele | Sim | Sim |
| Android com Chrome | Em poucos aparelhos | Sim, em celular compatível |
| Apple Vision Pro, no Safari | Sim, desde o visionOS 2 | Confira a versão instalada |
| iPhone e iPad | Não | Não pela WebXR; há o [Quick Look](/conceitos/quick-look) |
| Computador com óculos ligado no cabo | Chrome e Edge | Não |
| Firefox | Desligado de fábrica | Não |

A linha do iPhone pesa mais que todas. Se o seu público usa iPhone, a AR na web precisa de um **segundo caminho**, que é o arquivo do Quick Look.

## Perguntar antes

O navegador responde se aquele aparelho consegue, sem abrir nada:

```js suporte.js
export async function oQueFunciona() {
  if (!navigator.xr) return { vr: false, ar: false };
  const pode = (modo) => navigator.xr.isSessionSupported(modo).catch(() => false);
  return { vr: await pode("immersive-vr"), ar: await pode("immersive-ar") };
}
```

A página usa a resposta para decidir o que mostrar:

```js cena.js
import { oQueFunciona } from "./suporte.js";

const { vr, ar } = await oQueFunciona();
console.log("VR:", vr, "| AR:", ar);
document.body.textContent = vr || ar ? "Mostrar o botão de entrar" : "Mostrar a cena comum, para girar com o mouse";
```

Em um computador sem óculos nenhum, a resposta é esta:

```text console
VR: false | AR: false
```

O `navigator.xr` pode nem existir. Isso acontece em página sem **https**, ou em navegador sem a API. O `localhost` é a exceção, e conta como seguro.

## Como uma sessão começa

**Do botão até os óculos**

```fluxo
A página pergunta: isSessionSupported
A pessoa aperta o botão
A página pede: requestSession
O navegador pede licença à pessoa
A sessão abre, e o aparelho dita os quadros
```

O toque da pessoa é **obrigatório**. Nenhum site consegue jogar alguém dentro da VR sozinho. É por isso que toda cena imersiva tem um botão.

Dentro da sessão, muda quem manda no tempo. Em vez dos quadros da tela, o Three.js segue os dos óculos, que costumam ser 72, 90 ou 120 por segundo.

## O que muda na sua cena

- **Tamanho de verdade.** Uma unidade é um metro. Uma cadeira de 5 unidades vira uma cadeira de cinco metros.
- **A cabeça é a câmera.** Você não a move: quem move é a pessoa. Sacudir a câmera por conta própria enjoa.
- **HTML não aparece.** Botão, texto e menu precisam existir como objetos 3D. Na AR do celular há uma saída, o `domOverlay`.
- **Tudo é desenhado duas vezes**, uma por olho.

O resto continua igual: malhas, luzes, materiais, modelos glTF.

```ramos
VR, AR ou nenhuma das duas?
A pessoa precisa saber se cabe na sala -> AR
Visitar um lugar que está longe, ou nem existe -> VR
Treinar uma tarefa perigosa -> VR
Só ver o produto de todos os lados -> cena comum na página
Quase ninguém do público tem o aparelho -> cena comum, com o botão como extra
```

> [!nao] O botão diz "WEBXR NEEDS HTTPS"
>
> O endereço começa com `http://`. Ao testar no celular pelo número da rede, como `192.168.0.10`, isso sempre acontece. Use um túnel com https, ou publique em um endereço de teste.

> [!atencao] Privacidade
>
> A posição da cabeça e o desenho da sala dizem muito sobre alguém. Peça só os recursos que usa, explique antes de abrir a sessão, e nunca mande esses dados para o servidor sem necessidade clara.
