## Renderizar não é mexer na tela

> [!definicao]
>
> **Renderizar** é o React executar o seu componente para descobrir como a tela deve ficar. Alterar a página é outra etapa, que vem depois e só acontece se algo mudou.

```animacao
renderizar-nao-e-mudar-a-tela
```

## As três etapas

### 1. Render

O React executa os componentes e recebe a nova descrição da tela. Esta fase precisa ser **pura**: sem requisição, sem gravação e sem mexer no DOM.

### 2. Reconciliação

Ele compara a descrição nova com a anterior e separa o que é diferente. A identidade de cada parte vem do **tipo**, da **posição** e da **key**.

### 3. Commit

As diferenças são aplicadas ao DOM. Em seguida, rodam os efeitos.

---

Depois do commit, ainda falta o trabalho do navegador:

```fluxo
DOM alterado
Cálculo dos estilos
Posição e tamanho (layout)
Pintura
Composição
```

## O que causa uma renderização

- **Primeira vez:** o componente aparece na tela.
- **Mudança de estado:** a função `set` recebeu um valor diferente.
- **Renderização do pai:** por padrão, os filhos renderizam junto, mesmo que as props não tenham mudado.
- **Mudança de contexto:** o valor que ele lê é outro.

> [!atencao] Mudar uma prop não é um gatilho
>
> É comum ouvir que “o componente renderiza quando a prop muda”. O que dispara é o estado do pai. A prop nova é só uma consequência.

## Muitas renderizações são um problema?

Quase nunca. Executar uma função e concluir que nada mudou custa pouco. Já uma única alteração no DOM pode sair cara, se obrigar o navegador a recalcular a posição da página toda.

Por isso, **contar renderizações não mede desempenho**. Meça o que a pessoa sente:

- **React Profiler:** fica nas React DevTools e serve para achar os componentes lentos.
- **Aba Performance:** fica no navegador e serve para achar tarefas longas.
- **INP e LCP:** medem a resposta aos cliques e o carregamento.

## Várias mudanças, uma renderização

```tsx
function aoEnviar() {
  setEnviando(true);
  setErro(null);
  setTentativas((n) => n + 1);
  // O React renderiza uma vez só, no final
}
```

O agrupamento se chama **batching**. Desde o React 18, vale também dentro de `setTimeout` e de Promises.

## Strict Mode — por que tudo roda duas vezes?

Com `<StrictMode>` e **só em desenvolvimento**, o React executa cada componente uma vez a mais. Também liga, desliga e liga de novo cada efeito na montagem.

```text
render → render → liga → desliga → liga
```

É de propósito. Se a repetição quebra algo, o componente não era puro ou o efeito não tinha limpeza. O erro que apareceria de vez em quando em produção aparece logo na sua máquina.

> [!nao] Não resolva removendo o StrictMode
>
> Isso esconde o sintoma. O defeito continua lá.
