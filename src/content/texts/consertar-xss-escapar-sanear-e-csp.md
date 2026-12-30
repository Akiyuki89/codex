> [!definicao]
>
> **Escapar** é trocar os sinais especiais para que o texto apareça como texto. **Sanear** é aceitar um pouco de HTML e jogar fora o resto. **CSP** é o cabeçalho que diz ao navegador quais scripts podem rodar.

> [!analogia] O peixe para a criança
>
> Primeiro, o filé vem sem espinha: é o normal da casa. No dia do peixe inteiro, alguém limpa com calma e só põe no prato o que conhece. E há sempre um adulto na mesa que sabe o que fazer se ela engasgar. Ninguém dispensa os dois primeiros porque existe o terceiro.

```animacao
peixe-para-a-crianca
```

## 1. Escapar, no lugar certo

O escape depende de **onde** o texto cai. Um modelo com escape automático resolve o caso comum, e estes dois exigem atenção:

```py saida.py
from urllib.parse import urlsplit

from jinja2 import Environment

env = Environment(autoescape=True)

def link_seguro(u):
    return u if urlsplit(u).scheme in ("http", "https") else "#"

env.filters["link"] = link_seguro
pagina = env.from_string("""texto     <p>{{ nome }}</p>
atributo  <input value="{{ nome }}">
script    <script>const nome = {{ nome | tojson }};</script>
link      <a href="{{ site | link }}">site</a>""")

print(pagina.render(nome='<b>Ana</b> & "Bia"', site="data:text/plain,oi"))
```

O resultado:

```text saída
texto     <p>&lt;b&gt;Ana&lt;/b&gt; &amp; &#34;Bia&#34;</p>
atributo  <input value="&lt;b&gt;Ana&lt;/b&gt; &amp; &#34;Bia&#34;">
script    <script>const nome = "\u003cb\u003eAna\u003c/b\u003e \u0026 \"Bia\"";</script>
link      <a href="#">site</a>
```

- No **texto** e no **atributo entre aspas**, o automático basta. Atributo **sem aspas** não está protegido.
- Dentro de um **script**, use a conversão para JSON que o modelo oferece.
- No **link**, escapar não adianta. O endereço continua válido, e o problema é o **esquema**. Aceite só `http` e `https`.

Escape **na saída**. Quem escapa na entrada guarda `&amp;` no banco, estraga o relatório em PDF e ainda esquece uma tela.

## 2. Sanear, quando formatar é permitido

O recado do professor aceita negrito, lista e link. A regra é uma **lista do que pode**. Um exemplo mínimo, para ver o princípio:

```py saneia.py
from html import escape
from html.parser import HTMLParser

PODE = {"b", "i", "ul", "li", "p"}

class Saneia(HTMLParser):
    def __init__(self):
        super().__init__()
        self.fora = 0
        self.saida = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.fora += 1
        elif tag in PODE and not self.fora:
            self.saida.append(f"<{tag}>")            # atributos nunca passam

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.fora = max(0, self.fora - 1)
        elif tag in PODE and not self.fora:
            self.saida.append(f"</{tag}>")

    def handle_data(self, d):
        if not self.fora:
            self.saida.append(escape(d))

s = Saneia()
s.feed('<p style="font-size:90px">Prova <b>amanhã</b></p><marquee>oi</marquee><style>p{color:red}</style>')
s.close()
print("".join(s.saida))
```

O resultado:

```text saída
<p>Prova <b>amanhã</b></p>oi
```

**Não use este em produção.** Navegadores consertam HTML torto de um jeito que leitores simples não imitam, e é nessa diferença que os saneadores caseiros falham. Use um que muita gente ataca e conserta:

- no navegador, **DOMPurify**, ou o `setHTML()` nativo. Firefox o traz desde a versão 148, de fevereiro de 2026, e o Safari ainda não. Confira o suporte antes de depender dele;
- no servidor, `nh3` em Python, OWASP Java HTML Sanitizer em Java, HTML Purifier em PHP.

Saneie **perto de mostrar**, e atualize a biblioteca. Um saneador velho é uma lista de contornos conhecidos.

## 3. CSP, para o que escapar

```http
Content-Security-Policy: script-src 'nonce-R4nd0m' 'strict-dynamic'; object-src 'none'; base-uri 'none'
```

Só roda script que traga o número sorteado **naquela** resposta. Um script injetado não sabe o número. O artigo de [CSP](/conceitos/content-security-policy) mostra como implantar sem quebrar o site, começando no modo que só avisa.

Dois erros anulam tudo: `'unsafe-inline'` em `script-src`, e número fixo, igual em todas as respostas.

## 4. Trusted Types, para o DOM

```http
Content-Security-Policy: require-trusted-types-for 'script'
```

Com isso, `innerHTML = texto` passa a dar **erro**, e só aceita valor aprovado por uma função sua. O navegador vira fiscal do código. Funciona em todos os navegadores principais desde fevereiro de 2026.

## A ordem do conserto

**Do achado ao fim**

```fluxo
Corrigir a saída daquela tela
Procurar o mesmo padrão nas outras
Limpar o que já está gravado no banco
Teste automático com o negrito
CSP em modo de aviso, depois valendo
```

O terceiro passo é o mais esquecido. O código novo escapa, e a tela antiga, o e-mail e o aplicativo ainda mostram o recado gravado em março.

- [ ] Nenhuma saída sem escape fora de uma lista revisada.
- [ ] Links conferem o esquema.
- [ ] Saneador de terceiros, atualizado, com um teste.
- [ ] Cookies de sessão com `HttpOnly`.
- [ ] Relatos de CSP chegando a alguém.

> [!nao] O que rodou
>
> O escape usou Jinja2 3.1. O saneador é uma peça de estudo. `setHTML()` e Trusted Types vêm da documentação.

> [!atencao] O teste que fica
>
> Cadastre uma aluna fictícia chamada `Ana <b>Teste</b>` na homologação e deixe lá para sempre. Toda tela nova que mostrar o nome dela em negrito acabou de se denunciar.

## Fontes

- [OWASP: prevenir XSS](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [MDN: Trusted Types](https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API)
- [Mozilla: `setHTML()` no Firefox 148](https://hacks.mozilla.org/2026/02/goodbye-innerhtml-hello-sethtml-stronger-xss-protection-in-firefox-148/)
