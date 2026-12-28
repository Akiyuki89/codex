> [!definicao]
>
> Testar uma simulação é difícil porque ninguém sabe a resposta certa de antemão. A saída é testar o que **precisa ser verdade em qualquer dia**: ninguém some, a lotação é respeitada, a mesma semente se repete.

> [!analogia] O ônibus que enguiçou
>
> O ônibus para na estrada. Os passageiros descem, **guardam a passagem** e sobem no próximo. Quem estava mais adiante, esperando aquele ônibus, também precisa ser avisado. É dessa segunda turma que quase todo mundo esquece.

```animacao
onibus-enguicado-elevador
```

## As peças, contra a versão óbvia

Para cada estrutura rápida existe uma irmã feita com vetor, lenta e fácil de conferir a olho. O teste faz as mesmas mil operações nas duas e exige respostas iguais:

```ts testes/estruturas.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ingenuas } from '../medir/ingenuas.ts'
import { sorteio } from '../src/dominio/dia.ts'
import { estruturas } from '../src/montar.ts'

// Mil operações ao acaso, com semente. A peça rápida e a de vetor precisam responder igual.
test('a fila de prioridade tira na ordem do vetor, inclusive nos empates', () => {
  const [rapida, vetor, sorte] = [estruturas.agenda<number>(), ingenuas.agenda<number>(), sorteio(1)]
  for (let i = 0; i < 1000; i++) {
    if (sorte() < 0.6) {
      const quando = Math.floor(sorte() * 20) // poucas horas diferentes: empate toda hora
      rapida.marcar(quando, i)
      vetor.marcar(quando, i)
    } else assert.equal(rapida.tirar()?.valor, vetor.tirar()?.valor)
  }
})

test('a lista ligada deixa qualquer um sair sem bagunçar a ordem', () => {
  const [ligada, vetor, sorte] = [estruturas.fila<number>(), ingenuas.fila<number>(), sorteio(2)]
  const saidas: (() => void)[][] = []
  for (let i = 0; i < 1000; i++) {
    if (sorte() < 0.6 || saidas.length === 0) saidas.push([ligada.entrar(i), vetor.entrar(i)])
    else for (const sair of saidas.splice(Math.floor(sorte() * saidas.length), 1)[0]!) sair()
    assert.deepEqual([...ligada], [...vetor])
  }
})

test('a árvore acha o vizinho de cima e o de baixo', () => {
  const [arvore, vetor, sorte] = [estruturas.paradas(), ingenuas.paradas(), sorteio(3)]
  for (let i = 0; i < 1000; i++) {
    const andar = Math.floor(sorte() * 40)
    if (sorte() < 0.5) (arvore.por(andar), vetor.por(andar))
    else (arvore.tirar(andar), vetor.tirar(andar))
    const daqui = Math.floor(sorte() * 40)
    assert.equal(arvore.tem(daqui), vetor.tem(daqui))
    assert.equal(arvore.acima(daqui), vetor.acima(daqui))
    assert.equal(arvore.abaixo(daqui), vetor.abaixo(daqui))
  }
})
```

Repare nos **vinte horários possíveis** do primeiro teste. São poucos de propósito: com mil itens, há empate o tempo todo, e é no empate que o monte erra.

## O dia inteiro

```ts testes/simulacao.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ingenuas } from '../medir/ingenuas.ts'
import { criarPessoa, HORA, sortearDia } from '../src/dominio/dia.ts'
import { type Estrategia, estrategias, maisPerto, porDestino, varredura } from '../src/dominio/estrategias.ts'
import { rodar } from '../src/dominio/resultado.ts'
import { type Quebra, Simulacao } from '../src/dominio/simulacao.ts'
import { estruturas, predio } from '../src/montar.ts'

const quebras: Quebra[] = [
  { cabine: 0, quando: 0.3 * HORA, volta: 0.8 * HORA },
  { cabine: 1, quando: 0.5 * HORA, volta: 0.7 * HORA },
  { cabine: 2, quando: 4.2 * HORA, volta: 5 * HORA },
]

function simular(semente: number, estrategia = varredura, comQuebras = false, pecas = estruturas) {
  const pessoas = sortearDia(semente, predio, 1500)
  const simulacao = new Simulacao(predio, estrategia, pecas, pessoas, comQuebras ? quebras : [])
  return { pessoas, resultado: rodar(simulacao, pessoas), simulacao }
}

test('a mesma semente repete o dia inteiro, e outra semente dá outro dia', () => {
  assert.equal(simular(7).resultado.digital, simular(7).resultado.digital)
  assert.notEqual(simular(7).resultado.digital, simular(8).resultado.digital)
})

test('trocar as estruturas não muda nenhum acontecimento', () => {
  for (const estrategia of estrategias)
    assert.deepEqual(simular(3, estrategia, true).resultado, simular(3, estrategia, true, ingenuas).resultado)
})

test('ninguém some: todos chegam ou desistem, com ou sem cabine quebrada', () => {
  for (const estrategia of estrategias)
    for (let semente = 1; semente <= 10; semente++) {
      const { pessoas, simulacao } = simular(semente, estrategia, semente % 2 === 0)
      assert.deepEqual(pessoas.filter((p) => p.situacao !== 'chegou' && p.situacao !== 'desistiu'), [])
      assert.ok(simulacao.cabines.every((c) => c.dentro === 0 && c.reservas === 0 && c.estado === 'parada'))
      assert.ok(simulacao.filas.every((f) => f.tamanho === 0))
    }
})

test('a cabine quebra com gente dentro: descem no andar seguinte e outra vem buscar', () => {
  // Duas pessoas sobem para o 10. A cabine 0 quebra no caminho e só volta em uma hora.
  const pessoas = [criarPessoa(0, 0, 10, 0), criarPessoa(1, 0, 10, 0), criarPessoa(2, 12, 0, 1000)]
  const simulacao = new Simulacao({ andares: 20, cabines: 2, capacidade: 10 }, varredura, estruturas, pessoas, [
    { cabine: 0, quando: 12_000, volta: HORA },
  ])
  rodar(simulacao, pessoas)
  assert.ok(pessoas.every((p) => p.situacao === 'chegou'))
  assert.ok(pessoas.every((p) => p.desembarque < 2 * 60_000), 'ninguém esperou o conserto')
})

test('todas quebradas: quem espera é atendido depois do conserto', () => {
  const pessoas = [criarPessoa(0, 0, 5, 2000)]
  const simulacao = new Simulacao({ andares: 10, cabines: 1, capacidade: 8 }, porDestino, estruturas, pessoas, [
    { cabine: 0, quando: 1000, volta: 60_000 },
  ])
  rodar(simulacao, pessoas)
  assert.equal(pessoas[0]!.embarque, 60_000)
})

// Um grupo que circula sem parar entre os andares 1 e 4, e uma pessoa sozinha no 19.
function andarLonge(estrategia: Estrategia, intervalo: number) {
  const grupo = Array.from({ length: 400 }, (_, i) => criarPessoa(i + 1, 1 + (i % 4), 1 + ((i + 1) % 4), i * intervalo))
  const pessoas = [criarPessoa(0, 19, 0, 30_000), ...grupo]
  rodar(new Simulacao({ andares: 20, cabines: 1, capacidade: 10 }, estrategia, estruturas, pessoas), pessoas)
  return (pessoas[0]!.embarque - 30_000) / 60_000
}

test('mais perto esquece quem está longe; varredura não', () => {
  assert.ok(andarLonge(maisPerto, 8000) > 50, 'mais de 50 minutos')
  assert.ok(andarLonge(varredura, 8000) < 1, 'menos de um minuto')
})

test('com a cabine lotada, mais perto anda para sempre sem entregar ninguém', () => {
  assert.throws(() => andarLonge(maisPerto, 6000), /não sai do lugar/)
  assert.ok(andarLonge(varredura, 6000) < 1)
})
```

## A quebra com gente dentro

Quando a cabine quebra, há dois grupos em apuros:

1. **Quem está dentro.** `#esvaziar` devolve todos à fila do andar em que ela parou. A hora de chegada não muda, então a espera deles aparece inteira no placar.
2. **Quem contava com ela.** Estão em outros andares, com uma reserva que não vale mais. `#quebrar` chama outra cabine para cada um.

O segundo grupo é o esquecido. Apagamos a linha que cuida dele, e o teste da quebra falhou: a pessoa do andar 12 ficou lá, com a reserva numa cabine fora de serviço.

Se todas quebrarem, a reserva fica vazia e o conserto chama de novo quem sobrou. O teste confere até o instante do embarque.

## O elevador que andava para sempre

O teste do andar esquecido, na primeira versão, **não terminou**. Dois minutos depois, o computador ainda trabalhava.

Paramos e olhamos o estado da cabine. Ela estava cheia, com dez pessoas, todas indo para o andar 1. E ficava entre andares vizinhos, para lá e para cá:

**A cabine presa em "mais perto"**

```fluxo
Cabine cheia no andar 3 | todos dentro vão para o 1
Gente de fora chama no 4 | é a parada mais próxima
Sobe ao 4 | ninguém cabe
Quem ficou no 3 chamou de novo | o 3 volta a ser o mais próximo
Desce ao 3 | ninguém cabe, e tudo recomeça
```

Isso se chama **livelock**: há movimento e não há avanço. É pior de achar do que um programa parado, porque tudo parece funcionar.

Não consertamos a regra "mais perto", porque o defeito é dela, e serve de lição. O que fizemos foi pôr um **limite de acontecimentos** em `rodar`. Um dia normal gasta uns 12 por pessoa. Passando de mil, o programa para e avisa.

Na versão mais calma do teste, com menos movimento, a pessoa do andar 19 esperou **53,9 minutos** com "mais perto" e **29 segundos** com a varredura.

## Rodar

```bash
npm test
```

```text
✔ a fila de prioridade tira na ordem do vetor, inclusive nos empates
✔ a lista ligada deixa qualquer um sair sem bagunçar a ordem
✔ a árvore acha o vizinho de cima e o de baixo
✔ a mesma semente repete o dia inteiro, e outra semente dá outro dia
✔ trocar as estruturas não muda nenhum acontecimento
✔ ninguém some: todos chegam ou desistem, com ou sem cabine quebrada
✔ a cabine quebra com gente dentro: descem no andar seguinte e outra vem buscar
✔ todas quebradas: quem espera é atendido depois do conserto
✔ mais perto esquece quem está longe; varredura não
✔ com a cabine lotada, mais perto anda para sempre sem entregar ninguém
```

## Os testes prestam atenção?

Teste que nunca falha não prova nada. Estragamos cinco linhas, uma de cada vez:

| O que apagamos | Testes que falharam |
| --- | --- |
| O desempate da agenda | 2 |
| O aviso a quem contava com a cabine quebrada | 1 |
| A pergunta "ela ainda está esperando?" | 3 |
| O novo chamado de quem ficou de fora | 1 |
| O acerto do último da fila | 5 |

> [!nao] Confiar só no "ninguém some"
>
> Os dez dias sorteados não pegaram a reserva esquecida, porque ali todo mundo tem paciência limitada: a pessoa abandonada desistia, e a conta fechava. Foi o teste pequeno, com paciência infinita, que mostrou o erro.

> [!atencao] Impressão igual não quer dizer certo
>
> O teste das estruturas garante que as duas versões concordam. Se a **regra** estiver errada, as duas erram juntas. Ele protege trocas de peça, e só.
