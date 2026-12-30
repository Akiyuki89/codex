> [!definicao]
>
> **Interceptar** é pôr um [proxy](/conceitos/burp-suite-e-owasp-zap) entre o aplicativo e o servidor para ler a conversa. No **seu** aplicativo, isso responde duas perguntas: o que ele envia, e se ele perceberia um intruso no meio.

> [!analogia] O vidro espelhado do ensaio
>
> No estúdio de dança, há um espelho falso. Do outro lado, a professora assiste ao ensaio e anota. É combinado, todos sabem, e serve para melhorar. No dia da apresentação, o vidro vira parede. Se ainda desse para assistir pelo lado de lá, alguém teria esquecido de trocar.

```animacao
vidro-espelhado
```

## O que o Android faz sozinho

Desde o Android 7, um app **não confia** em certificados instalados pela pessoa. Ótimo para o público: um proxy qualquer não lê a conversa. No teste, a gente precisa abrir uma exceção, e só na versão de teste.

Existe um lugar certo para isso, a **configuração de segurança de rede**:

```xml rede.xml
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
    <debug-overrides>
        <trust-anchors>
            <certificates src="user" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>
```

O bloco `debug-overrides` só vale quando o app é **montado para teste**. Na versão da loja, é ignorado. Não há `if` no código, nem versão “especial” que alguém possa publicar por engano.

Um fiscal confere que a exceção não escapou do bloco:

```py fiscal.py
import sys
import xml.etree.ElementTree as ET

raiz = ET.parse(sys.argv[1]).getroot()
erros = []
for parte in raiz:
    if parte.tag == "debug-overrides":
        continue
    if parte.get("cleartextTrafficPermitted") == "true":
        erros.append(f"{parte.tag}: aceita conversa sem cifra")
    if any(c.get("src") == "user" for c in parte.iter("certificates")):
        erros.append(f"{parte.tag}: confia em certificado instalado pela pessoa")
print("\n".join(erros) or "ok para publicar")
sys.exit(bool(erros))
```

```text saída
== rede.xml
ok para publicar
== apressada.xml
base-config: aceita conversa sem cifra
base-config: confia em certificado instalado pela pessoa
```

O segundo arquivo é o conserto que se acha na internet às duas da manhã: funciona no teste e vai para a loja assim.

No iPhone, instala-se o certificado do proxy no aparelho de teste e ativa-se a confiança nos ajustes. As exceções ficam no `Info.plist`, e merecem o mesmo tipo de fiscal.

## O que olhar

Com a conversa à vista, use o app inteiro e anote:

- [ ] **Com quem** ele fala. Liste os domínios.
- [ ] O que vai para cada um. Nome de aluno em serviço de estatística?
- [ ] Token no endereço, em vez do cabeçalho.
- [ ] Campos que a tela não mostra, nos [dois sentidos](/conceitos/dados-demais-na-resposta).
- [ ] O que acontece antes de a pessoa aceitar os termos.

A lista de domínios costuma ser a surpresa:

```bash
awk '$1 !~ /escola\.example$/ { print $1, "recebe:", $3 }' conversa.txt
```

```text saída
medidas.terceiro.example recebe: aparelho,tela,nome
propaganda.outro.example recebe: aparelho,localizacao
erros.terceiro.example recebe: pilha,email
```

Três destinos fora da escola recebem dado pessoal, em um aplicativo usado por crianças. Nenhuma dessas chamadas foi escrita pelo time: vieram com bibliotecas. É assunto para a pessoa encarregada dos dados.

## E a versão publicada?

Agora o contrário. Com a versão **da loja** no aparelho de teste, o proxy deve ver apenas falhas. Se a conversa aparecer, o app aceita qualquer certificado. Procure no código por um `TrustManager` vazio ou um verificador de nome que devolve sempre `true`. São restos de um teste antigo, e anulam o HTTPS.

## Fixar o certificado?

*Pinning* é dizer ao app: aceite **só** estas chaves. Dificulta a interceptação, inclusive por uma autoridade enganada. O custo é sério: se a chave do servidor mudar sem aviso, **todos** os apps instalados param, e a correção depende de cada pessoa atualizar.

| Situação | Minha sugestão |
| --- | --- |
| app comum | não fixe; HTTPS bem configurado basta |
| banco, saúde sensível | fixe, com chave reserva e validade |
| ninguém sabe trocar o certificado com calma | **não** fixe |

O Android ganhou outra camada: exigir que o certificado conste nos [registros públicos](/conceitos/certificados-publicos-contam-segredos) de emissão. É opcional no Android 16 e vem ligada para apps preparados para o 17.

De novo, a regra: o *pinning* protege a **pessoa**. Não protege a API do dono do aparelho, que sempre pode mexer no app.

## Os limites

Só o seu aplicativo, com autorização, no seu aparelho e contra a **homologação**. Interceptar o de outra empresa costuma violar os termos e pode expor dados de terceiros. Este artigo não trata de contornar *pinning*: na sua versão de teste, basta não ligá-lo.

> [!nao] Arquivos, sem aparelho
>
> O fiscal leu dois arquivos de configuração. A lista de domínios é inventada. Nenhum celular ou proxy foi usado.

> [!atencao] Primeiro o domínio
>
> Antes de ler qualquer conteúdo, conte os domínios. O número que o time chuta e o número real raramente batem.

## Fontes

- [Android: configuração de segurança de rede](https://developer.android.com/privacy-and-security/security-config)
- [Apple: segurança de transporte](https://developer.apple.com/documentation/security/preventing-insecure-network-connections)
