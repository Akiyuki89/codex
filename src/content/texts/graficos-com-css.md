## Barras

```css-vivo
.grafico {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  height: 160px;
  padding: 0;
}
.barra   { flex: 1; height: calc(var(--valor) * 1%); background: #0f766e; }
```

```html-vivo
<ul class="grafico">
  <li class="barra" style="--valor: 40">Jan<br>40</li>
  <li class="barra" style="--valor: 65">Fev<br>65</li>
  <li class="barra" style="--valor: 90">Mar<br>90</li>
</ul>
```

```css-oculto
.grafico { list-style: none; margin: 0; border-bottom: 2px solid #475569; } .barra { color: #fff; text-align: center; border-radius: 8px 8px 0 0; padding-top: 6px; box-sizing: border-box; font-weight: 600; }
```

O número fica no HTML, na variável `--valor`. O CSS transforma em altura. É uma lista de verdade, então o leitor de tela lê mês e valor.

## Pizza e anel

```css-vivo
.pizza {
  background: conic-gradient(#0f766e 0 45%, #7c3aed 45% 75%, #f59e0b 75%);
}

.anel {
  --valor: 70;
  background: conic-gradient(#0f766e calc(var(--valor) * 1%), #e2e8f0 0);
  mask: radial-gradient(circle, transparent 55%, black 56%);
}
```

```html-oculto
<style>.f{display:flex;gap:28px;align-items:center;flex-wrap:wrap}.pizza,.anel{width:120px;height:120px;border-radius:50%}.w{position:relative;display:grid;place-items:center}.w b{position:absolute;font-size:22px}.l{margin:0;padding:0;list-style:none}.l li::before{content:"";display:inline-block;width:12px;height:12px;margin-right:8px;background:var(--c)}</style>
<div class="f"><div class="pizza"></div><ul class="l"><li style="--c:#0f766e">Celular: 45%</li><li style="--c:#7c3aed">Computador: 30%</li><li style="--c:#f59e0b">Tablet: 25%</li></ul><div class="w"><div class="anel"></div><b>70%</b></div></div>
```

## Barra de progresso

O HTML já tem o elemento certo:

```css-vivo
progress { accent-color: #7c3aed; width: 100%; height: 16px; }
```

```html-vivo
<label>Envio: 60% <progress value="60" max="100"></progress></label>
```

> [!atencao] Sempre com o número escrito
>
> Quem não distingue as cores, ou usa leitor de tela, precisa do valor em texto. Para dados importantes, ofereça também uma tabela.

> [!sim] Quando partir para outra ferramenta
>
> Linhas, eixos, muitos pontos ou dica ao passar o mouse: use SVG ou uma biblioteca de gráficos.
