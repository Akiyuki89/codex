> [!definicao]
>
> **Metadados** são dados sobre os dados: quem criou, quando, com qual programa, por onde passou. Navegadores, e-mails e documentos estão cheios deles, porque precisam disso para funcionar.

> [!analogia] Os bolsos do casaco
>
> O casaco foi esquecido no banco. No bolso, um bilhete de cinema das 19h, um recibo da padaria, um papel de bala de menta. Ninguém escreveu “fui ao cinema e comprei pão”. Os bolsos contam. E é bom lembrar: o casaco pode ter sido **emprestado**.

```animacao
bolsos-do-casaco
```

## O navegador

Chrome, Edge e parecidos guardam o histórico em um arquivo chamado `History`, que é um banco **SQLite**. O Firefox usa `places.sqlite`. Copie o arquivo e trabalhe na cópia.

O horário vem como um número enorme:

```bash
sqlite3 -readonly History "SELECT visit_time FROM visits LIMIT 1"
```

```text saída
13442324592000000
```

O Chrome conta **microssegundos desde 1601**. Para virar data, divide-se por um milhão e tiram-se os segundos entre 1601 e 1970:

```bash
sqlite3 -readonly -separator '  ' History "
  SELECT strftime('%d/%m %H:%M', visit_time/1000000 - 11644473600, 'unixepoch', '-3 hours'), title
  FROM visits JOIN urls ON urls.id = visits.url ORDER BY visit_time"
```

```text saída
21/12 08:03  Correio
21/12 08:40  leitor de pdf gratis - Busca
21/12 08:41  Baixe agora
21/12 09:15  Notas
```

E a tabela de downloads:

```text saída
 quando = 21/12 08:42:05
arquivo = C:\Users\lia\Downloads\leitor-setup.exe
 pagina = https://leitor-pdf.example/baixar
  bytes = 4812800
```

Em cinco linhas: a pessoa buscou um leitor grátis e, dois minutos depois, baixou um instalador de um site desconhecido.

| Programa | Conta desde |
| --- | --- |
| Unix, Linux | 1970, em segundos |
| Chrome, Edge | 1601, em microssegundos |
| Firefox | 1970, em microssegundos |
| Safari, iPhone | 2001, em segundos |

Errou a conta, errou a história por décadas.

## O e-mail

Todo e-mail leva um **cabeçalho**. Cada servidor por onde ele passa põe um carimbo `Received` **em cima** dos anteriores. Então, lê-se de baixo para cima:

```py caminho.py
import email
import re
from email import policy

m = email.message_from_file(open("mensagem.eml", encoding="utf-8"), policy=policy.default)
print("diz ser de:", m["From"])
for n, r in enumerate(reversed(m.get_all("Received")), 1):
    de = re.search(r"from (\S+) \(.*?\[([\d.]+)\]\)", r)
    por, hora = re.search(r"by (\S+)", r)[1], r.split(";")[-1].strip()
    print(f"{n}. {de[1]} [{de[2]}] entregou a {por} em {hora}")
print("conferência:", " ".join(re.findall(r"(?:spf|dkim|dmarc)=\w+", m["Authentication-Results"])))
```

O resultado:

```text saída
diz ser de: Direção <direcao@escola.example>
1. pc-diretoria [203.0.113.9] entregou a relay.example.net em Mon, 21 Dec 2026 11:03:41 +0000
2. relay.example.net [198.51.100.30] entregou a mx.escola.example em Mon, 21 Dec 2026 08:03:44 -0300
conferência: spf=fail dkim=none dmarc=fail
```

O nome `pc-diretoria` foi escrito por **quem enviou**. Vale zero. O único carimbo confiável é o do **seu** servidor, `mx.escola.example`: ele viu a mensagem chegar de `198.51.100.30`, que não tem autorização para falar pela escola. Entenda as três siglas em [SPF, DKIM e DMARC](/conceitos/spf-dkim-e-dmarc).

Guarde sempre o **original** (`.eml`). Uma captura de tela perde tudo isso.

## O documento

Um `.docx` é um ZIP com textos dentro. Dois deles guardam a ficha do documento. O `exiftool` lê este e centenas de outros formatos:

```bash
exiftool -Creator -LastModifiedBy -RevisionNumber -CreateDate -ModifyDate contrato.docx
```

```text saída
Creator                         : Papelaria Modelo
Last Modified By                : Beto
Revision Number                 : 14
Create Date                     : 2026:11:30 14:02:00Z
Modify Date                     : 2026:12:01 18:40:00Z
```

O texto diz “Contrato de **2024**”. A ficha diz que nasceu em novembro de **2026**. Pode haver uma boa razão, como um modelo refeito. É uma pergunta a fazer.

Em fotos, a ficha pode trazer o modelo do aparelho e até o **lugar**, por GPS. Aplicativos de mensagem costumam apagar isso no envio.

## Quem estava no teclado?

Tudo isso fala da **conta** e do **aparelho**. Dizer “a Lia pesquisou” é um passo além. Escreva “no perfil da Lia, houve uma busca”. Para ligar à pessoa, é preciso outra fonte.

- [ ] Cópia do arquivo, com o navegador fechado
- [ ] Fuso e ponto de partida do relógio anotados
- [ ] E-mail original, com cabeçalho completo
- [ ] Metadados comparados com outra fonte

> [!nao] Só o necessário
>
> O histórico de alguém tem saúde, dívidas, namoro. Extraia o período e o assunto autorizados, e nada mais. Curiosidade aqui é infração.

> [!atencao] Limpe os seus
>
> Antes de publicar um documento, use o Inspetor de Documento do Word ou `exiftool -all= foto.jpg`. A ficha que ajuda o perito também ajuda o curioso.
