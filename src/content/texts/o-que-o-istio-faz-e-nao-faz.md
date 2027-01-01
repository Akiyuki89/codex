> [!definicao]
>
> O Istio trabalha **no caminho** entre dois serviços. Tudo o que dá para fazer olhando a mensagem passar, ele faz. O que depende de **entender** a mensagem continua com o programa.

> [!analogia] A transportadora
>
> Ela lacra a caixa, confere o remetente, escolhe a estrada, avisa se atrasou e tenta entregar de novo. O que ela **não** faz: saber se você pediu o tamanho certo de sapato. Isso é com a loja.

```animacao
transportadora-e-a-caixa-istio
```

## O que ele faz

| Assunto | Exemplos | Onde você aprende |
| --- | --- | --- |
| Segurança | Cifrar a conversa, provar quem chama, negar quem não pode | [mTLS](/conceitos/mtls-automatico-no-istio) e [permissões](/conceitos/authorizationpolicy) |
| Tráfego | Dividir por porcentagem, por cabeçalho, copiar pedidos | [Dividir por peso](/conceitos/dividir-o-trafego-por-peso) |
| Resiliência | Prazo, nova tentativa, tirar cópias doentes | [Prazo](/conceitos/prazo-no-istio) |
| Visão | Tempo, erros e volume por par de serviços | [Métricas prontas](/conceitos/metricas-prontas-do-istio) |
| Entrada e saída | HTTPS na porta, controle do que sai para a internet | [Gateway](/conceitos/gateway-e-httproute-no-istio) |

## O que ele não faz

- **Não corrige lentidão.** Mostra quem está lento.
- **Não guarda dados.** Se a mensagem se perdeu e ninguém tentou de novo, perdeu.
- **Não entende o negócio.** "Só o dono vê o próprio pedido" é regra do programa.
- **Não protege o que roda dentro do pod.** Uma biblioteca com falha continua com falha.
- **Não substitui o Kubernetes.** Quem cria, reinicia e aumenta cópias é ele.
- **Não é uma fila.** Se o destino está fora do ar, a chamada falha; para esperar, use uma fila de mensagens.

## O caso do meio: o rastro

O Istio cria um registro para cada trecho do caminho de um pedido. Para juntar os trechos em uma linha só, cada serviço precisa **repassar** alguns cabeçalhos que recebeu. É pouco código, mas é código seu:

```js exemplo
// recebeu um pedido e vai chamar outro serviço
const resposta = await fetch("http://frete/calcular", {
  headers: { traceparent: pedido.headers.traceparent },
});
```

O módulo de observabilidade [explica por quê](/conceitos/repassar-os-cabecalhos-de-rastro).

## De quem é o trabalho?

```ramos
Dá para decidir só olhando a mensagem passar?
Sim: endereço, cabeçalho, tempo, código de resposta -> Istio
Não: precisa do banco ou da regra da loja -> O programa
Precisa sobreviver a uma queda longa -> Fila de mensagens
```

## Um exemplo com os dois juntos

Uma pessoa pede para ver o pedido 731.

1. O Istio confere que a chamada veio do serviço "site" e que o crachá digital da pessoa é verdadeiro.
2. O programa olha no banco se o pedido 731 é **dessa** pessoa.

O primeiro passo sem o segundo deixa qualquer pessoa logada ver o pedido de outra.

> [!nao] Tirar toda a proteção do código
>
> "Agora o mesh cuida da segurança" é meia verdade. Ele sabe que quem chama é o **serviço** site. Não sabe se a **pessoa** pode ver aquele registro.

> [!atencao] Ele cuida do caminho
>
> O Istio cuida do caminho: sigilo, identidade, rota, prazo e medida. O significado da mensagem, os dados e as regras do negócio continuam no programa.
