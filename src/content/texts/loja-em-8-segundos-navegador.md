> [!definicao]
>
> No navegador, quase tudo passa por **uma única linha de trabalho**: montar a página, rodar JavaScript e responder ao toque. Enquanto um cálculo está rodando, o resto espera. Uma tarefa de mais de 50 milésimos já conta como **longa**.

> [!analogia] O mágico e a cortina
>
> O teatro lotou. O mágico resolve ensaiar **todos os truques do repertório** com a cortina fechada, para o caso de alguém pedir. A plateia olha para um pano durante cinco minutos. O mágico experiente abre a cortina na hora, com um truque pronto, e busca o baralho só quando alguém pede cartas.

```animacao
magico-e-a-cortina-loja
```

## Três defeitos em um arquivo pequeno

```js navegador/lento.js
// Prepara o "combina com" de todos os produtos assim que a página abre.
for (const p of window.CATALOGO)
  p.combina = window.CATALOGO.filter((o) => o !== p && o.nome.split(" ")[1] === p.nome.split(" ")[1]).slice(0, 4);

const lista = document.getElementById("lista");
document.getElementById("busca").addEventListener("input", (e) => {
  const texto = e.target.value.toLowerCase();
  lista.innerHTML = "";
  for (const p of window.CATALOGO)
    if (p.nome.toLowerCase().includes(texto))
      lista.innerHTML += `<li><b>${p.nome}</b><br>${window.Tudo.moeda(p.preco)}</li>`;
});
```

**O pedágio na entrada.** A página pede `biblioteca.js` com um `<script>` comum, no topo. O navegador para tudo até baixar e executar 408 kB. A loja usa dela só a função que escreve “R$ 12,90”.

**O trabalho que ninguém pediu.** O “combina com” compara cada produto com todos os outros: 2.000 × 2.000, quatro milhões de comparações. O resultado não aparece em lugar nenhum da página. Alguém preparou para uma ideia que não saiu do papel.

**O `innerHTML +=` dentro do laço.** A cada produto achado, o navegador transforma a lista inteira em texto, acrescenta um item e **monta tudo de novo**. Com dois mil itens, o último refaz os 1.999 anteriores.

## A versão que espera ser chamada

```js navegador/rapido.js
// Nada acontece até alguém clicar na busca. Aí o catálogo vem, uma vez.
const busca = document.getElementById("busca"), lista = document.getElementById("lista");
const moeda = (c) => `R$ ${(c / 100).toFixed(2).replace(".", ",")}`;
const semAcento = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const vitrine = [...lista.children];
let catalogo;
const carregar = () => (catalogo ??= fetch(`/catalogo/${busca.dataset.categoria}`)
  .then((r) => r.json())
  .then((itens) => itens.map(([codigo, nome, preco]) => ({ codigo, nome, preco, chave: semAcento(nome) }))));

busca.addEventListener("focus", carregar, { once: true });
busca.addEventListener("input", async () => {
  const texto = semAcento(busca.value.trim());
  const itens = await carregar();
  if (texto !== semAcento(busca.value.trim())) return; // já digitaram outra coisa
  if (!texto) return lista.replaceChildren(...vitrine);
  const achados = [];
  for (const p of itens) if (p.chave.includes(texto) && achados.push(p) === 48) break; // ninguém lê dois mil resultados
  lista.replaceChildren(...achados.map((p) => {
    const li = document.createElement("li"), nome = document.createElement("b");
    nome.textContent = p.nome;
    li.append(nome, document.createElement("br"), moeda(p.preco));
    return li;
  }));
});
```

- `type="module"` não segura a página: o arquivo roda depois que ela foi montada.
- O catálogo só é buscado quando alguém **toca na busca**, já sem as descrições. São 20 kB comprimidos, uma vez.
- Os itens são criados soltos e colocados de uma vez, com `replaceChildren`. No máximo 48, porque ninguém lê dois mil resultados.
- `textContent` escreve o nome como texto. No antigo, um produto chamado `<b>` viraria código da página.

O melhor conserto do “combina com” foi **apagar**. Existia uma versão mais rápida, agrupando por cor. Mais rápido ainda é não fazer.

| | Antes | Depois |
| --- | --- | --- |
| 1ª pintura | 3,66 s | 0,22 s |
| Travado | 4.912 ms | 0 ms |
| Digitar | 7.408 ms | 16 ms |
| Maior pintura | 8,68 s | 8,00 s |
| Pulo | 0,00 | **0,37** |

A página agora aparece em 0,22 segundo e **pula**: o texto surge, as fotos chegam depois e empurram tudo para baixo. O pulo sempre esteve ali. A tela branca é que o escondia.

## As fotos

A capa tem 2.000 pontos de largura, 316 kB, e é exibida em um celular de 390. Cada produto tem uma foto de 33 kB, e são 48, com só quatro na tela. O conserto está no `html.ts` do artigo anterior:

| Atributo | O que resolve |
| --- | --- |
| `srcset` e `sizes` | O navegador escolhe a capa de 800 pontos, com 12 kB |
| AVIF | A mesma foto em muito menos bytes do que o JPEG |
| `width` e `height` | O lugar da foto fica reservado, e nada pula |
| `fetchpriority="high"` na capa | Ela passa na frente das outras |
| `loading="lazy"` do quinto em diante | A foto só vem quando está perto de aparecer |

| | Antes | Depois |
| --- | --- | --- |
| Maior pintura | 8,00 s | **0,46 s** |
| Pulo | 0,37 | 0,00 |
| Baixado | 1.927 kB | 40 kB |

O palpite do artigo da rede se confirmou: com a capa pequena e sem a disputa das outras fotos, a maior pintura desabou.

> [!nao] `loading="lazy"` em todas as fotos
>
> Colocado também na capa, ele atrasa justamente a imagem que o visitante está esperando: o navegador só decide baixá-la depois de montar a página. O que está na primeira tela vem logo. O resto espera.

> [!atencao] As nossas fotos são desenhos
>
> Elas foram criadas por programa e comprimem melhor do que fotografias de verdade. Espere uma diferença menor na sua loja, porque uma foto de verdade tem mais detalhe e pesa mais. O caminho é o mesmo, e a [trilha de Next.js](/conceitos/next-image) mostra uma ferramenta que faz os cortes sozinha.
