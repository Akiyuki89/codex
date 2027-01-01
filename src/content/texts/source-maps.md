> [!definicao]
>
> Um **source map** é um arquivo `.map` que liga cada pedaço do código **gerado** (compactado, traduzido) à linha do código **original**. Com ele, o erro aponta para o **seu** arquivo.

> [!analogia] A legenda do mapa do tesouro
>
> O mapa foi dobrado até virar um quadradinho ilegível. A **legenda** diz: "este ponto é a árvore grande, no quintal". Sem ela, você sabe que há um tesouro em "coluna 48213".

```animacao
legenda-do-mapa-js
```

## Com e sem

```js src/loja.js
function precoDe(item) {
  return item.sabor.preco
}

export function fecharConta(pedido) {
  return pedido.itens.map(precoDe)
}

fecharConta({ itens: [{}] })
```

```bash
npx esbuild src/loja.js --bundle --minify --sourcemap --format=esm --outfile=dist/app.js
```

```text saída
— sem o mapa:
    at n (app.js:1:30)
— com o mapa:
    at n (loja.js:2:21)
```

De uma linha 1 ilegível para o arquivo e a linha que **você** conhece: lá está o `.sabor.preco`. O nome da função de cima continua curto; o arquivo, a linha e a coluna já bastam para achar o lugar. No navegador, o DevTools faz isso sozinho quando acha o mapa.

## Como eles se acham

A última linha do arquivo gerado aponta para o mapa:

```js
//# sourceMappingURL=app.js.map
```

| Opção do esbuild e do Vite | Efeito |
| --- | --- |
| `sourcemap` ligado | Arquivo `.map` separado, com a linha acima |
| `inline` | O mapa vai dentro do próprio arquivo: só em desenvolvimento |
| `external` ou `hidden` | Cria o mapa, sem apontar para ele |

## Em produção

O `.map` costuma conter o seu **código-fonte inteiro**. Três caminhos:

| Escolha | Consequência |
| --- | --- |
| Publicar | Qualquer um lê o código original, com comentários |
| `hidden`, e enviar só ao serviço de erros | Você vê os erros traduzidos; o público, não |
| Não gerar | Erros ilegíveis |

O do meio é o mais comum. O mapa só é baixado quando o DevTools está aberto: publicá-lo **não deixa** o site mais lento.

> [!atencao] Compactar não é esconder
>
> Mesmo sem o mapa, todo JavaScript que vai ao navegador pode ser lido. Uma senha no código do front já é pública. E guarde o mapa **de cada versão**: o da versão 12 não serve para ler um erro da 11.
