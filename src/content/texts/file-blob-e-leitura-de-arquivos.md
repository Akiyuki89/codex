> [!definicao]
>
> **`Blob`** é um pedaço de dados com um tipo: um texto, uma imagem. **`File`** é um Blob que tem **nome**. A página recebe um `File` quando a pessoa escolhe um arquivo, e pode **fabricar** um Blob para ela baixar.

> [!analogia] O balcão do correio
>
> O atendente não entra na sua casa para pegar cartas. Ele só vê o envelope que **você põe no balcão**. Ali pode pesar, ler o remetente e abrir, se você deixou. E pode também **escrever** uma carta e entregar na sua mão.

```animacao
balcao-do-correio-js
```

## Ler o que foi escolhido

```html ler.html
<input type="file" id="escolha" accept=".csv" multiple>
<script>
  escolha.addEventListener('change', async () => {
    for (const arquivo of escolha.files) {
      console.log(arquivo.name, arquivo.type, arquivo.size, 'bytes')
      const linhas = (await arquivo.text()).trim().split('\n')
      console.log(linhas.map((l) => l.split(';')).map(([s, p]) => `${s} custa ${p}`).join(', '))
    }
  })
</script>
```

```text saída
precos.csv text/csv 13 bytes
uva custa 8, coco custa 9
```

Nada foi enviado a servidor nenhum: a leitura aconteceu na página.

| Método | Devolve |
| --- | --- |
| `arquivo.text()` | O conteúdo como texto |
| `arquivo.arrayBuffer()` | Os bytes |
| `arquivo.stream()` | Aos pedaços, para arquivos enormes |
| `arquivo.slice(0, 100)` | Um pedaço, como outro Blob |

Em exemplos antigos aparece `FileReader`, com eventos. Ele faz o mesmo, com mais linhas.

## Prévia de uma imagem

```js
const url = URL.createObjectURL(arquivo)
imagem.src = url
imagem.onload = () => URL.revokeObjectURL(url)
```

`createObjectURL` cria um endereço temporário, do tipo `blob:…`, que aponta para o arquivo na memória. Enquanto você não o **libera**, a memória fica ocupada.

## Criar um arquivo para baixar

```html baixar.html
<button id="b">Baixar preços</button>
<script>
  b.addEventListener('click', () => {
    const linhas = [['sabor', 'preço'], ['uva', 8]].map((l) => l.join(';')).join('\n')
    const blob = new Blob(['\ufeff', linhas], { type: 'text/csv' })

    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'precos.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  })
</script>
```

```text saída
baixou precos.csv
"sabor;preço\nuva;8"
```

O sinal invisível `\ufeff` no começo avisa o Excel de que há acentos.

> [!atencao] accept não protege nada
>
> `accept=".csv"` só filtra a janela de escolha. A pessoa pode mandar qualquer coisa, e `arquivo.type` é deduzido pela **extensão**. Confira o tamanho e o conteúdo, e confira tudo de novo no servidor.
