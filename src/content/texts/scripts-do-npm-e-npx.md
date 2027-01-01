> [!definicao]
>
> **Scripts** são apelidos para comandos, guardados no `package.json`. Em vez de decorar uma linha comprida, a equipe digita `npm run dev`. O **`npx`** roda uma ferramenta de terminal sem você precisar instalá-la no computador.

> [!analogia] Os botões da máquina
>
> Para ligar a máquina de sorvete, são cinco passos na ordem certa. A Bia colou **botões** nela: "ligar", "limpar", "testar". Quem chega hoje aperta o botão e não precisa conhecer os passos. Se um passo mudar, ela troca **atrás do botão**, e ninguém reaprende.

```animacao
botoes-da-maquina-js
```

## Criar e usar

```json package.json
{
  "name": "loja",
  "type": "module",
  "scripts": {
    "start": "node app.js",
    "pretest": "echo conferindo antes",
    "test": "node --test --test-reporter=dot",
    "saudar": "node saudar.js"
  }
}
```

```js app.js
console.log('loja aberta')
```

```js saudar.js
console.log('argumentos:', process.argv.slice(2))
```

```js soma.test.js
import test from 'node:test'
import assert from 'node:assert/strict'

test('soma', () => assert.equal(8 + 9, 17))
```

```bash
npm start --silent
npm test --silent
npm run saudar --silent -- Léo --alto
```

```text saída
loja aberta
conferindo antes
.
argumentos: [ 'Léo', '--alto' ]
```

Três coisas para notar:

1. `start` e `test` são tão comuns que **dispensam o `run`**.
2. O `pretest` rodou sozinho, antes do `test`. Vale para qualquer nome: `predev`, `postbuild`.
3. Os **dois traços** dizem "o que vem agora é para o meu programa, e não para o npm".

O ponto na saída é o teste que passou, no formato curto.

## Ver quais existem

```bash
npm run
```

```text saída
Lifecycle scripts included in loja:
  start
    node app.js
  pretest
    echo conferindo antes
  test
    node --test --test-reporter=dot
available via `npm run`:
  saudar
    node saudar.js
```

É o primeiro comando a dar em um projeto desconhecido.

## Nomes que todos esperam

| Nome | Costuma fazer |
| --- | --- |
| `dev` | Abre o projeto enquanto você programa |
| `build` | Gera os arquivos finais |
| `start` ou `preview` | Roda o resultado |
| `test` | Roda os testes |
| `lint` | Procura erros de escrita |
| `format` | Arruma a aparência do código |

## Por que o comando é encontrado

Digitar `eslint` no terminal costuma dar "comando não encontrado". Dentro de um script, funciona. O npm acrescenta a pasta `node_modules/.bin` à procura, e é lá que as ferramentas do projeto deixam os seus atalhos.

O **`npx`** faz o mesmo fora dos scripts:

```bash
npx eslint .                  # usa a versão do projeto
npm create vite@latest        # baixa um criador de projetos e roda
```

Se a ferramenta não está no projeto, o `npx` a **baixa**, pergunta antes e roda. Ele não a instala no projeto.

> [!nao] Um caminho mais curto
>
> As versões atuais do Node.js têm `node --run saudar`. Começa mais rápido, porque não passa pelo npm, mas **não** roda os `pre` e `post`.

> [!atencao] Você está executando código de outra pessoa
>
> `npx nome-qualquer` baixa e **roda** na sua máquina. Errar uma letra pode trazer um pacote malicioso. Copie o nome da documentação oficial. E lembre que comandos de Linux, como `rm`, não funcionam igual no Windows.
