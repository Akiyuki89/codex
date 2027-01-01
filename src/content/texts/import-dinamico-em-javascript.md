> [!definicao]
>
> O `import` do topo carrega tudo **antes** de o programa começar. **`import()`**, com parênteses, carrega **na hora em que a linha é executada** e devolve uma Promise com o conteúdo do arquivo.

> [!analogia] O depósito dos fundos
>
> No balcão ficam os sabores de todo dia. A máquina de fazer bolo de sorvete é enorme, e só serve em aniversário. Ela fica no **depósito**: quando alguém encomenda um bolo, o ajudante vai buscar. Demora um pouco nessa hora, mas o balcão abre rápido todos os dias.

```animacao
deposito-dos-fundos-js
```

## Ver a diferença

```js bolo.js
console.log('(a máquina de bolo foi ligada)')

export const fazerBolo = (nome) => `Bolo para ${nome}`
```

```js balcao.js
console.log('loja aberta')

async function encomendar(nome) {
  const { fazerBolo } = await import('./bolo.js')
  return fazerBolo(nome)
}

console.log('ninguém pediu bolo ainda')
console.log(await encomendar('Léo'))
console.log(await encomendar('Ana'))
```

```text saída
loja aberta
ninguém pediu bolo ainda
(a máquina de bolo foi ligada)
Bolo para Léo
Bolo para Ana
```

A máquina só foi ligada no primeiro pedido, e **uma vez só**: no segundo, o arquivo já estava carregado.

## Na página: carregar no clique

```js
botao.addEventListener('click', async () => {
  const { abrirGrafico } = await import('./grafico.js')
  abrirGrafico()
})
```

Quem nunca clicar nunca baixa o gráfico. Os bundlers reconhecem essa escrita e separam o arquivo em um pedaço próprio, o que se chama **code splitting**.

## Escolher o arquivo na hora

```js pt.js
export const oi = 'Olá'
```

```js en.js
export const oi = 'Hello'
```

```js idioma.js
const textos = { pt: () => import('./pt.js'), en: () => import('./en.js') }

const idioma = 'en'
const { oi } = await textos[idioma]()
console.log(oi)
```

O resultado:

```text saída
Hello
```

A tabela com os caminhos escritos é mais segura do que montar o texto com uma variável: o bundler sabe quais arquivos existem, e ninguém pede um que não devia.

## A exportação padrão vem com o nome default

```js mensagem.js
export default 'sou o padrão'
```

```js padrao.js
const modulo = await import('./mensagem.js')
console.log(modulo.default)
```

O resultado:

```text saída
sou o padrão
```

| | `import x from` | `import()` |
| --- | --- | --- |
| Quando carrega | Antes de tudo | Quando a linha roda |
| Onde pode ficar | Só no topo | Em qualquer lugar |
| Devolve | Os nomes, direto | Uma Promise |
| Pode ser condicional | Não | Sim |

> [!atencao] A rede pode falhar
>
> No navegador, `import()` é um download, e downloads falham. Ponha `try/catch` e mostre um aviso. E não adie o que aparece logo na abertura da página: o usuário só veria uma espera a mais.
