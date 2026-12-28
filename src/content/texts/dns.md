> [!definicao]
>
> O **DNS** é o serviço que traduz nomes, como `boletim.escola.example`, em endereços IP. Antes de quase toda conexão, a máquina pergunta a ele. Por isso ele é um ponto fraco importante, e também um dos melhores postos de observação da defesa.

> [!analogia] A lista de ramais da recepção
>
> Todo mundo liga para a **recepção** e pergunta: “qual é o ramal do financeiro?”. Ela olha a lista e responde. Se alguém trocar um número na lista, os funcionários vão ditar dados para a pessoa errada, com toda a confiança. Por outro lado, a recepcionista sabe **quem procurou quem**. Se um ramal pergunta por trinta setores que não existem, ela é a primeira a notar.

```animacao
lista-de-ramais-cy
```

## Perguntar e entender a resposta

```bash
dig boletim.escola.example
```

```text
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 50176
;; ANSWER SECTION:
boletim.escola.example.	0	IN	A	10.20.30.10

;; SERVER: 10.20.10.1#53(10.20.10.1) (UDP)
```

| Trecho | O que conta |
| --- | --- |
| `NOERROR` | O nome existe |
| `NXDOMAIN` | O nome não existe |
| `SERVFAIL` | O servidor não conseguiu uma resposta confiável |
| `A 10.20.30.10` | O endereço |
| `SERVER` | **Quem** respondeu. Confira se é o servidor que você espera |

O [caminho da pergunta e os tipos de registro](/conceitos/dns-no-linux) têm um artigo próprio.

## O que pode dar errado

| Falha | Modelo mental | Impacto |
| --- | --- | --- |
| Resposta falsa | Alguém responde antes, ou no lugar, do servidor certo | O nome certo leva ao lugar errado |
| Conta do domínio tomada | Trocam a lista na origem, no painel do registrador | E-mail e site inteiros desviados |
| Registro esquecido | O nome aponta para um serviço de nuvem já cancelado | Outra pessoa assume aquele endereço |
| DNS como carona | Dados saem escondidos dentro das perguntas | Vazamento por uma porta que todos liberam |

## Duas proteções que resolvem coisas diferentes

**DNSSEC** assina as respostas. O servidor que confere avisa com a marca `ad`, de dados autenticados. Perguntamos por um domínio assinado e, depois, por um que mantém a assinatura **quebrada de propósito**, para testes:

```text
;; internetsociety.org
;; status: NOERROR
;; flags: qr rd ra ad;

;; dnssec-failed.org
;; status: SERVFAIL
; EDE: 9 (DNSKEY Missing)
```

O segundo não respondeu errado. Ele **se recusou** a entregar algo que não conseguiu provar.

**DoT** e **DoH** cifram a pergunta entre você e o servidor, na porta 853 e dentro do HTTPS. Quem está no caminho não lê mais.

| | A resposta é verdadeira? | Alguém lê a pergunta? |
| --- | --- | --- |
| DNS comum | Não dá para saber | Sim |
| DNSSEC | Confere | Sim |
| DoT ou DoH | Só confia no servidor escolhido | No caminho, não |
| Os dois juntos | Confere | No caminho, não |

## Ler o registro

Este é o log do `dnsmasq`, o servidor de DNS da escola:

```text
dnsmasq[2864]: 82 10.20.20.185/56015 query[A] p25.painel-de-teste.example from 10.20.20.185
dnsmasq[2864]: 82 10.20.20.185/56015 config p25.painel-de-teste.example is NXDOMAIN
```

E esta conta mostra quem mais pergunta por nomes que não existem:

```bash
awk '/NXDOMAIN/ {split($6,a,"/"); n[a[1]]++} END {for (i in n) print n[i], i}' dnsmasq.log | sort -rn
```

```text
25 10.20.20.185
11 10.20.10.15
10 10.20.20.31
```

No nosso laboratório, o `.185` é um notebook que rodou um teste nosso. Em uma rede real, a mesma figura pede uma visita. Outros sinais:

- Nomes **muito longos** e com cara de sorteio, todos sob o mesmo domínio.
- Um domínio registrado há poucos dias, procurado por uma máquina só.
- Uma máquina que pergunta a um **DNS de fora**, sem passar pelo da casa.
- O mesmo nome consultado em intervalo de relógio, dia e noite.

- [ ] Só o servidor de DNS da casa sai pela porta 53
- [ ] As consultas são guardadas, com hora e máquina
- [ ] O painel do domínio exige dois fatores, e a transferência fica travada
- [ ] Registros sem uso são apagados junto com o serviço

> [!nao] Trocar o DNS por um “mais rápido” em cada computador
>
> Você perde o registro e o filtro da empresa. Escolha o serviço no **servidor** da casa e deixe as máquinas perguntarem a ele.

> [!atencao] O guia oficial é recente
>
> O NIST publicou em março de 2026 a terceira revisão do seu [guia de DNS seguro, o SP 800-81](https://csrc.nist.gov/pubs/sp/800/81/r3/final). É uma boa base para a política da empresa.
