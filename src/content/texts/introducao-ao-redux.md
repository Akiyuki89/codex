## O que é o Redux?

> [!definicao]
>
> O **Redux** é uma biblioteca que guarda o estado da aplicação em um único lugar, a **store**, e só permite mudá-lo por mensagens chamadas **actions**.

Ele não é exclusivo do React: funciona com Angular, Vue ou JavaScript puro. Foi inspirado na arquitetura Flux, do Facebook.

> [!analogia]
>
> Pense em um banco. Você não entra no cofre e mexe no dinheiro. Você preenche um pedido (**action**), o caixa aplica as regras (**reducer**), e o saldo é atualizado (**state**). Todo pedido fica registrado.

## O caminho de uma mudança

```fluxo
Tela: a pessoa clica
Action: diz o que aconteceu
Reducer: calcula o estado novo
Store: guarda
Tela: mostra o valor novo
```

O dado anda **sempre nesse sentido**. Por isso é fácil descobrir de onde veio uma mudança.

```animacao
redux-uma-volta-completa
```

## Os três princípios

### Uma única fonte da verdade

O estado global fica em um objeto só, dentro de uma store.

### O estado é somente leitura

Ninguém altera direto. A única forma é despachar uma action.

### Mudanças com funções puras

O reducer recebe o estado e a action e devolve o estado novo, sem efeitos colaterais.

---

## Por que usar

- **Previsível:** a mesma sequência de actions sempre leva ao mesmo estado.
- **Rastreável:** o DevTools mostra cada action e o que ela mudou.
- **Testável:** um reducer é uma função comum. Entra um valor, sai outro.
- **Organizado:** em times grandes, todos seguem o mesmo caminho.

## Quando não usar

> [!nao] Não comece por ele
>
> Se poucas telas dividem poucos dados, `useState` e contexto bastam. E, se quase todo o seu “estado global” é resposta de API, o que você precisa é de um cache de servidor.

## Redux hoje é Redux Toolkit

O Redux clássico exigia muito código repetido. O **Redux Toolkit** (RTK) é a forma **oficial e recomendada** desde então. Ele já traz a store configurada, o DevTools e a escrita simples dos reducers.

> [!atencao] Achou um tutorial com createStore?
>
> Ele mostra a forma antiga. O `createStore` ainda funciona, mas está marcado como obsoleto. Os conceitos são os mesmos. O código, não.
