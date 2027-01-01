> [!definicao]
>
> **Dividir o código** é separar o programa em arquivos que só são baixados **quando necessários**. O ponto de corte é o **`import()`** dinâmico: uma chamada que devolve uma Promise com o módulo.

> [!analogia] A mala de viagem
>
> Para um fim de semana na praia, você não leva a casa inteira. Leva o que vai usar, e sabe que, se esfriar, **compra um casaco lá**. Abrir um site não devia exigir carregar a tela de administração.

```animacao
mala-de-viagem-js
```

## O corte

```js src/app.js
console.log('página no ar')

export async function aoClicarEmExportar() {
  const { exportar } = await import('./planilha.js')
  return exportar(['uva', 'coco'])
}

console.log(await aoClicarEmExportar())
```

```js src/planilha.js
// imagine aqui uma biblioteca enorme
console.log('  (a parte pesada chegou)')
export const exportar = (linhas) => `planilha com ${linhas.length} linhas`
```

```text arquivos gerados, e a execução
app.js
parte-planilha.js

página no ar
  (a parte pesada chegou)
planilha com 2 linhas
```

Dois arquivos. O segundo só viaja na primeira vez que alguém exporta; depois, fica guardado.

## Onde cortar

| Bom corte | Exemplo |
| --- | --- |
| Por tela (rota) | A administração, que um por cento usa |
| No clique | Editor de texto, exportar PDF, mapa |
| Ao aparecer | O gráfico lá embaixo |
| Por idioma | Só o dicionário da pessoa |

Frameworks como Next.js, Nuxt e SvelteKit já dividem **por página** sozinhos. Em React, `lazy()` faz o corte por componente.

## Sem espera no clique

Comece a baixar quando a intenção aparece, e não no clique:

```js
botao.addEventListener('pointerenter', () => import('./planilha.js'), { once: true })
```

Entre encostar e clicar passam uns 200 milésimos. O segundo `import()` usa o que já chegou.

## Quando falha

Você publica uma versão nova, e quem estava com a página aberta pede um arquivo **que não existe mais**:

```js
async function carregar(importar) {
  try {
    return await importar()
  } catch {
    location.reload()   // pega a versão nova; cuide para não repetir sem fim
  }
}
```

Melhor ainda: mantenha no servidor os arquivos das versões anteriores por alguns dias.

> [!atencao] Picotar demais
>
> Cinquenta pedaços de 2 KB geram cinquenta pedidos, e a compressão piora. Corte o que é **grande** e **pouco usado**. Um pedaço de menos de 20 KB raramente compensa.
