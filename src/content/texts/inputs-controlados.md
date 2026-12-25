## O que são?

> [!definicao]
>
> Em um **input controlado**, o valor mora no estado do React. O campo só mostra o que o estado manda.

```fluxo
Tecla: a pessoa digita
onChange: avisa o React
setNome: guarda o valor
Renderização: o campo recebe o value
```

```tsx Controlado
<input value={nome} onChange={(evento) => setNome(evento.target.value)} />
```

```tsx Não controlado
<input name="nome" defaultValue="Ana" />
```

No **não controlado**, quem guarda o valor é o próprio navegador. O React só define o valor inicial.

## Qual usar?

### Controlado

Quando a tela reage a cada tecla: contar caracteres, filtrar uma lista, aplicar máscara, liberar um botão.

### Não controlado

Quando você só precisa dos valores no envio. Menos código e nenhuma renderização por tecla.

---

## Vários campos em um estado

```tsx
const inicial = { nome: "", email: "", mensagem: "" };

function Contato() {
  const [dados, setDados] = useState(inicial);

  function aoMudar(
    evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = evento.target;
    setDados((atuais) => ({ ...atuais, [name]: value }));
  }

  return (
    <form>
      <input
        name="nome"
        aria-label="Nome"
        value={dados.nome}
        onChange={aoMudar}
      />
      <input
        name="email"
        aria-label="E-mail"
        value={dados.email}
        onChange={aoMudar}
      />
      <textarea
        name="mensagem"
        aria-label="Mensagem"
        value={dados.mensagem}
        onChange={aoMudar}
      />
    </form>
  );
}
```

O `[name]` usa o nome do campo como chave. Por isso, o `name` precisa ser **igual** à propriedade do objeto.

## Sem estado nenhum

```tsx
function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(evento.currentTarget));
  enviarContato(dados); // { nome: "Ana", email: "ana@exemplo.com" }
}
```

Os valores do `FormData` são texto ou arquivo. Números e datas você converte.

## Erros comuns

> [!nao] value sem onChange
>
> O campo fica travado: a pessoa digita, e nada aparece. Se for só leitura, use `readOnly`. Se for valor inicial, `defaultValue`.

> [!nao] Começar com undefined
>
> `useState()` deixa o campo não controlado. Na primeira tecla, ele vira controlado, e o React avisa no console. Comece com `""`.

> [!atencao] Números
>
> O `value` é sempre texto, até em `type="number"`. Guarde o texto e converta ao enviar. Converter a cada tecla atrapalha quem apaga o campo para digitar de novo.
