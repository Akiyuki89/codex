## Os dois convivem

Usar contexto não aposenta o `useState`. Um componente pode ler o que é **global** e guardar o que é só **dele**.

```tsx
function Comentario() {
  const { usuario } = useSessao();             // global: quem está logado
  const [texto, setTexto] = useState("");      // local: o que está digitando

  return (
    <label>
      Comentar como {usuario.nome}
      <textarea
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
      />
    </label>
  );
}
```

O texto muda a cada tecla. Se ele morasse no contexto, todos que leem a sessão renderizariam a cada tecla também.

## Como decidir

### Fica local

Ninguém mais lê. Pode sumir quando o componente sai da tela. Muda o tempo todo.

### Vai para o contexto

Componentes distantes leem. Precisa sobreviver à troca de tela. Muda pouco.

---

## Rascunho local, valor global

Um caso comum: a pessoa edita, e só ao salvar o global muda.

```tsx
function EditarNome() {
  const { usuario, renomear } = useSessao();
  const [rascunho, setRascunho] = useState(usuario.nome);

  return (
    <>
      <input
        aria-label="Nome"
        value={rascunho}
        onChange={(evento) => setRascunho(evento.target.value)}
      />
      <button onClick={() => renomear(rascunho)}>Salvar</button>
      <button onClick={() => setRascunho(usuario.nome)}>Cancelar</button>
    </>
  );
}
```

> [!atencao] O rascunho começa com o valor global e depois se separa
>
> Se o usuário trocar enquanto a tela está aberta, o rascunho continua com o nome antigo. Para recomeçar, dê uma chave: `<EditarNome key={usuario.id} />`.
