> [!definicao]
>
> Nem todo achado vira conserto. Há duas saídas honestas. **Falso positivo** (*false positive*) quer dizer que a ferramenta se enganou. **Aceito** (*accepted*) quer dizer que ela está certa, e o time decidiu não mexer agora.

> [!analogia] O detector de metal
>
> O detector apita. Era o **parafuso do joelho** da pessoa: alarme falso, pode seguir. Em outra, era mesmo um canivete, e o chefe da segurança **autorizou** por escrito. As duas passam. Mas quem anota "alarme falso" para o canivete está mentindo no livro.

```animacao
detector-de-metal-sonar
```

## As duas marcas

| | Falso positivo | Aceito |
| --- | --- | --- |
| O problema existe? | Não | Sim |
| Conta como dívida do projeto? | Não | Fica registrado à parte |
| Sai do quality gate? | Sim | Sim |
| Volta na próxima análise? | Não | Não |
| Serve para | Regra que entendeu errado | Risco pequeno, com prazo ou motivo |

Marcar exige a permissão **Administer Issues** no projeto. Nem todo mundo precisa tê-la.

## Fazendo pela API

```js src/brindes.js
export function sortearBrinde(lista) {
  const token = Math.floor(Math.random() * lista.length)
  return lista[token]
}

export function igual(a) {
  return a.peso === a.peso
}
```

```text o que foi encontrado
src/brindes.js:2  javascript:S2245  SECURITY MEDIUM
    Make sure that using this pseudorandom number generator is safe here.
src/brindes.js:7  javascript:S6679  RELIABILITY MEDIUM
    Use 'Number.isNaN()' to check for 'NaN' value
src/brindes.js:7  javascript:S1764  RELIABILITY MEDIUM
    Correct one of the identical sub-expressions on both sides of operator "==="
```

O primeiro desconfiou da palavra `token`. Aqui ela é só a posição do brinde na lista: **falso positivo**. Na tela é um botão. Por comando, a marca e o motivo:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/issues/do_transition" \
  -d issue=CHAVE -d transition=falsepositive
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/issues/add_comment" \
  -d issue=CHAVE --data-urlencode "text=Aqui token é a posição do brinde na lista, e não uma senha."
```

```text antes, depois, e depois de outra análise
antes, abertos: 3
depois, abertos: 2
nova análise, abertos: 2
javascript:S2245: FALSE_POSITIVE
  Aqui token é a posição do brinde na lista, e não uma senha.
```

Para **aceitar**, a transição se chama `accept`. O segundo achado não merece nenhuma das duas marcas: é defeito, e se conserta.

## E o NOSONAR?

Um comentário `// NOSONAR` na linha faz o scanner ignorá-la:

```js trecho
const token = Math.floor(Math.random() * lista.length) // NOSONAR: posição do brinde
```

| | Marca na ficha | `// NOSONAR` |
| --- | --- | --- |
| Alcança | Um achado | **Todas** as regras daquela linha |
| Fica onde | No servidor | No código, e vai para o Git |
| Quem aprova | Quem tem a permissão | Quem revisa o pull request |
| Achado novo na linha | Aparece | Não aparece |

O último item é o perigo. Daqui a um ano, alguém muda aquela linha, cria uma falha de verdade, e ninguém é avisado.

## Um bom motivo

```ramos
O texto diz alguma coisa?
"Não se aplica" -> Não diz. Por que não?
"Sonar está errado" -> Não diz. Onde ele errou?
"O valor vem de uma lista fixa, linha 12" -> Ótimo: dá para conferir
"Sai em março, junto com a tela antiga" -> Ótimo: tem prazo
```

```ramos
Apareceu muito falso positivo da mesma regra?
Em todo projeto -> Desligue a regra no perfil
Só em um tipo de arquivo -> Exclua a regra naqueles arquivos
Só aqui -> Marque, um por um
```

> [!sim] Segurança pede outra pessoa
>
> Em falha de segurança, quem escreveu o código não deveria ser quem marca. Peça a alguém do time para olhar junto.

> [!atencao] Não minta no livro
>
> Parafuso no joelho é falso positivo. Canivete autorizado é aceito. Os dois com o motivo escrito.
