> [!definicao]
>
> Um **gerenciador de senhas** guarda todas as suas senhas em um **cofre cifrado**, aberto por uma **senha mestra**. Cria senhas ao acaso, lembra e preenche. Exemplos: Bitwarden, 1Password, KeePassXC e os que já vêm no celular e no navegador.

> [!analogia] A agenda da avó com tranca
>
> Todos os telefones da família em um lugar só. Parece arriscado, até lembrar da alternativa: papéis no espelho, na bolsa, na geladeira. Com a tranca, ela protege **uma** coisa com muito cuidado. E deixou com a filha um envelope que diz onde está a chave.

```animacao
agenda-com-tranca
```

## “Tudo em um lugar só não é perigoso?”

É a pergunta certa. Compare com o que as pessoas fazem de verdade:

| Sem gerenciador | Com |
| --- | --- |
| a mesma senha em trinta sites | trinta senhas diferentes |
| um site vaza, caem os trinta | um site vaza, cai um |
| senha curta, que se lembra | vinte caracteres sorteados |
| anotada no bloco de notas | cifrada |

O risco se concentra, e por isso o cofre merece a melhor proteção que você tem. Em troca, some o ataque mais comum de todos, a [senha reaproveitada](/conceitos/ataques-a-senhas-e-credential-stuffing).

## Ele não cai em site falso

Uma vantagem que quase ninguém conhece. A pessoa olha a **aparência**. O programa compara o **endereço**:

```py preenche.py
from urllib.parse import urlsplit

COFRE = {"escola.example": "conta da escola"}

def preenche(endereco):
    u = urlsplit(endereco)
    host = (u.hostname or "").lower()
    if u.scheme != "https":
        return "não preenche: sem HTTPS"
    for site, conta in COFRE.items():
        if host == site or host.endswith("." + site):
            return f"preenche a {conta}"
    return "não preenche: endereço desconhecido"

for e in ("https://portal.escola.example/entrar",
          "https://escola.example.acesso-seguro.example/entrar",
          "https://escoIa.example/entrar",
          "http://portal.escola.example/entrar"):
    print(f"{e:<54} {preenche(e)}")
```

O resultado:

```text saída
https://portal.escola.example/entrar                   preenche a conta da escola
https://escola.example.acesso-seguro.example/entrar    não preenche: endereço desconhecido
https://escoIa.example/entrar                          não preenche: endereço desconhecido
http://portal.escola.example/entrar                    não preenche: sem HTTPS
```

No terceiro endereço, o `l` foi trocado por um `I` maiúsculo. Seus olhos provavelmente não viram. O programa viu.

Guarde este sinal: **se ele costuma preencher e hoje não preencheu, pare.** Não copie e cole a senha. Confira o endereço primeiro.

## Qual?

| | Bom para |
| --- | --- |
| do celular ou do navegador (Apple, Google) | quem não usaria outro; melhor do que nada, com folga |
| Bitwarden | quase todo mundo: gratuito, código aberto, todos os aparelhos |
| 1Password, Dashlane e afins | famílias e empresas que querem suporte |
| KeePassXC | quem quer o arquivo só consigo e cuida da própria cópia |

O melhor é o que você vai **usar**. Um navegador bem protegido ganha do cofre perfeito que ficou sem instalar.

## A senha mestra

- **Cinco ou seis palavras sorteadas.** Longa e fácil de digitar.
- Única. Nunca usada em outro lugar.
- Escrita em papel, em casa, até você decorar.
- Com **segundo fator** no cofre, de preferência uma chave física ou passkey.

As empresas sérias **não conseguem** recuperar a senha mestra. É uma qualidade, e exige preparo:

- [ ] Código de recuperação impresso e guardado.
- [ ] Alguém de confiança com acesso de emergência, ou um envelope lacrado.
- [ ] Cópia exportada só se for **cifrada**.
- [ ] Teste: você conseguiria abrir o cofre se perdesse o celular hoje?

O último item é o mais esquecido. Se os códigos de segundo fator também moram no celular perdido, você fica do lado de fora.

## Começar sem sofrer

Não tente mudar tudo em um dia.

1. Instale e crie a senha mestra.
2. Mude **três**: e-mail, banco, a conta do celular.
3. Nas próximas semanas, a cada site em que entrar, deixe-o criar uma nova.
4. Depois de três meses, olhe a lista de repetidas que ele mostra.
5. Onde houver [passkey](/conceitos/mfa-e-passkeys), prefira.

## Na escola

- cofre por **equipe**, nunca uma conta passada de mão em mão;
- entrada pela conta da escola, com MFA;
- quem sai perde o acesso no mesmo dia, e as senhas compartilhadas que viu são **trocadas**;
- senha de programa não mora aqui. Para isso existe o [cofre de segredos](/conceitos/vault).

## E se a empresa do cofre for invadida?

Já aconteceu. Em 2022, invasores levaram da LastPass **cópias dos cofres** dos clientes. O conteúdo estava cifrado, mas os endereços dos sites não, e senhas mestras fracas podiam ser testadas com calma, sem limite. Quem tinha uma frase longa teve tempo para trocar tudo. Quem tinha uma senha curta, não.

A lição não é “não use”. É: **a senha mestra é a última parede**, então faça-a grossa.

> [!nao] Exemplo simplificado
>
> Gerenciadores reais usam uma lista pública de domínios para saber onde termina o dono de um site. Nenhum produto foi instalado aqui, e não recebemos nada de nenhum deles.

> [!atencao] Faça três hoje
>
> E-mail, banco e a conta do celular. Meia hora. O e-mail vem primeiro, porque é por ele que se recupera todo o resto.

## Fontes

- [Cartilha de segurança: senhas](https://cartilha.cert.br/)
- [LastPass: aviso do incidente de 2022](https://blog.lastpass.com/posts/notice-of-recent-security-incident)
