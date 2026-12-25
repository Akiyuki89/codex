## A pergunta certa

> [!definicao]
>
> O efeito serve para sincronizar com algo **de fora do React**. Se não há nada de fora, você provavelmente não precisa dele.

Efeitos a mais deixam o código difícil de seguir e causam renderizações extras: a tela aparece com o valor velho e, logo depois, com o novo.

## Quatro casos comuns

### 1. Calcular um valor

```tsx Com efeito, sem necessidade
const [total, setTotal] = useState(0);

useEffect(() => {
  setTotal(itens.reduce((soma, item) => soma + item.preco, 0));
}, [itens]);
```

```tsx Direto na renderização
const total = itens.reduce((soma, item) => soma + item.preco, 0);
```

Uma linha, sem estado e sem chance de ficar desatualizado. Se a conta for pesada, use `useMemo`.

### 2. Responder a uma ação da pessoa

Se algo acontece **porque alguém clicou**, o lugar é o evento. No efeito, você não sabe mais o motivo.

```tsx Com efeito
useEffect(() => {
  if (enviado) registrarCompra(carrinho);
}, [enviado, carrinho]);
```

```tsx No evento
function aoComprar() {
  setEnviado(true);
  registrarCompra(carrinho);
}
```

A versão com efeito registraria a compra **de novo** se o carrinho mudasse depois.

### 3. Recomeçar quando uma prop muda

```tsx Com efeito
useEffect(() => {
  setComentario("");
}, [usuarioId]);
```

```tsx Com key
<Perfil key={usuarioId} usuarioId={usuarioId} />
```

Com a `key`, todo o estado do componente recomeça, inclusive o dos filhos.

### 4. Avisar o componente pai

```tsx Com efeito
useEffect(() => {
  aoMudar(ligado);
}, [ligado, aoMudar]);
```

```tsx No mesmo evento
function alternar() {
  const novo = !ligado;
  setLigado(novo);
  aoMudar(novo);
}
```

---

## Efeitos em cadeia — o pior caso

Um efeito muda um estado, que dispara outro efeito, que muda outro estado. Cada elo é uma renderização, e ninguém consegue dizer por que a tela ficou daquele jeito.

```fluxo
Muda o cartão
Efeito muda a rodada
Efeito muda o placar
Efeito encerra o jogo
```

Calcule tudo **no evento** que começou a história.

## Resumo para decidir

| Situação | Onde fica |
| --- | --- |
| Dá para calcular com o que já existe | Na renderização |
| Aconteceu porque a pessoa fez algo | No evento |
| O componente está na tela e precisa de uma ligação com fora | No efeito |
