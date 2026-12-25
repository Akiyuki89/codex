Sem nenhum estilo, um bloco como `<div>` ocupa **toda a largura** do pai, e a **altura** vem do conteúdo. As propriedades abaixo mudam isso.

- **`width`:** largura.
- **`height`:** altura.
- **`min-*`:** o menor tamanho permitido.
- **`max-*`:** o maior tamanho permitido.

Não existe uma propriedade de profundidade. O eixo Z aparece em [z-index](/conceitos/z-index-e-empilhamento) e nas transformações 3D.

## Limites em vez de medidas fixas

Com `width: 600px`, a caixa vaza em um celular. Com `max-width`, ela encolhe quando precisa. Troque a largura do resultado para ver.

```css-vivo
.fixa   { width: 600px; background: #fecaca; }
.limite { max-width: 600px; background: #bbf7d0; }
```

```html-vivo redimensionar
<p class="fixa">Fixa: 600 px sempre.</p>
<p class="limite">Com limite: até 600 px.</p>
```

> [!atencao] Cuidado com a altura fixa
>
> Se o texto crescer ou a pessoa aumentar a fonte, o conteúdo vaza da caixa. Use `min-height`, que garante o mínimo e deixa crescer.

## Porcentagem — em relação a quê?

Ela é calculada sobre o **contêiner**, mas a medida usada depende da propriedade:

| Propriedade | 50% de quê |
| --- | --- |
| `width` | Da largura do contêiner |
| `height` | Da altura do contêiner, se ela estiver definida |
| `margin` e `padding` | Da **largura** do contêiner, nos quatro lados |
| `font-size` | Do tamanho da fonte do pai |

```css-vivo
.pai   { width: 240px; height: 120px; background: #e2e8f0; }
.filho { width: 50%; height: 50%; background: #0f766e; color: white; }
```

```html-vivo
<div class="pai">
  <div class="filho">120 × 60</div>
</div>
```

## Tamanhos que vêm do conteúdo

```css-vivo
.min { width: min-content; }   /* o menor possível: a maior palavra */
.max { width: max-content; }   /* o texto inteiro em uma linha */
.fit { width: fit-content; }   /* o do texto, sem passar do pai */
```

```html-oculto
<style>p{background:#ede9fe;padding:6px 10px;margin:0 0 8px;border-radius:6px}</style>
<p class="min">Olá, mundo do CSS</p><p class="max">Olá, mundo do CSS</p><p class="fit">Olá, mundo do CSS</p>
```

## Manter a proporção

`aspect-ratio` calcula a altura a partir da largura. É ótimo para vídeos e capas.

```css-vivo
.capa { width: 60%; aspect-ratio: 16 / 9; background: #7c3aed; }
```

```html-oculto
<div class="capa"></div>
```
