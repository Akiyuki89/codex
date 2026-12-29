> [!definicao]
>
> **Observabilidade** é a capacidade de entender o que acontece **dentro** de um sistema olhando apenas os dados que ele mostra **por fora**. Esses dados se chamam **telemetria**: números, registros de texto e o caminho que cada pedido percorreu.

> [!analogia] O forno com janelinha
>
> Num forno sem vidro, você só descobre que a pizza queimou quando abre a porta. Com **janelinha, luz e termômetro**, você sabe a qualquer momento como ela está, e não precisa abrir nada. Observabilidade é instalar a janelinha no seu programa.

```animacao
forno-com-janelinha
```

## O problema

Você escreveu um programa. No seu computador, se algo dá errado, você olha a tela, coloca um `print`, roda de novo.

Agora ele está em um **servidor**, um computador ligado o tempo todo, atendendo centenas de pessoas. Ninguém fica olhando para a tela dele. Você não pode parar tudo para investigar. E a falha acontece às vezes, só com alguns clientes.

O que sobra é o que o programa **contou** enquanto funcionava. Se ele não contou nada, resta adivinhar.

## A pizzaria da Nina

Esta trilha inteira acompanha a mesma história. **Nina** é dona de uma pizzaria que vende pela internet. **Beto** escreveu a **API**, o programa que recebe os pedidos do site e do aplicativo. **Sol** fica de **plantão**: quando algo quebra, o telefone que toca é o dela.

A API atende três endereços, que chamamos de **rotas**:

| Rota | Para que serve |
| --- | --- |
| `/cardapio` | mostra os sabores e os preços |
| `/pedidos` | registra um pedido novo e cobra |
| `/pedidos/:id` | diz em que pé está um pedido |

## Uma investigação de verdade

Sexta-feira, 20h. Chega uma mensagem: “o site está lento”. Só isso. Vamos descobrir o motivo com o que a API conta sobre si mesma.

**1. Está lento onde?** A API guarda, para cada rota, quantas requisições atendeu e quanto tempo gastou. Dividindo um pelo outro:

```text saída
/cardapio           4 ms em média, 357 requisições
/pedidos         1408 ms em média, 113 requisições
/pedidos/:id       13 ms em média, 130 requisições
```

O cardápio está ótimo. Quem está lenta é a rota de **fazer pedido**. Já descartamos dois terços do sistema.

**2. É com todo mundo?** Cada requisição deixa uma linha de registro, o **log**. Vamos ver as últimas da rota lenta:

```bash
grep '"/pedidos"' pizzaria.log | tail -3
```

```json saída
{"hora": "22:00:32", "nivel": "info", "rota": "/pedidos", "status": 201, "ms": 1452, "trace_id": "6b819926a86733a09cf6a42a86772cb8"}
{"hora": "22:00:33", "nivel": "info", "rota": "/pedidos", "status": 201, "ms": 1478, "trace_id": "d91fe69dcd236cc32ec951c7f735509d"}
{"hora": "22:00:33", "nivel": "info", "rota": "/pedidos", "status": 201, "ms": 1447, "trace_id": "e268ed524dd851864450128f4b1d2213"}
```

Todas demoram parecido. Não é um cliente específico.

**3. Em qual etapa?** O `trace_id` no fim da linha é o número de identificação daquele pedido. Com ele, buscamos o **trace**, a lista das etapas com o tempo de cada uma:

```text saída
POST /pedidos  1447 ms
  conferir estoque  6 ms
  cobrar no banco  1434 ms
  gravar pedido  7 ms
```

Achamos. O programa da pizzaria está bem. Quem demora é a **cobrança no banco**, um serviço de outra empresa.

**4. E agora?** Sol sabe com quem falar e o que dizer. Nina sabe que não adianta comprar um servidor maior. Em quatro perguntas, “o site está lento” virou “o banco está levando mais de um segundo para responder”.

## O funil

Repare no caminho:

**Da reclamação à causa**

```fluxo
Alguém reclama | “está lento”
Métrica | qual rota?
Log | qual pedido?
Trace | qual etapa?
```

Cada passo joga fora a maior parte das possibilidades. Sem os dados, a equipe pula direto para os palpites: reinicia o servidor, aumenta a memória, desfaz a última mudança. Às vezes acerta, e nunca fica sabendo por quê.

## O que torna um sistema observável

- [ ] Cada parte importante conta **quantas vezes** foi usada, **quantas falhou** e **quanto demorou**.
- [ ] Os registros têm campos separados, como rota e status, e não uma frase solta.
- [ ] Um mesmo pedido pode ser seguido de ponta a ponta por um número.
- [ ] Tudo fica guardado **fora** do servidor que pode cair.
- [ ] Qualquer pessoa da equipe consegue consultar, sem pedir acesso especial na hora do susto.

O primeiro item é o assunto do **Prometheus**. Mostrar tudo isso em uma tela é o papel do **Grafana**.

> [!nao] Instalar a ferramenta e achar que acabou
>
> Prometheus e Grafana guardam e mostram. Quem **emite** os dados é o seu programa. Um painel lindo ligado em um programa mudo fica vazio.

> [!atencao] Observar também custa
>
> Guardar tudo de tudo sai caro e atrapalha a busca. Comece pelas perguntas que você faria às 20h de sexta e emita o que as responde.
