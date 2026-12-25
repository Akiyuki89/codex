> [!analogia] O tamanho sob medida
>
> A loja tem P, M e G, e resolve quase tudo. Para aquele caso único, a costureira ajusta. Se **todo mundo** pede o mesmo ajuste, está faltando um tamanho na loja.

```html-vivo tailwind
<div class="grid grid-cols-[5rem_1fr] gap-3" style="--cor: #5b3fa0">
  <div class="bg-(--cor) p-3 text-white">5rem</div>
  <div class="bg-[#e6f4ef] p-3">O que sobrar</div>
</div>
```

## Os formatos

| Escreva | Vira |
| --- | --- |
| `top-[117px]` | `top: 117px` |
| `grid-cols-[1fr_auto]` | `grid-template-columns: 1fr auto` |
| `w-[calc(100%-2rem)]` | `width: calc(100% - 2rem)` |
| `bg-(--cor)` | `background-color: var(--cor)` |
| `[mask-type:luminance]` | Uma propriedade sem classe pronta |
| `[&>p]:mt-4` | Um seletor livre: os `<p>` filhos |

> [!atencao] Sublinhado de verdade
>
> `_` vira espaço. Para manter um, escreva `\_`.

> [!nao] Colchetes em toda parte
>
> `mt-[13px] text-[15px] bg-[#0b7a5c]` é voltar aos valores soltos, com mais trabalho. Se aparecer três vezes, vá para o [tema](/conceitos/tema-no-tailwind).

> [!dominio] Valores que vêm do JavaScript
>
> `w-[${largura}px]` **não funciona**: o Tailwind não roda o seu código. Passe uma variável: `style={{ "--w": largura + "px" }}` e `className="w-(--w)"`. O motivo está em [Detecção de classes](/conceitos/deteccao-de-classes-no-tailwind).
