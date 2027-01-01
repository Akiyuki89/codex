> [!definicao]
>
> Cada propriedade guarda, além do valor, uma pequena **ficha** com permissões: pode ser **alterada**? Aparece quando alguém **percorre** o objeto? Pode ter a ficha **mudada** depois? Essa ficha é o **descritor**.

> [!analogia] A etiqueta do arquivo
>
> Um documento tem conteúdo e tem **permissões**: somente leitura, oculto, protegido. Você usa documentos anos a fio sem abrir essa janela. Mas é ela que explica por que, às vezes, o programa diz "não é possível salvar".

```animacao
permissoes-do-documento-js
```

## Ver a ficha

```js ver.js
const pote = { sabor: 'uva' }
console.log(Object.getOwnPropertyDescriptor(pote, 'sabor'))
```

O resultado:

```text saída
{ value: 'uva', writable: true, enumerable: true, configurable: true }
```

| Chave | Ligada, permite |
| --- | --- |
| `writable` | Mudar o valor |
| `enumerable` | Aparecer em `Object.keys`, `for...in`, JSON e nos três pontos |
| `configurable` | Apagar a propriedade e mudar a ficha |

## Mudar a ficha

```js definir.mjs
const pote = { sabor: 'uva' }

Object.defineProperty(pote, 'codigo', { value: 482 })

console.log(pote.codigo)
console.log(Object.keys(pote), JSON.stringify(pote))

try {
  pote.codigo = 1
} catch (erro) {
  console.log(erro.message)
}
try {
  delete pote.codigo
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
482
[ 'sabor' ] {"sabor":"uva"}
Cannot assign to read only property 'codigo' of object '#<Object>'
Cannot delete property 'codigo' of #<Object>
```

Com `defineProperty`, o que você não disser nasce **desligado**. O código existe, pode ser lido e não aparece em lista nenhuma.

## Por que você já dependeu disso

```js metodos.js
class Pote {
  servir() {}
}

const lista = ['uva']
console.log(Object.keys(lista), Object.getOwnPropertyDescriptor(lista, 'length').enumerable)
console.log(Object.getOwnPropertyDescriptor(Pote.prototype, 'servir').enumerable)
```

O resultado:

```text saída
[ '0' ] false
false
```

`length` existe em toda lista e não aparece ao percorrê-la. E os métodos de classe também ficam escondidos das listas. Sem isso, todo `for...in` viria cheio de sujeira.

## Quando usar

Quase nunca em código de aplicação. Para "só leitura", um `get` sem `set`, um campo `#privado` ou `Object.freeze` são mais claros. Você vai encontrar `defineProperty` em bibliotecas que precisam acrescentar algo a um objeto **sem que ele apareça**.

> [!atencao] Em silêncio fora do modo estrito
>
> Escrever em uma propriedade travada só dá erro em modo estrito, que é o padrão em módulos e classes. Em um `<script>` comum, a linha roda, nada muda e nenhum aviso aparece.
