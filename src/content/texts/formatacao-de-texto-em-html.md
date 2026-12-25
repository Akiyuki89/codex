> [!definicao]
>
> `<strong>` marca algo **importante**, e `<em>` marca **ênfase**, como quando você muda o tom de voz. `<b>`, `<i>` e `<u>` só diferenciam o texto, sem dar importância a ele.

```html-vivo
<p><strong>Atenção:</strong> o forno está quente.</p>
<p>Eu <em>não</em> disse isso.</p>
<p>O <b>bolo de fubá</b> vai bem com um <i>espresso</i>.</p>
<p>Ela escreveu <u>concerteza</u> na prova.</p>
```

Na tela, `strong` e `b` são iguais. A diferença está no **significado**, que buscadores e leitores de tela podem usar.

## Qual usar

| Elemento | Aparência padrão | Use para |
| --- | --- | --- |
| `<strong>` | negrito | Avisos e informações importantes |
| `<em>` | itálico | Ênfase que muda o sentido da frase |
| `<b>` | negrito | Palavras-chave, nomes de produtos |
| `<i>` | itálico | Termos estrangeiros, nomes técnicos, pensamentos |
| `<u>` | sublinhado | Marcar um erro de escrita, por exemplo |

O lugar do `<em>` muda a frase. Leia em voz alta: “**Eu** não disse isso” e “Eu não disse **isso**” respondem a perguntas diferentes.

> [!nao] Sublinhar para destacar
>
> Na web, texto sublinhado parece link. A pessoa clica e nada acontece.

> [!atencao] Só quer mudar o visual?
>
> Então não é trabalho do HTML. Use CSS, com `font-weight` e `font-style`. Veja [O que é do HTML e o que é do CSS](/conceitos/aparencia-do-texto).
