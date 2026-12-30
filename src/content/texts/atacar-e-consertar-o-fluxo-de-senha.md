> [!definicao]
>
> O **fluxo de senha** é o conjunto de telas para criar, entrar, trocar e recuperar. Quem ataca procura a **mais fraca**, porque todas terminam no mesmo lugar: dentro da conta.

> [!analogia] O prédio com cinco portas
>
> A porta da frente tem três fechaduras. A da garagem abre com um controle comum. A de serviço fica encostada na hora do lixo. O síndico mostra, orgulhoso, a da frente. O ladrão agradece a visita e pergunta onde fica a garagem.

```animacao
predio-com-cinco-portas
```

## Sete tropeços

| Onde | O tropeço | O conserto |
| --- | --- | --- |
| entrar | “usuário não existe” | mesma frase para tudo |
| entrar | responde mais rápido se não existe | fazer a mesma conta sempre |
| recuperar | “enviamos para d•••@” | “se houver conta, enviamos” |
| recuperar | código curto, sem limite | 32 bytes sorteados, uso único |
| recuperar | endereço do link tirado do pedido | endereço fixo na configuração |
| trocar | não pede a senha atual | pedir, ou exigir o segundo fator |
| depois | sessões antigas continuam valendo | encerrar todas e avisar |

O quinto merece explicação. Muitos sistemas montam o link com o cabeçalho `Host`, que **vem de quem pede**. O e-mail sai legítimo, do servidor certo, com um link que leva a outro lugar. O domínio deve ser uma constante do sistema.

## O tropeço que se mede

O resumo de senha é lento de propósito. Se a conta não existe e o programa responde sem calcular nada, o **relógio** conta o segredo:

```py relogio.py
import hashlib
import hmac
import os
import statistics
import time

def resumo(senha, sal):
    return hashlib.scrypt(senha.encode(), salt=sal, n=2**14, r=8, p=1)

sal = os.urandom(16)
CONTAS = {"duda": (sal, resumo("senha-da-duda", sal))}
ISCA = (sal, resumo("ninguém", sal))

def descuidado(nome, senha):
    if nome not in CONTAS:
        return False
    s, r = CONTAS[nome]
    return hmac.compare_digest(resumo(senha, s), r)

def cuidadoso(nome, senha):
    s, r = CONTAS.get(nome, ISCA)
    certo = hmac.compare_digest(resumo(senha, s), r)
    return certo and nome in CONTAS

def ms(f, nome):
    t = []
    for _ in range(9):
        i = time.perf_counter()
        f(nome, "x")
        t.append((time.perf_counter() - i) * 1000)
    return statistics.median(t)

for f in (descuidado, cuidadoso):
    a, b = ms(f, "duda"), ms(f, "inexistente")
    print(f"{f.__name__:<11} existe: {a:4.0f} ms   não existe: {b:4.0f} ms")
```

O resultado:

```text saída
descuidado  existe:   24 ms   não existe:    0 ms
cuidadoso   existe:   24 ms   não existe:   24 ms
```

Na primeira linha, dá para montar a lista de alunos só cronometrando. Na segunda, os dois tempos ficam parecidos: a conta inexistente também gasta o cálculo, com uma **isca**.

O mesmo vale para “esqueci a senha”. Ponha o envio do e-mail em uma **fila**, e responda na hora, nos dois casos.

Há um equilíbrio. Em alguns sistemas, a tela de **cadastro** precisa dizer que o e-mail já existe. Se for o seu caso, a mesma informação vazará por ali, e a defesa passa a ser o [limite](/conceitos/limite-de-tentativas-que-funciona).

## O link de recuperação

O artigo sobre [recuperação de conta](/conceitos/recuperacao-de-conta-a-porta-dos-fundos) traz o código. O resumo da revisão:

- [ ] sorteado com gerador seguro, 32 bytes;
- [ ] guardado no banco **como resumo**, e não como veio;
- [ ] vale 15 a 30 minutos e **uma** vez;
- [ ] um pedido novo cancela o anterior;
- [ ] a página não carrega nada de terceiros, e envia `Referrer-Policy: no-referrer`;
- [ ] abrir o link **não** gasta o código. Alguns filtros de e-mail visitam links. Só o envio do formulário gasta.

## Depois de trocar

Quem troca a senha porque desconfia de um intruso espera que o intruso **saia**. Encerre todas as sessões e os [tokens de renovação](/conceitos/sessoes-e-tokens-guardar-renovar-e-revogar), avise pelo canal antigo e mostre a lista de aparelhos.

## Perceber

- muitos pedidos de recuperação para contas **diferentes**, da mesma origem;
- recuperação seguida, em minutos, de troca do e-mail e do telefone;
- códigos inválidos em série;
- pedidos com `Host` diferente do seu domínio. No Nginx, um bloco padrão que devolve 421 ou encerra a conexão resolve e ainda registra.

## Testar

- [ ] Com e sem conta: mesma frase, mesmo código, tempo parecido.
- [ ] Usar o link duas vezes. A segunda falha.
- [ ] Trocar a senha em um navegador e ver o outro cair.
- [ ] Pedir a troca sem saber a atual. Falha.

Os laboratórios de [autenticação](https://portswigger.net/web-security/authentication) cobrem o lado de quem ataca. E o melhor conserto a longo prazo é ter menos senha: [passkeys](/conceitos/mfa-e-passkeys).

> [!nao] Medidas desta máquina
>
> Os tempos variam por computador. O que importa é a distância entre as duas colunas. Use Argon2id ou scrypt conforme a orientação atual, com o custo ajustado ao seu servidor.

> [!atencao] Peça a recuperação da sua conta
>
> E leia o e-mail como quem não conhece a escola. O link tem o endereço certo? Diz quanto tempo vale? Diz o que fazer se não foi você?

## Fontes

- [OWASP: esqueci a senha](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- [OWASP: autenticação](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
