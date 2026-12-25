## Textarea

No HTML, o texto fica **entre** as tags. No React, ele vai na prop `value`, igual ao `input`.

```tsx
function Mensagem() {
  const [mensagem, setMensagem] = useState("");

  return (
    <label>
      Mensagem ({mensagem.length}/200)
      <textarea
        maxLength={200}
        rows={4}
        value={mensagem}
        onChange={(evento) => setMensagem(evento.target.value)}
      />
    </label>
  );
}
```

> [!nao] Texto como filho
>
> `<textarea>Olá</textarea>` funciona no HTML. No React, use `defaultValue="Olá"`.

## Select

No HTML, você marca a `<option>` com `selected`. No React, o **`<select>`** recebe o `value`:

```tsx
function Entrega() {
  const [forma, setForma] = useState("");

  return (
    <label>
      Entrega
      <select value={forma} onChange={(evento) => setForma(evento.target.value)}>
        <option value="" disabled>Selecione</option>
        <option value="retirada">Retirar na loja</option>
        <option value="correio">Correio</option>
        <option value="expressa">Entrega expressa</option>
      </select>
    </label>
  );
}
```

O `value` de cada `<option>` é o que vai para o estado. O texto é só o que a pessoa vê.

Com opções vindas de uma lista:

```tsx
{formas.map((forma) => (
  <option key={forma.id} value={forma.id}>{forma.nome}</option>
))}
```

## Vários valores

```tsx
<select
  multiple
  value={escolhidos}
  onChange={(evento) =>
    setEscolhidos(Array.from(evento.target.selectedOptions, (o) => o.value))
  }
>
```

É uma interface ruim no computador: exige segurar Ctrl. Uma lista de checkboxes costuma ser melhor.

## Checkbox e radio

```tsx Checkbox
<label>
  <input
    type="checkbox"
    checked={aceito}
    onChange={(evento) => setAceito(evento.target.checked)}
  />
  Li e aceito os termos
</label>
```

```tsx Radio
<fieldset>
  <legend>Tamanho</legend>
  {["P", "M", "G"].map((opcao) => (
    <label key={opcao}>
      <input
        type="radio"
        name="tamanho"
        value={opcao}
        checked={tamanho === opcao}
        onChange={(evento) => setTamanho(evento.target.value)}
      />
      {opcao}
    </label>
  ))}
</fieldset>
```

Aqui o estado vai em **`checked`**, e não em `value`.

## Arquivo

Um `<input type="file">` é sempre **não controlado**: por segurança, a página não pode escolher um arquivo pela pessoa. Leia em `evento.target.files` ou pelo `FormData`.
