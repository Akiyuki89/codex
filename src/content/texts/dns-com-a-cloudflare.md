> [!definicao]
>
> **DNS** é o sistema que transforma um nome, como `exemplo.com.br`, em um endereço numérico que os computadores entendem. Quando o seu domínio está na Cloudflare, é **ela** quem dá essa resposta ao mundo.

> [!analogia] A biblioteca
>
> Você pede um livro à atendente. Ela não decora as estantes: vai ao **fichário**, lê "corredor 3, prateleira 7" e volta com a resposta. Da próxima vez que alguém pedir o mesmo livro, ela ainda lembra e nem se levanta.

```animacao
fichario-da-biblioteca-cloudflare
```

## Os três personagens

| Papel | O que faz | Exemplo |
| --- | --- | --- |
| **Navegador** | Quer abrir o site | O seu |
| **Resolvedor** | Vai atrás da resposta e guarda por um tempo | O da sua operadora, ou o `1.1.1.1` |
| **Autoritativo** | Tem a lista oficial do domínio | Os nameservers da Cloudflare |

A atendente é o resolvedor. O fichário é o autoritativo.

## O caminho da pergunta

**Onde fica exemplo.com.br?**

```fluxo
O navegador pergunta ao resolvedor
O resolvedor pergunta à raiz: quem cuida de .br?
Pergunta ao .br: quem cuida de exemplo.com.br?
O .br responde: os nameservers da Cloudflare
Pergunta à Cloudflare: qual é o endereço?
Guarda a resposta e devolve ao navegador
```

Parece longo, e leva milésimos de segundo. Na maioria das vezes o resolvedor já sabe a resposta e pula tudo.

## Perguntando você mesmo

O programa `dig` faz a pergunta e mostra a resposta:

```bash
dig cloudflare.com A +noall +answer @1.1.1.1
```

```text saída
cloudflare.com. 300 IN A 104.16.132.229
cloudflare.com. 300 IN A 104.16.133.229
```

Da esquerda para a direita:

| Pedaço | Significa |
| --- | --- |
| `cloudflare.com.` | O nome perguntado |
| `300` | Por quantos segundos a resposta pode ser lembrada |
| `IN` | Internet. Sempre assim |
| `A` | O tipo do registro |
| `104.16…` | A resposta |

O segundo número vai diminuindo enquanto o resolvedor guarda a resposta, então na sua tela ele pode ser menor.

## Dois serviços com o mesmo sobrenome

| | DNS do **seu domínio** | 1.1.1.1 |
| --- | --- | --- |
| Papel | Autoritativo | Resolvedor |
| Quem configura | O dono do domínio | Quem navega |
| Para quê | Dizer onde o seu site mora | Perguntar onde os sites dos outros moram |

Colocar o `1.1.1.1` no computador não muda o seu site. Colocar o domínio na Cloudflare não muda a sua navegação. O artigo [1.1.1.1](/conceitos/dns-1-1-1-1) trata do segundo.

## Por que usar o DNS da Cloudflare

- É grátis, sem conta por pergunta.
- Responde de centenas de cidades.
- As mudanças feitas no painel chegam à rede dela em instantes.
- Resiste a ataques feitos para derrubar o DNS.
- É o que liga o resto: sem ele, no plano Free, não há nuvem laranja.

Os conceitos gerais, sem falar de marca, estão no artigo [DNS](/conceitos/dns).

> [!nao] "Meu site caiu", e era o DNS
>
> O servidor pode estar perfeito. Se o DNS não responde, ninguém acha o caminho. Antes de mexer no servidor, faça um `dig`.

> [!atencao] Uma resposta especial para nomes da Cloudflare
>
> Um domínio na nuvem laranja responde ao tipo `A` com endereços da **Cloudflare**. O endereço que você digitou no painel fica guardado e não aparece. É o que esconde o seu servidor.
