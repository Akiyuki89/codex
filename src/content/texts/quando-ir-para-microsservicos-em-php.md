> [!definicao]
>
> **Microsserviços** são programas pequenos, publicados separadamente, cada um dono de uma parte do negócio e dos seus dados. Eles conversam pela rede.

> [!analogia] Morar junto ou em casas separadas
>
> Na mesma casa, “passa o sal” leva um segundo, e todos dividem a geladeira. Em casas separadas, cada um pinta a parede da cor que quer e dorme na hora que quer. Mas o sal agora exige sair, atravessar a rua e torcer para o outro **estar em casa**. Quem se muda por causa de uma parede costuma se arrepender.

```animacao
casas-separadas-php
```

## O preço do sal

Vamos medir. A mesma pergunta, “quantas rosas há?”, por função e por HTTP, na mesma máquina, sem rede de verdade:

```php public/estoque.php
<?php

echo json_encode(['rosa' => 28]);
```

```php medir.php
<?php

function estoque(): string
{
    return json_encode(['rosa' => 28]);
}

$medir = function (string $nome, callable $perguntar, int $vezes): void {
    $inicio = hrtime(true);
    for ($i = 0; $i < $vezes; $i++) {
        json_decode($perguntar());
    }
    printf("%-22s %8.2f µs cada\n", $nome, (hrtime(true) - $inicio) / 1000 / $vezes);
};

$curl = curl_init(getenv('U') . '/estoque.php');
curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);

$medir('chamada de função', estoque(...), 100_000);
$medir('HTTP, nesta máquina', fn (): string => curl_exec($curl), 500);
```

```bash saída
chamada de função        0.18 µs cada
HTTP, nesta máquina     197.70 µs cada
```

É o melhor caso: nenhum cabo, nenhuma autenticação, um arquivo de uma linha. Com servidores diferentes, some a rede. E uma tela que faz vinte dessas perguntas em fila sente cada uma.

## O que piora

- **Falha parcial.** O estoque caiu, e as encomendas estão no ar. O que a tela mostra?
- **Nada de `JOIN`** nem de transação entre eles. Entram sagas, cópias e atraso.
- **Publicar**: dez serviços, dez esteiras, versões que precisam conviver.
- **Achar um defeito**: o erro atravessou quatro programas. Sem rastreamento, é adivinhação.
- **Rodar na sua máquina** antes do almoço.

## O que melhora

- Um **time** publica sem esperar o outro. É a razão que mais se sustenta.
- Uma parte **escala** sozinha: a que redimensiona fotos, com vinte cópias, e o resto com duas.
- Outra **linguagem** onde faz falta.
- Um defeito pesado, como um vazamento de memória, não derruba os vizinhos.

Note que “código mais organizado” não está na lista. Um código confuso separado em oito serviços é a mesma confusão, agora com rede no meio.

## O monólito distribuído

O pior resultado, e o mais comum. Os sinais:

- Para publicar um, é preciso publicar três juntos.
- Dois serviços leem a mesma tabela.
- Uma visita passa por seis serviços em fila, e se um cair, tudo cai.

Todos os custos dos dois lados, e nenhum benefício.

## A hora

Responda sim a pelo menos **duas**, com números na mão:

- [ ] Há times diferentes se atrapalhando no mesmo código?
- [ ] Uma parte precisa de dez vezes mais máquina que o resto?
- [ ] Uma parte precisa ficar no ar mesmo se o resto cair?
- [ ] Já temos publicação automática, registros centralizados e alertas?

A quarta é pré-requisito. Sem ela, espere.

## Como sair

Comece pelo [monólito modular](/conceitos/monolito-modular-em-php). Escolha um módulo com poucas conversas com os outros e motivo claro: geração de PDF, envio de mensagens, busca.

**Tirar um módulo**

```fluxo
Porta | os outros já falam com ele por uma interface
Dados | as tabelas dele vão para outro banco
Rede | outra implementação da mesma porta chama por HTTP
Chave | parte das visitas usa o novo, e o resto usa o antigo
Apagar | o módulo sai do monólito
```

O [caso de uso](/conceitos/casos-de-uso-em-php) nem percebe: a porta é a mesma. Mas o adaptador agora precisa de tempo limite, nova tentativa e um plano para quando não houver resposta.

## Em PHP

Nada impede. PHP sobe rápido e gasta pouco. E há um meio-termo muito usado: **um** código, publicado várias vezes com papéis diferentes. A mesma imagem serve a web, os trabalhadores da fila e a agenda. Escala por partes, sem separar nada.

## O que fica

- [ ] Sei qual problema **medido** a separação resolve.
- [ ] O módulo já era independente por dentro.
- [ ] Cada serviço tem o seu banco.
- [ ] Sei o que a tela mostra se ele não responder.

> [!nao] E se a empresa quer crescer muito?
>
> Lojas enormes rodam sobre monólitos em PHP e em Ruby, com milhares de pessoas no mesmo código. O que as sustenta são fronteiras internas vigiadas, banco bem cuidado e cache, antes de qualquer separação.

> [!atencao] Lembre assim
>
> Não mude de casa por causa da cor da parede.
