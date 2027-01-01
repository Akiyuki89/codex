> [!definicao]
>
> Uma **fila de tarefas** guarda trabalhos para serem feitos **depois**, na ordem, por alguém que não é quem pediu. Ela aparece na impressora do escritório, no envio de e-mails e no processamento de fotos.

> [!analogia] A impressora do escritório
>
> Cinco pessoas mandam imprimir ao mesmo tempo. A impressora só faz **uma folha por vez**. Ninguém precisa esperar de pé ao lado dela: cada documento entra na fila, e você volta ao trabalho. Se o papel **enrosca**, ela tenta de novo. Se enrosca três vezes, aquele documento é **posto de lado**, com um aviso, e os seguintes não ficam presos por causa dele.

```animacao
impressora-do-escritorio-js
```

## Uma fila com novas tentativas

```js fila.js
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

export class FilaDeTarefas {
  #pendentes = []
  #rodando = false
  falhas = []

  constructor({ tentativas = 3, pausa = 5 } = {}) {
    this.tentativas = tentativas
    this.pausa = pausa
  }

  por(nome, tarefa) {
    this.#pendentes.push({ nome, tarefa, vezes: 0 })
    this.#trabalhar()
  }

  async #trabalhar() {
    if (this.#rodando) return
    this.#rodando = true
    while (this.#pendentes.length) {
      const t = this.#pendentes.shift()
      t.vezes++
      try {
        await t.tarefa()
        console.log(`${t.nome}: pronto`)
      } catch (erro) {
        console.log(`${t.nome}: falhou (${t.vezes}ª vez) - ${erro.message}`)
        if (t.vezes < this.tentativas) this.#pendentes.push(t)
        else this.falhas.push(t.nome)
        await esperar(this.pausa)
      }
    }
    this.#rodando = false
    this.aoTerminar?.()
  }
}
```

```js impressora.js
import { FilaDeTarefas } from './fila.js'

const fila = new FilaDeTarefas()
let papelEnroscado = true

fila.por('cardápio', async () => {})
fila.por('cartaz', async () => {
  if (papelEnroscado) {
    papelEnroscado = false
    throw new Error('papel enroscado')
  }
})
fila.por('arquivo corrompido', async () => {
  throw new Error('não consigo ler')
})
fila.por('nota fiscal', async () => {})

console.log('todos na fila, e eu já estou livre')
fila.aoTerminar = () => console.log('postos de lado:', fila.falhas)
```

O resultado:

```text saída
todos na fila, e eu já estou livre
cardápio: pronto
cartaz: falhou (1ª vez) - papel enroscado
arquivo corrompido: falhou (1ª vez) - não consigo ler
nota fiscal: pronto
cartaz: pronto
arquivo corrompido: falhou (2ª vez) - não consigo ler
arquivo corrompido: falhou (3ª vez) - não consigo ler
postos de lado: [ 'arquivo corrompido' ]
```

O que observar:

- A nota fiscal **não ficou presa** atrás do arquivo corrompido: quem falha volta para o **fim**.
- O cartaz falhou uma vez e saiu na segunda. Falhas passageiras se resolvem assim.
- O arquivo ruim parou em três tentativas. Sem limite, ele giraria para sempre.

## Onde ela aparece

| Situação | Quem pede | Quem faz |
| --- | --- | --- |
| Confirmar o cadastro | O site, na hora | Um programa que envia e-mails |
| Foto no perfil | O envio do arquivo | Quem gera os tamanhos menores |
| Relatório do mês | O clique | Um processo à parte, com aviso no fim |

O padrão é o mesmo: responder **já** com "recebido", e fazer o trabalho demorado depois.

## Quando sair da memória

A fila acima vive dentro do programa. Se ele reiniciar, **tudo o que esperava se perde**. Para trabalho que não pode sumir, a fila mora fora, em um serviço próprio, como o Redis, o RabbitMQ ou os oferecidos pelas nuvens.

```ramos
Onde guardar a fila?
Perder a tarefa não faz diferença -> na memória
A tarefa envolve dinheiro, pedido ou e-mail -> em um serviço de filas
Vários servidores dividem o trabalho -> em um serviço de filas
```

> [!atencao] A mesma tarefa pode rodar duas vezes
>
> Se a falha vem **depois** de o e-mail sair, a nova tentativa envia outro. Escreva tarefas que possam se repetir sem estrago: antes de cobrar, confira se aquele pedido já foi cobrado.
