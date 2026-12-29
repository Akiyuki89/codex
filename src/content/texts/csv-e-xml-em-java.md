> [!definicao]
>
> **CSV** é uma tabela em texto: uma linha por registro, valores divididos por vírgula ou ponto e vírgula. **XML** guarda dados entre **etiquetas** que abrem e fecham, como `<nome>suco</nome>`.

> [!analogia] A lista de compras e as caixas
>
> O **CSV** é a lista de compras rabiscada: “suco, 5”. Rápida, e funciona até alguém escrever “queijo, presunto **e** pão”: são um item ou três? O **XML** é a mudança com tudo em caixas **dentro de caixas**, cada uma com etiqueta dos dois lados. Ninguém se confunde. Só que metade do caminhão é papelão.

```animacao
lista-e-caixas-java
```

## CSV: a armadilha do split

```java Split.java
void main() {
    String linha = "42;\"Pão; de queijo\";3";
    IO.println(Arrays.toString(linha.split(";")));
}
```

Rodando com `java Split.java`:

```text saída
[42, "Pão,  de queijo", 3]
```

Eram **três** campos, e saíram quatro. As aspas dizem que aquele `;` faz parte do nome, e o `split` não sabe disso. Um valor pode ter também aspas dentro e até **quebra de linha**.

Se o arquivo é **seu** e você garante que não há separador nos textos, `split` serve. Se vem de fora, use uma biblioteca, como a **Commons CSV** ou o módulo CSV do Jackson.

## Entender por dentro

Um leitor mínimo, para ver a ideia: ande letra por letra e lembre se está **dentro das aspas**.

```java Mini.java
List<String> campos(String linha) {
    var campos = new ArrayList<String>();
    var atual = new StringBuilder();
    boolean dentro = false;
    for (char c : linha.toCharArray()) {
        if (c == '"') dentro = !dentro;
        else if (c == ';' && !dentro) { campos.add(atual.toString()); atual.setLength(0); }
        else atual.append(c);
    }
    campos.add(atual.toString());
    return campos;
}

void main() {
    IO.println(campos("42;\"Pão; de queijo\";3"));
}
```

Rodando com `java Mini.java`:

```text saída
[42, Pão; de queijo, 3]
```

## XML

```java Xml.java
import javax.xml.parsers.*;
import org.w3c.dom.*;

void main() throws Exception {
    String xml = """
        <cardapio>
          <produto codigo="1"><nome>suco</nome><preco>5</preco></produto>
          <produto codigo="2"><nome>bolo</nome><preco>6</preco></produto>
        </cardapio>
        """;

    var fabrica = DocumentBuilderFactory.newInstance();
    fabrica.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);

    Document doc = fabrica.newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes()));
    NodeList produtos = doc.getElementsByTagName("produto");
    for (int i = 0; i < produtos.getLength(); i++) {
        var p = (Element) produtos.item(i);
        IO.println(p.getAttribute("codigo") + ": " + p.getElementsByTagName("nome").item(0).getTextContent());
    }
}
```

Rodando com `java Xml.java`:

```text saída
1: suco
2: bolo
```

Já vem com o Java. Este jeito, o **DOM**, carrega tudo na memória. Para arquivos enormes há o **StAX**, que anda etiqueta por etiqueta.

## A linha que não pode faltar

`disallow-doctype-decl` parece burocracia. Sem ela, um XML vindo de fora pode mandar o **seu** programa ler arquivos do servidor ou travar tudo. A falha chama-se **XXE** e é antiga e comum. Ao ler XML de terceiros, essa linha vai sempre.

| | CSV | XML | JSON |
| --- | --- | --- | --- |
| Bom para | Tabelas, planilhas | Nota fiscal, bancos, governo | APIs, aplicativos |
| Dados dentro de dados | Não | Sim | Sim |
| Confere o formato | Não | Sim, com XSD | Com JSON Schema |

Você encontrará XML no Brasil mais do que imagina: a **NF-e** é um.

- [ ] CSV de fora: biblioteca
- [ ] Perguntei separador e codificação
- [ ] DOCTYPE desligado no XML

> [!nao] Ler XML com expressão regular
>
> Funciona no exemplo e quebra quando alguém inverte a ordem dos atributos. Use o leitor que já vem no Java.

> [!atencao] CSV que vira fórmula
>
> Um campo que começa com `=` é **executado** quando o arquivo é aberto na planilha. Ao gerar CSV com texto dos usuários, ponha um apóstrofo na frente desses casos.
