> [!definicao]
>
> A **Cache API** é um armário de **respostas**: você guarda o resultado de um `fetch` com o endereço como etiqueta e pode entregá-lo depois, sem rede.

> [!analogia] A despensa
>
> Toda vez que precisa de leite, você vai ao mercado. Com uma **despensa**, pega da prateleira. Ela não se enche nem se limpa sozinha: se você não joga fora o velho, um dia **bebe leite vencido**.

```animacao
despensa-da-loja-js
```

## Guardar e servir

```html cache.html
<script type="module">
  const despensa = await caches.open('loja-v1')

  console.log('antes:', await despensa.match('/precos.json'))

  await despensa.add('/precos.json')
  const r = await despensa.match('/precos.json')
  console.log('da despensa:', await r.text())

  console.log((await despensa.keys()).map((p) => new URL(p.url).pathname).join())
</script>
```

```text saída
antes: undefined
da despensa: {"uva":8}

/precos.json
```

`add` busca e guarda em um passo só.

## Três estratégias

| Nome | Como funciona | Boa para |
| --- | --- | --- |
| Despensa primeiro | Tem? Usa. Não tem? Busca | Imagens, fontes, arquivos com código no nome |
| Rede primeiro | Busca; se falhar, usa o guardado | Preços, notícias |
| Guardado agora, atualiza depois | Mostra o velho na hora e busca o novo para a próxima vez | Avatares, listas |

A primeira, escrita:

```html estrategia.html
<script type="module">
  const despensa = await caches.open('loja-v1')

  async function buscar(url) {
    const guardado = await despensa.match(url)
    if (guardado) return ['despensa', guardado]
    const nova = await fetch(url)
    if (nova.ok) await despensa.put(url, nova.clone())
    return ['rede', nova]
  }

  for (let i = 0; i < 2; i++) {
    const [origem, resposta] = await buscar('/precos.json')
    console.log(origem, await resposta.text())
  }
</script>
```

O resultado:

```text saída
rede {"uva":8}

despensa {"uva":8}
```

O `clone()` é necessário porque uma resposta só pode ser **lida uma vez**: uma cópia vai para a despensa, e a outra para você.

## Jogar fora o velho

Ponha a versão no nome e apague as outras:

```js
for (const nome of await caches.keys()) {
  if (nome !== 'loja-v2') await caches.delete(nome)
}
```

> [!nao] Não confunda com o cache do navegador
>
> O navegador já guarda arquivos sozinho, seguindo os cabeçalhos `Cache-Control` do servidor. A Cache API é **outro** armário, e quem manda nele é você.

> [!atencao] Só em endereço seguro
>
> `caches` só existe em `https://` ou em `localhost`. E nunca guarde respostas com dados de uma pessoa sem apagá-las ao sair da conta: a próxima a usar o computador as encontraria.
