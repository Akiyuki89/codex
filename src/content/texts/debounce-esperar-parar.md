> [!definicao]
>
> **Debounce** adia uma função até que os eventos **parem** por um tempo. A cada novo evento, a contagem **recomeça**.

> [!analogia] A porta do elevador
>
> A porta vai fechar. Entra alguém: o tempo **recomeça**. Entra mais um: recomeça de novo. Só quando ninguém entra por alguns segundos ela fecha e o elevador sobe. Uma viagem, com todo mundo.

```animacao
porta-do-elevador-js
```

## Escrever

```js debounce.js
function debounce(f, ms) {
  let id
  const adiada = (...args) => {
    clearTimeout(id)
    id = setTimeout(() => f(...args), ms)
  }
  adiada.cancelar = () => clearTimeout(id)
  return adiada
}

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const buscar = debounce((texto) => console.log('buscou:', texto), 40)

for (const texto of ['s', 'so', 'sor', 'sorv']) {
  buscar(texto)
  await esperar(10)      // digitando rápido
}
await esperar(60)        // parou
buscar('sorvete')
await esperar(60)
```

```text saída
buscou: sorv
buscou: sorvete
```

Cinco chamadas, **duas** buscas.

## Na página

```js
const campo = document.querySelector('#busca')
campo.addEventListener('input', debounce((e) => procurar(e.target.value), 300))
```

| Uso | Tempo de partida |
| --- | --- |
| Buscar enquanto digita | 250 a 400 ms |
| Salvar rascunho | 1 a 2 s |
| Validar um campo | 500 ms |
| Recalcular depois de redimensionar | 150 ms |

Abaixo de 200 milésimos, quem digita devagar dispara a cada letra. Acima de 500, a tela parece parada.

## Agir no começo

Às vezes o certo é rodar **já** e ignorar as repetições, como em um botão tocado duas vezes:

```js
function noInicio(f, ms) {
  let id
  return (...args) => {
    if (!id) f(...args)
    clearTimeout(id)
    id = setTimeout(() => { id = undefined }, ms)
  }
}
```

> [!atencao] Criar um novo a cada vez
>
> `campo.oninput = (e) => debounce(buscar, 300)(e.target.value)` **não funciona**: cada letra cria uma contagem nova, e nenhuma cancela a outra. O mesmo acontece em componentes React que recriam a função a cada desenho. Crie **uma vez** e guarde.
