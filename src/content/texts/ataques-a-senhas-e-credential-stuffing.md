> [!definicao]
>
> *Credential stuffing* é pegar pares de e-mail e senha **vazados de um site** e experimentá-los em outros. Funciona porque muita gente repete a senha. Não exige adivinhar nada.

> [!analogia] O molho de chaves achado no parque
>
> Quem acha não sabe de que casa é. Anda pela rua e experimenta em cada portão. Se a pessoa usasse uma chave por porta, o molho serviria para uma só. Ela usa a mesma em casa, na loja e no carro.

```animacao
chaves-no-parque
```

## Quatro jeitos, quatro rastros

| Ataque | Faz | No registro aparece | O que segura |
| --- | --- | --- | --- |
| **Força bruta** | muitas senhas, uma conta | uma conta, centenas de erros | limite por conta |
| ***Password spraying*** | uma senha comum, muitas contas | muitas contas, um erro em cada | contar por origem, recusar senhas comuns |
| ***Credential stuffing*** | pares vazados | muitas contas, muitas inexistentes, alguns acertos | MFA, recusar senha vazada |
| **Quebra fora do ar** | tem o banco roubado e testa em casa | **nada** | [Argon2id](/conceitos/argon2-scrypt-e-bcrypt) |

No ATT&CK, todos moram na técnica **T1110**. As contas para detectar cada um estão em [outro artigo](/conceitos/detectar-forca-bruta-e-password-spraying).

O último não deixa rastro porque não acontece no seu sistema. A defesa precisa estar pronta **antes** do vazamento.

## Regras de senha que mudaram

A recomendação atual do NIST, a SP 800-63B-4, derrubou velhos costumes:

| Antes | Agora |
| --- | --- |
| trocar a cada 90 dias | só trocar com sinal de vazamento |
| exigir maiúscula, número e símbolo | exigir **tamanho**: 15 ou mais, se for só a senha |
| proibir colar | permitir, por causa do gerenciador |
| pergunta secreta | não usar |
| aceitar qualquer uma | **recusar** as que já vazaram |

Exigir símbolo produzia `Escola@2026`. Cumpre a regra e está em toda lista de tentativas.

## Recusar sem revelar

Como perguntar “esta senha já vazou?” a um serviço de fora sem contar a senha? O *Have I Been Pwned* resolve com um truque bonito:

1. você calcula o resumo (SHA-1) da senha, aí mesmo;
2. envia só os **cinco primeiros** caracteres dele;
3. recebe centenas de finais que começam igual;
4. procura o seu na lista, no **seu** computador.

O serviço vê um pedaço que serve a centenas de senhas. Chama-se *k-anonymity*. O exemplo usa um arquivo local no lugar do serviço:

```py cadastro.py
import hashlib

def consulta(prefixo):
    """No lugar do serviço: devolve os finais que começam com o prefixo."""
    for linha in open("vazadas.txt"):
        resumo, vezes = linha.strip().split(":")
        if resumo.startswith(prefixo):
            yield resumo[5:], int(vezes)

def avalia(senha):
    if len(senha) < 15:
        curta = "curta (mínimo 15 sem segundo fator)"
    else:
        curta = ""
    resumo = hashlib.sha1(senha.encode()).hexdigest().upper()
    vezes = dict(consulta(resumo[:5])).get(resumo[5:], 0)
    vazou = f"já vazou {vezes} vezes" if vezes else ""
    return " e ".join(m for m in (curta, vazou) if m) or "aceita", resumo[:5]

for s in ["escola123", "Escola@2026", "quatro patos atravessam a ponte"]:
    motivo, enviado = avalia(s)
    print(f"{s:<34} enviaria só {enviado}   {motivo}")
```

O resultado:

```text saída
escola123                          enviaria só C0F54   curta (mínimo 15 sem segundo fator) e já vazou 48211 vezes
Escola@2026                        enviaria só 6842F   curta (mínimo 15 sem segundo fator) e já vazou 37 vezes
quatro patos atravessam a ponte    enviaria só EC489   aceita
```

SHA-1 serve aqui para **procurar**, e só. Para **guardar** a senha, nunca.

## Proteger a tela de entrada

- [ ] MFA para todos, e [passkey](/conceitos/mfa-e-passkeys) para quem puder.
- [ ] Limite por conta **e** por origem, com espera crescente.
- [ ] A mesma resposta para “conta não existe” e “senha errada”.
- [ ] Recusa de senha vazada no cadastro e na troca.
- [ ] Aviso ao dono em entrada de aparelho novo.
- [ ] A [recuperação de conta](/conceitos/recuperacao-de-conta-a-porta-dos-fundos) com a mesma força.

Bloquear a conta para sempre depois de cinco erros parece firme e entrega uma arma: qualquer um tranca a escola inteira errando de propósito. Prefira espera que cresce.

## O que fazer com o acerto

No *credential stuffing* a entrada que importa é a **bem-sucedida**. Se uma origem errou 300 contas e acertou 4, as quatro estão com alguém. Encerre as sessões, exija senha nova e avise as pessoas.

## Do seu lado

Um gerenciador cria uma senha por site e lembra por você. Se um vazar, o estrago para ali. Para saber se o seu e-mail está em vazamentos, consulte o site oficial do *Have I Been Pwned*. Ele pergunta o e-mail, nunca a senha.

> [!nao] Lista de exemplo
>
> O arquivo com três senhas foi criado para o teste. Nenhuma senha real foi usada, e nenhum programa daqui tenta entrar em lugar algum.

> [!atencao] Conte os que repetem
>
> Na próxima troca obrigatória após um incidente, meça quantas senhas novas o filtro recusou. É o melhor argumento para comprar gerenciador e oferecer passkey.

## Fontes

- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [Have I Been Pwned: senhas](https://haveibeenpwned.com/Passwords)
- [OWASP: prevenir credential stuffing](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
