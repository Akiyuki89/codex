## Redux DevTools

É uma extensão para o navegador que mostra cada action, o estado antes e depois, e o que mudou.

Com o `configureStore`, **não há o que configurar**: instale a extensão no Chrome, no Edge ou no Firefox, abra as ferramentas do desenvolvedor e procure a aba Redux.

### Lista de actions

Tudo que foi despachado, em ordem, com o payload.

### Diferença

A aba Diff mostra só o que aquela action mudou no estado.

### Viagem no tempo

Volte para qualquer ponto e veja a tela como estava.

### Exportar e importar

Salve a sequência de um erro e mande para outra pessoa reproduzir.

---

> [!analogia]
>
> É o replay do futebol. Em vez de discutir o que aconteceu, você volta a jogada.

## Investigando um erro

```fluxo
A action saiu?: se não, o problema é na tela
O payload está certo?: se não, é em quem despacha
O estado mudou?: se não, é no reducer
A tela mudou?: se não, é no selector
```

Esse caminho responde à maior parte dos problemas sem nenhum `console.log`.

## Em produção

```ts
export const store = configureStore({
  reducer,
  devTools: import.meta.env.DEV, // só em desenvolvimento
});
```

> [!atencao] O DevTools fica ligado em produção por padrão
>
> Qualquer pessoa com a extensão veria o estado. Desligar esconde o painel, mas não protege: o que está no navegador é acessível de outras formas. Não guarde segredo no estado.

## As outras ferramentas

- **React DevTools:** mostra a árvore de componentes, as props e quem renderizou.
- **Aba Rede:** confirma o que a API devolveu.
- **Testes:** um reducer se testa com uma linha, sem montar a tela.

```ts
test("soma o valor", () => {
  expect(reducer({ total: 1 }, somouValor(5))).toEqual({ total: 6 });
});
```
