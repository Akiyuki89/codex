> [!definicao]
>
> Um **APK** é o arquivo de instalação do Android: um **ZIP** com o código compilado, as imagens, as configurações e a assinatura. Publicou, e qualquer pessoa pode abrir e ler.

> [!analogia] A lancheira de tampa transparente
>
> O bilhete dizia *não conte para a mamãe*, e foi colocado com carinho na lancheira. De tampa transparente. A professora leu, o motorista leu, o irmão leu. Ninguém forçou nada. Quem escreveu é que achou que tampa era segredo.

```animacao
lancheira-transparente
```

## Por dentro

| Item | O que é |
| --- | --- |
| `AndroidManifest.xml` | permissões, telas e portas de entrada |
| `classes.dex` | o código, em formato do Android |
| `res/` e `resources.arsc` | textos, imagens, configurações |
| `assets/` | arquivos soltos que o time colocou |
| `lib/` | código nativo |
| assinatura | prova de quem publicou |

No iPhone, o `IPA` é parecido. A cópia baixada da loja vem cifrada, o que atrasa e não impede.

## Examinar o seu

Um pacote inventado, com a mesma arrumação, e um programa que o lê como qualquer curioso leria:

```py examina.py
import re
import sys
import zipfile

BUSCA = {"chave da casa": rb"escola_prod_\w{16,}", "campo de senha": rb'"[^"]*senha[^"]*"\s*:\s*"[^"]+"',
         "endereço interno": rb"https?://(?:10|192\.168)\.[\d.]+(?::\d+)?[\w/]*", "sem cifra": rb"http://[\w.:/-]+"}
MANIFESTO = {"debuggable=\"true\"": "modo de teste ligado", "usesCleartextTraffic=\"true\"": "aceita conversa sem cifra",
             "allowBackup=\"true\"": "dados entram no backup"}
achados = 0
with zipfile.ZipFile(sys.argv[1]) as z:
    for item in z.namelist():
        dados = z.read(item)
        for nome, padrao in BUSCA.items():
            for t in set(re.findall(padrao, dados)):
                achados += 1
                print(f"{item:<22}{nome:<18}{t.decode()[:18]}...")
    m = z.read("AndroidManifest.xml").decode()
    for marca, texto in MANIFESTO.items():
        if marca in m:
            achados += 1
            print(f"{'manifesto':<22}{texto}")
    abertas = re.findall(r'name="([^"]+)"[^>]*exported="true"', m)
    print(f"{'manifesto':<22}telas que outros apps abrem: {abertas}")
sys.exit(1 if achados else 0)
```

O resultado:

```text saída
classes.dex           chave da casa     escola_prod_EXEMPL...
classes.dex           endereço interno  http://10.20.0.15:...
classes.dex           sem cifra         http://10.20.0.15:...
assets/config.json    campo de senha    "senha_painel":"tr...
manifesto             modo de teste ligado
manifesto             aceita conversa sem cifra
manifesto             dados entram no backup
manifesto             telas que outros apps abrem: ['.Inicio', '.PainelInterno']
```

Levou um segundo. O programa termina com erro quando acha algo, e por isso cabe na **esteira**, depois de montar o pacote e antes de publicar.

Em um APK de verdade, o manifesto está em formato binário. Ferramentas como `aapt2`, apktool e jadx traduzem. O [gitleaks](/conceitos/gitleaks) e o MobSF fazem uma busca bem mais completa.

## Ler os achados

- **Chave de produção no código**. Já é pública. Desative **hoje**, mova o uso para o servidor e leia o artigo de [chaves](/conceitos/chaves-de-api-criar-guardar-e-trocar).
- **Painel interno exportado**. Outro aplicativo no mesmo aparelho pode abrir aquela tela direto, pulando a entrada. Tire o `exported`, ou melhor, tire a tela.
- **`debuggable`**. Só em versão de teste. O sistema de montagem cuida disso, se ninguém forçar à mão.
- **Endereço interno**. Conta como é a rede da escola.
- **Leia-me**. Ninguém procurou por ele. Abra a pasta `assets/` e olhe com os próprios olhos.

E a chave do mapa? É do tipo que **identifica**. Pode ficar, desde que esteja presa ao nome e à assinatura do seu app, com cota.

## “Mas a gente embaralha o código”

O R8 encurta nomes de classes e remove o que não se usa. É bom, deixa o app menor e dificulta a leitura. **Textos continuam lá.** Endereços, chaves e mensagens não são embaralhados.

Partir a chave em quatro pedaços, ou guardá-la em código nativo, só atrasa. Se o programa consegue montá-la, quem observa o programa também consegue.

A pergunta que resolve: *o aplicativo precisa mesmo deste segredo?* Quase nunca. Ele precisa que o **servidor** faça algo por ele.

## O que não dá para tirar

Rotas da API, regras da tela, nomes de campos. Suponha que todos leem, e proteja o servidor com isso em mente.

- [ ] Exame automático a cada versão, que reprova.
- [ ] Zero chaves com poder no pacote.
- [ ] Só a tela inicial e os *links* pensados ficam exportados.
- [ ] `assets/` conferida por uma pessoa.
- [ ] Bibliotecas listadas, com versão.
- [ ] Cópia de cada versão publicada, para comparar.

## Até onde ir

Examine **os seus** aplicativos, ou os que alguém autorizou por escrito. Abrir um arquivo é simples. Usar uma chave encontrada em programa alheio é acesso indevido. Para treinar, há [aplicativos feitos para isso](https://mas.owasp.org/MASTG/apps/).

> [!nao] APK de mentira
>
> O arquivo tem a arrumação de um APK e conteúdo inventado, com o manifesto em texto. apktool, jadx e MobSF não rodaram aqui.

> [!atencao] Abra o da semana passada
>
> Copie o APK que está na loja, mude o final para `.zip` e abra. Dez minutos olhando pastas ensinam mais ao time que uma palestra.

## Fontes

- [Android: manifesto](https://developer.android.com/guide/topics/manifest/manifest-intro)
- [OWASP MASTG](https://mas.owasp.org/MASTG/)
