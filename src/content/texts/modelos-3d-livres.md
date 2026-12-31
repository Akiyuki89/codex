> [!definicao]
>
> Um modelo 3D é obra de alguém. A **licença** é o texto em que essa pessoa diz o que os outros podem fazer com ele. Sem licença escrita, a resposta é **não pode**, mesmo que o botão de baixar esteja ali.

> [!analogia] O livro da biblioteca
>
> Você leva para casa sem pagar. Isso não quer dizer que pode **vender**, arrancar uma página ou dizer que escreveu. Há regras na contracapa. Quem lê a contracapa antes não tem problema depois.

```animacao
livro-da-biblioteca-threejs
```

## Onde procurar

| Site | O que tem | Licença |
| --- | --- | --- |
| Poly Haven | Móveis, plantas e objetos realistas, com textura | CC0 em tudo |
| Quaternius | Personagens e cenários de poucos triângulos, animados | CC0 |
| Kenney | Peças para jogos: carros, casas, comida | CC0 |
| glTF Sample Assets, da Khronos | Modelos de teste | Varia: um arquivo por modelo |
| Sketchfab | Acervo enorme | Varia: olhe em cada um |

Nos três primeiros, o acervo inteiro é CC0. Nos outros, a licença está **na página de cada modelo**.

## Ler a licença

As mais comuns são as Creative Commons. As letras se somam:

| Sigla | Quer dizer |
| --- | --- |
| **CC0** | Domínio público: use, mude, venda, sem crédito |
| **BY** | Dê o crédito |
| **SA** | O que você fizer com ele sai na mesma licença |
| **NC** | Não pode em uso comercial |
| **ND** | Não pode modificar |

```ramos
Posso usar no site da minha loja?
CC0 -> sim
CC BY -> sim, com o crédito
CC BY-SA -> sim, com crédito e a mesma licença no modelo modificado
CC BY-NC -> não
Sem licença escrita -> não
```

"Editorial" quer dizer notícia e ensino, e não produto. "Royalty-free" quer dizer que se paga **uma vez**, e não que é de graça.

## Dar o crédito

Quatro informações: título, autor, onde está e qual licença. Se mudou algo, diga:

```html creditos.html
<footer>
  <p>
    Robô: <a href="https://exemplo.com.br/modelo">"Robô de lata"</a>, de Ana Exemplo,
    <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br">CC BY 4.0</a>.
    Cores alteradas.
  </p>
</footer>
```

Uma página "Créditos", com link no rodapé, serve para o site todo.

## O arquivo pode contar

O glTF tem um campo para isso. Nem sempre está preenchido, e vale olhar:

```js licenca.js
import { readFileSync } from "node:fs";

for (const nome of ["robo.glb", "abacate.glb"]) {
  const arquivo = readFileSync("public/" + nome);
  const { asset } = JSON.parse(arquivo.toString("utf8", 20, 20 + arquivo.readUInt32LE(12)));
  console.log(nome.padEnd(12), "autor:", asset.copyright ?? "não diz", "| feito com:", asset.generator);
}
```

```bash
node licenca.js
```

```text saída
robo.glb     autor: não diz | feito com: FBX2glTF
abacate.glb  autor: não diz | feito com: glTF Tools for Unity
```

Os dois são CC0, e nenhum deles diz isso no arquivo. O campo vazio não proíbe nem libera: o que vale é o que estava na **página**.

## Antes de baixar

- **Triângulos.** Para a web, até uns 50 mil em um objeto de destaque, e bem menos nos outros. Modelos de cinema têm milhões.
- **Texturas.** Dez imagens de 4096 pixels enchem a memória de um celular. Prefira o pacote de 1K ou 2K.
- **Formato.** Escolha GLB ou glTF. Só há `.blend`? Exporte.
- **Animação.** A foto mostra o personagem correndo. Confira se o arquivo traz os clipes.

## Fora da licença

- **Marcas.** Um tênis com o logotipo de uma empresa pode estar em CC0. O modelo é livre, e a **marca** não.
- **Personagens.** O encanador do videogame tem dono, seja quem for que o modelou.
- **Pessoas.** O rosto escaneado de alguém pede autorização dela.
- **Feito por IA.** Leia os termos do serviço. As regras mudam de um para outro, e a lei ainda está se formando.

> [!nao] "Achei no Google, é público"
>
> Estar na internet não é ser de domínio público. O dono pode pedir a retirada, ou uma indenização. Na dúvida, escreva para o autor: muitos dizem sim e ficam contentes.

> [!atencao] Uma planilha de cinco colunas
>
> Arquivo, autor, link, licença e data em que baixou, com uma foto da página. Sites mudam e somem. Daqui a dois anos, é essa linha que responde à pergunta do cliente.
