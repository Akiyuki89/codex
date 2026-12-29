> [!definicao]
>
> **Webhook** é uma chamada HTTP que outro sistema faz ao seu quando algo acontece: “o pagamento 81 foi aprovado”. Em vez de você perguntar a cada minuto, ele avisa. **Assinatura** é um código que prova quem mandou.

> [!analogia] O bilhete com lacre
>
> Alguém passa um bilhete por baixo da porta: “pode entregar o buquê, já paguei”. Qualquer um poderia ter escrito. Mas a loja combinou com o banco um **lacre de cera** que só os dois sabem fazer. Sem lacre, ou com ele quebrado, o bilhete vai para o lixo. E um bilhete lacrado do mês passado também não vale hoje.

```animacao
bilhete-com-lacre-php
```

## O que pode dar errado

| | Defesa |
| --- | --- |
| Alguém forja “pagamento aprovado” | Assinatura |
| Alguém reenvia um aviso verdadeiro antigo | Hora dentro da assinatura |
| O próprio sistema envia duas vezes | Guardar o número do aviso |
| Você demora, e ele acha que falhou | Responder logo |

## Conferir o lacre

Os dois lados têm um segredo. Quem envia calcula um **HMAC**, uma mistura do corpo com o segredo, e manda junto. Você refaz a conta:

```php src/Lacre.php
<?php

final readonly class Lacre
{
    public function __construct(private string $segredo, private int $tolerancia = 300) {}

    public function confere(string $corpo, string $cabecalho, int $agora): bool
    {
        if (! preg_match('/^t=(\d+),v1=([0-9a-f]{64})$/', $cabecalho, $p)) {
            return false;
        }

        [, $quando, $recebida] = $p;

        return abs($agora - (int) $quando) <= $this->tolerancia
            && hash_equals(hash_hmac('sha256', "$quando.$corpo", $this->segredo), $recebida);
    }
}
```

Três detalhes que decidem tudo:

- `hash_equals`, e nunca `===`. A comparação comum para na primeira letra diferente, e o tempo dela dá pistas.
- A **hora** entra na conta. Sem isso, bastaria trocar o cabeçalho para reaproveitar um aviso velho.
- O corpo é o **cru**. Se você fizer `json_decode` e `json_encode`, um espaço muda, e a assinatura não bate.

## Receber

```php public/webhook.php
<?php

require __DIR__ . '/../src/Lacre.php';

$corpo = file_get_contents('php://input');
$lacre = new Lacre(getenv('SEGREDO_DO_BANCO') ?: throw new RuntimeException('Falta SEGREDO_DO_BANCO'));

if (! $lacre->confere($corpo, $_SERVER['HTTP_X_ASSINATURA'] ?? '', time())) {
    http_response_code(401);
    exit("lacre inválido\n");
}

$aviso = json_decode($corpo, true, flags: JSON_THROW_ON_ERROR);

$pdo = new PDO('sqlite:' . __DIR__ . '/../avisos.db');
$pdo->exec("CREATE TABLE IF NOT EXISTS avisos (id TEXT PRIMARY KEY, corpo TEXT NOT NULL, situacao TEXT NOT NULL DEFAULT 'por fazer')");

$grava = $pdo->prepare('INSERT INTO avisos (id, corpo) VALUES (?, ?) ON CONFLICT (id) DO NOTHING');
$grava->execute([$aviso['id'], $corpo]);

http_response_code(202);
echo $grava->rowCount() === 1 ? "guardado\n" : "já tinha\n";
```

O arquivo **não** dá baixa no pedido. Só confere, guarda e responde. Um trabalhador lê a tabela e faz o resto.

A resposta ao repetido também é 2xx. Se você devolver erro, ele vai tentar de novo, e de novo.

```bash avisos.sh
SEG=segredo-de-teste
corpo='{"id":"av_81","tipo":"pagamento.aprovado","pedido":42}'

mandar() { # quando, segredo, corpo, o que é
    ass=$(printf '%s.%s' "$1" "$3" | openssl dgst -sha256 -hmac "$2" | sed 's/.*= //')
    printf '%-26s' "$4"
    curl -s -w '  %{http_code} ' "$U/" -H "X-Assinatura: t=$1,v1=$ass" -d "${5:-$3}" | tr '\n' ' '
    echo
}

agora=$(date +%s)
mandar $agora $SEG "$corpo" 'certo'
mandar $agora $SEG "$corpo" 'o mesmo, de novo'
mandar $agora outro-segredo "$corpo" 'segredo errado'
mandar $agora $SEG "$corpo" 'corpo trocado' '{"id":"av_82","tipo":"pagamento.aprovado","pedido":43}'
mandar $((agora - 3600)) $SEG "$corpo" 'de uma hora antes'
```

```bash saída
certo                     guardado   202 
o mesmo, de novo          já tinha   202 
segredo errado            lacre inválido   401 
corpo trocado             lacre inválido   401 
de uma hora antes         lacre inválido   401 
```

## Desconfie até do verdadeiro

A assinatura prova **quem** mandou. Ainda confira o conteúdo com o que você sabe: o pedido 42 existe? O valor pago é o valor dele? Para pagamentos, o mais seguro é usar o aviso só como um toque, e **perguntar** à API da operadora a situação do pagamento 81.

Os avisos também chegam **fora de ordem**: “estornado” antes de “aprovado”. Olhe a data do evento, ou pergunte a situação atual.

## Cuidados da rota

- Só `POST`, só HTTPS, com limite de tamanho do corpo.
- Fora da proteção contra CSRF do framework: não há sessão nem formulário. No Laravel, `$middleware->validateCsrfTokens(except: ['webhooks/*'])`. A assinatura é que protege.
- O segredo no ambiente, diferente em teste e em produção. Aceite dois ao mesmo tempo durante uma troca.
- Não registre o corpo inteiro se houver dados pessoais.

## Use a biblioteca deles

Cada empresa tem o seu cabeçalho e a sua ordem de campos. Se há um pacote oficial, como o `stripe/stripe-php`, com `Webhook::constructEvent`, use. Escrever à mão é para entender, ou para quando não existe um.

## Testar

Na sua máquina, o outro sistema não alcança `localhost`. As ferramentas de linha de comando das operadoras, ou um túnel temporário, resolvem. Para a suíte de testes, grave um corpo real e assine com o segredo de teste, como no script acima.

## O que fica

- [ ] Assinatura conferida com `hash_equals`, no corpo cru.
- [ ] Aviso com mais de cinco minutos é recusado.
- [ ] O repetido recebe 2xx e não faz nada.
- [ ] A resposta sai antes do trabalho.

> [!nao] E liberar só os IPs deles?
>
> Ajuda como camada extra, se eles publicam a lista e você a mantém. Sozinho, não basta, e um dia a lista muda.

> [!atencao] Lembre assim
>
> Sem lacre, lixo. Com lacre, confira a data.
