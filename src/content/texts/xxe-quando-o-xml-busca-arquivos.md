> [!definicao]
>
> No **XXE** (*XML External Entity*), um documento XML declara uma **entidade externa**: uma abreviação cujo conteúdo está em outro lugar. Se o leitor aceita, o **servidor** busca aquele lugar por conta de quem mandou o documento.

> [!analogia] O estagiário e o rodapé
>
> O estagiário digita cartas. Em uma delas, o rodapé diz: *onde estiver “anexo”, copie o que está na gaveta da diretora*. Ele levanta, abre a gaveta, copia e devolve a carta pronta. Fez exatamente o que o papel mandava. O papel é que não devia poder mandar.

```animacao
estagiario-e-o-rodape
```

## A abreviação, sem maldade

O começo de um XML pode trazer um `DOCTYPE`, com definições. Uma entidade **interna** é só uma troca de texto:

```xml recado.xml
<!DOCTYPE recado [
  <!ENTITY escola "Escola Exemplo">
]>
<recado>Bem-vindo à &escola;</recado>
```

Um leitor comum e um leitor cuidadoso:

```py le.py
import xml.etree.ElementTree as ET

import defusedxml.ElementTree as DET
from defusedxml import DefusedXmlException

texto = open("recado.xml", encoding="utf-8").read()
print("comum:    ", ET.fromstring(texto).text)
for nome, extra in (("cuidadoso", {}), ("rigoroso ", {"forbid_dtd": True})):
    try:
        print(f"{nome}:", DET.fromstring(texto, **extra).text)
    except DefusedXmlException as e:
        print(f"{nome}: recusado, {type(e).__name__}")
print("sem doctype:", DET.fromstring("<recado>Olá</recado>", forbid_dtd=True).text)
```

O resultado:

```text saída
comum:     Bem-vindo à Escola Exemplo
cuidadoso: recusado, EntitiesForbidden
rigoroso : recusado, DTDForbidden
sem doctype: Olá
```

A entidade **externa** troca o texto fixo por um endereço, de arquivo ou de rede. O leitor comum do Python não busca endereços externos. Outros leitores, em outras linguagens e versões, buscavam por padrão durante anos.

## O que pode dar errado

| Consequência | Como |
| --- | --- |
| arquivo do servidor na resposta | a entidade aponta para um caminho local |
| pedido à rede interna | aponta para um endereço: vira [SSRF](/conceitos/ssrf-o-servidor-que-busca-demais) |
| servidor travado | entidades que se multiplicam, uma dentro da outra |

O terceiro caso nem precisa de entidade **externa**. Um arquivo de menos de mil letras pode se expandir para gigabytes. Por isso o conserto é mais amplo do que “não busque fora”.

## O conserto: recuse o DOCTYPE

Quase nenhum sistema precisa dele. Desligue por inteiro:

| Onde | Como |
| --- | --- |
| Python | biblioteca `defusedxml`, com `forbid_dtd=True` |
| Java | `disallow-doctype-decl` ligado na fábrica |
| .NET | `DtdProcessing.Prohibit`, padrão no `XmlReader` moderno |
| PHP | não use `LIBXML_NOENT` nem `LIBXML_DTDLOAD` |
| libxml2 em geral | sem `NOENT`, sem carregar DTD, sem rede |

Em Java, a linha que mais protege:

```java
var f = DocumentBuilderFactory.newInstance();
f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
```

O nome `NOENT` engana. Parece “sem entidades” e significa **substitua as entidades**. Procure por ele no código.

Depois do conserto, um **teste**: o `recado.xml` do começo, inofensivo, precisa ser **recusado**.

## O XML que ninguém vê

- **DOCX, XLSX, ODT**: um ZIP cheio de XML. Quem lê planilhas enviadas lê XML.
- **SVG**: imagem que é XML. A miniatura da foto de perfil passa por um leitor.
- **SAML**: a [entrada única](/conceitos/erros-comuns-em-oauth-e-saml) chega em XML, **antes** do login.
- **RSS**, nota fiscal eletrônica, SOAP, arquivos de rota de GPS.
- A API que recebe JSON e **também** aceita XML, se alguém trocar o tipo do conteúdo. Muitos frameworks fazem isso sozinhos.

O último surpreende. Desligue os formatos que você não oferece.

## Perceber

- `<!DOCTYPE` ou `<!ENTITY` no corpo de um pedido. Em uma API comum, a quantidade esperada é **zero**.
- O serviço que lê documentos abrindo conexão para fora.
- Tipo de conteúdo XML em rota que só recebe JSON.
- Memória do serviço subindo de uma vez com um arquivo pequeno.

```bash
awk '$2 == "/api/matricula" && $3 != "application/json"' corpos.log
```

```text saída
09:13 /api/matricula application/xml 198 doctype
```

A linha não prova ataque. Mostra alguém testando o que a rota aceita.

- [ ] DOCTYPE recusado em **todos** os leitores do projeto.
- [ ] Serviço de documentos sem saída para a rede.
- [ ] Formatos não usados desligados.
- [ ] Limite de tamanho, antes e depois de expandir.

Os laboratórios de [XXE](https://portswigger.net/web-security/xxe) da Web Security Academy mostram o lado ofensivo em alvos deles.

> [!nao] Só entidade interna
>
> O exemplo troca uma palavra por outra. Nenhum arquivo do sistema e nenhum endereço foram usados.

> [!atencao] Uma busca de cinco minutos
>
> Procure `DocumentBuilderFactory`, `SAXParser`, `etree.parse`, `simplexml_load` e `NOENT`. Cada resultado é um leitor para conferir. A lista costuma ser curta.

## Fontes

- [OWASP: prevenir XXE](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html)
- [Python: riscos do XML](https://docs.python.org/3/library/xml.html)
