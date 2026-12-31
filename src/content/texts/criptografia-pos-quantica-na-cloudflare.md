> [!definicao]
>
> **Criptografia pós-quântica** é a que resiste a computadores quânticos. A Cloudflare já a usa na **troca de chaves** entre ela e o visitante, no método chamado **X25519MLKEM768**.

> [!analogia] A carta guardada
>
> Um curioso não consegue abrir o seu envelope hoje. Ele não joga fora: **guarda na gaveta** e espera inventarem um abridor melhor. Você se protege trocando o envelope **agora**, antes de o abridor existir.

```animacao
carta-na-gaveta-cloudflare
```

## O problema

Computadores quânticos grandes o bastante para quebrar a troca de chaves atual não existem, até onde se sabe. O risco tem nome: *harvest now, decrypt later*, "colha agora, decifre depois". Alguém grava o tráfego de hoje e guarda.

Se o segredo vale por uma hora, tanto faz. Se é um prontuário médico, ele ainda será segredo daqui a vinte anos.

O artigo geral de [criptografia pós-quântica](/conceitos/criptografia-pos-quantica) explica a matemática. Aqui, o que muda no seu site.

## Dois cadeados na mesma porta

O nome comprido junta dois métodos:

| Pedaço | O que é |
| --- | --- |
| `X25519` | O método usado há anos, com curvas elípticas |
| `MLKEM768` | O método novo, padronizado nos Estados Unidos em 2024 |

A chave final sai dos **dois**. Para abrir, é preciso quebrar ambos. Se aparecer uma falha no novo, o antigo ainda segura. É o que se chama de **híbrido**.

## Veja no seu computador

Com um OpenSSL recente (3.5 ou mais novo):

```bash
openssl s_client -connect www.cloudflare.com:443 </dev/null 2>/dev/null \
  | grep -E "group|Protocol:"
```

```text saída
Negotiated TLS1.3 group: X25519MLKEM768
Protocol: TLSv1.3
```

No navegador, abra `https://www.cloudflare.com/cdn-cgi/trace` e procure a linha `kex`. Com `X25519MLKEM768`, a sua conexão já é pós-quântica. Chrome, Firefox e Safari recentes fazem isso sem configurar nada.

## O que está pronto e o que falta

| Peça do cadeado | Situação em dezembro de 2026 |
| --- | --- |
| Embaralhar os dados | Já era seguro |
| **Troca de chaves**, do visitante à Cloudflare | Ligada, em todos os planos |
| **Troca de chaves**, da Cloudflare à origem | Suportada, se a origem também suportar |
| **Assinaturas** dos certificados | Em transição. Os navegadores ainda não usam |

A troca de chaves veio primeiro porque é ela que protege contra a gravação de hoje. A assinatura só precisa resistir **no momento** da conversa.

## O que você precisa fazer

```ramos
E o meu site?
Está na nuvem laranja, com TLS 1.3 ligado -> Primeira viagem pronta
TLS 1.3 desligado -> Ligue. Sem ele, não há pós-quântico
Minha origem é antiga -> Atualize o OpenSSL do servidor para 3.5 ou mais
Uso o Tunnel -> A segunda viagem já é pós-quântica
```

A Cloudflare tem um recurso, ligado por padrão em zonas novas, que descobre qual troca de chaves a sua origem prefere: o *automatic key exchange*. No painel dá para forçar o híbrido, em **Post-quantum hybrid**. Faça isso só depois de testar: uma origem que não conhece o método devolve [erro 525](/conceitos/erros-520-a-526).

## Fica mais lento?

A mensagem inicial cresce e costuma ocupar dois pacotes no lugar de um. Em uma conexão comum ninguém percebe. Equipamentos de rede muito velhos podem se confundir com esse tamanho, e é a causa rara de "o site abre no celular, e não na rede da empresa".

> [!nao] Comprar um "certificado quântico"
>
> Não existe produto que você precise comprar para a primeira viagem. Desconfie de quem vende urgência.

> [!atencao] O alvo tem data
>
> A empresa declarou que pretende ter tudo pós-quântico em **2027**, assinaturas inclusive. Se você trabalha com governo, banco ou saúde, comece agora uma lista de onde a sua empresa usa criptografia. A lista é a parte que demora.
