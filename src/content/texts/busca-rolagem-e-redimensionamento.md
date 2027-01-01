> [!definicao]
>
> A pergunta que decide é: **a pessoa precisa ver algo enquanto faz**, ou só depois? Depois, **debounce**. Enquanto, **throttle** ou o ritmo da própria tela.

> [!analogia] Fotografar a corrida
>
> Quer saber **quem ganhou**? Uma foto na chegada: debounce. Quer **acompanhar** a corrida? Uma foto por segundo: throttle. Quer um **filme** suave? A câmera já tem o ritmo dela: `requestAnimationFrame`. Quer só saber quando o corredor **passar pela ponte**? Ponha alguém na ponte: observador.

```animacao
fotografar-a-corrida-js
```

## A árvore

```ramos
O que preciso fazer?
Pedir ao servidor enquanto digita -> debounce, e cancele o pedido anterior
Salvar sozinho -> debounce, com um limite máximo de espera
Mover algo junto com o mouse ou a rolagem -> requestAnimationFrame
Mandar posições pela rede -> throttle
Carregar mais itens no fim da lista -> IntersectionObserver
Reagir ao tamanho de um bloco -> ResizeObserver
Mudar o visual conforme a tela -> só CSS: media e container queries
Impedir clique duplo -> desabilitar o botão
```

## Os três na mesma rolagem

```js comparar.mjs
const debounce = (f, ms) => { let id; return () => { clearTimeout(id); id = setTimeout(f, ms) } }
const throttle = (f, ms) => { let u = -Infinity; return () => { const t = performance.now(); if (t - u >= ms) { u = t; f() } } }

const contar = { cru: 0, throttle: 0, debounce: 0 }
const cru = () => contar.cru++
const t = throttle(() => contar.throttle++, 100)
const d = debounce(() => contar.debounce++, 100)

for (let i = 0; i < 30; i++) {
  cru(); t(); d()
  await new Promise((ok) => setTimeout(ok, 10))
}
await new Promise((ok) => setTimeout(ok, 150))

console.log('cru:', contar.cru)
console.log('throttle, menos de 6?', contar.throttle < 6)
console.log('debounce:', contar.debounce)
```

O resultado:

```text saída
cru: 30
throttle, menos de 6? true
debounce: 1
```

## Juntar os dois

Salvar um texto longo: se a pessoa digita por dez minutos sem parar, o debounce **nunca** roda, e uma queda de luz leva tudo. Combine: salve quando parar **ou** a cada dez segundos. Bibliotecas chamam isso de `maxWait`.

> [!nao] Preciso de uma biblioteca?
>
> As versões pequenas destas páginas servem para quase tudo. `lodash.debounce` e `es-toolkit` trazem as opções extras já testadas. Evite importar o `lodash` inteiro por causa de uma função.

> [!atencao] Esconder em vez de resolver
>
> Se a função demora 300 milésimos, chamá-la menos vezes só troca um travamento constante por um travamento de vez em quando. Meça e deixe a função rápida **primeiro**.
