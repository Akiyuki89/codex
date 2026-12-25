> [!definicao]
>
> O navegador já traz controles prontos para **sugestões**, **faixas de valores** e **datas**. Eles funcionam no teclado e no celular sem nenhuma biblioteca.

## datalist — sugestões ao digitar

```html-vivo altura=250
<label for="fruta">Fruta preferida</label>
<input id="fruta" name="fruta" list="frutas">
<datalist id="frutas">
  <option value="Maçã">
  <option value="Banana">
  <option value="Laranja">
  <option value="Morango">
</datalist>
```

O `list` do campo aponta para o `id` do `<datalist>`. São **sugestões**: a pessoa pode escrever “Jabuticaba”. Para aceitar só as opções da lista, use `<select>`.

## range — controle deslizante

```html-vivo
<label for="volume">Volume</label>
<input type="range" id="volume" name="volume" min="0" max="100" step="10" value="60">
```

> [!sim] Bom para
>
> Volume, brilho, faixa de preço: valores em que **aproximado** já serve.

> [!nao] Ruim para
>
> Idade ou quantidade. Acertar o 37 arrastando é um sofrimento, e o número nem aparece sozinho.

Para mostrar o valor, use um `<output>` e atualize-o com JavaScript.

## date, time e parecidos

```html-vivo altura=110
<label for="retirada">Dia da retirada</label>
<input type="date" id="retirada" name="retirada" min="2026-12-26" max="2027-01-31">
```

A pessoa vê a data no formato do aparelho dela, mas o valor enviado é **sempre** `ano-mês-dia`. Existem também `time` e `datetime-local`.

> [!atencao] Data de nascimento
>
> Voltar 40 anos em um calendário é cansativo. Para datas que a pessoa sabe de cor, três campos de texto, com dia, mês e ano, costumam ser mais rápidos.

## progress e meter

```html-vivo
<p><label>Enviando <progress max="100" value="70">70%</progress></label></p>
<p><label>Enviando… <progress></progress></label></p>
<p><label>Disco
  <meter min="0" max="100" high="80" optimum="20" value="92">92%</meter>
</label></p>
```

- **`<progress>`:** o **andamento** de uma tarefa. Sem `value`, mostra que está trabalhando, sem dizer quanto falta.
- **`<meter>`:** uma **medida** em uma escala conhecida, como o espaço em disco. A cor muda conforme `low`, `high` e `optimum`.

## Um select com a sua cara

O `<select>` sempre foi difícil de estilizar. Com `appearance: base-select` no CSS, ele aceita cores, ícones e layout próprios.

> [!atencao] Ainda não funciona em todos
>
> No fim de 2026, Chrome, Edge e Safari já têm o recurso, mas o Firefox não. Nele, aparece o `<select>` comum, e o formulário continua funcionando.
