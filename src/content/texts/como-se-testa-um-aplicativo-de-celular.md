> [!definicao]
>
> **Testar um aplicativo** é examinar quatro partes: o **pacote** instalado, o que ele **guarda** no aparelho, o que ele **fala** pela rede e o **servidor** do outro lado. O guia da área é o **MASTG**, da OWASP.

> [!analogia] A boneca que vai para a casa do cliente
>
> A fábrica testa a boneca antes de vender. Só que o teste mais importante imagina a boneca **longe** dali: na casa de um menino curioso, com uma chave de fenda e uma tarde livre. Ele vai abrir. O que houver dentro, ele vai achar.

```animacao
boneca-e-chave-de-fenda
```

## A diferença que manda em todas

Em um site, o código importante fica no seu servidor. O aplicativo está no aparelho de **outra pessoa**, que pode abri-lo, mudá-lo e rodar uma versão alterada. Consequência:

> Nada que o aplicativo decide sozinho vale como segurança.

“O botão só aparece para professores” é usabilidade. Quem decide é o servidor.

## As quatro partes

| Parte | Pergunta | Artigo |
| --- | --- | --- |
| pacote | há segredos ou componentes abertos? | [o que se acha dentro de um APK](/conceitos/o-que-se-acha-dentro-de-um-apk) |
| aparelho | o que fica gravado, e protegido como? | [guardar dados](/conceitos/guardar-dados-no-aparelho-com-seguranca) |
| rede | a conversa é cifrada e conferida? | [interceptar o tráfego](/conceitos/interceptar-o-trafego-do-seu-proprio-aplicativo) |
| servidor | a API confere tudo de novo? | [BOLA](/conceitos/bola-o-objeto-que-nao-e-seu) |

A última costuma render os achados mais graves, e não exige nem um celular.

## Preparar

- [ ] **Autorização** por escrito, com nome do aplicativo, versão e servidores.
- [ ] Uma **versão de teste**, apontada para a homologação, em que o tráfego possa ser observado.
- [ ] Um aparelho só para isso, ou o emulador. Nunca o seu celular do dia a dia.
- [ ] Duas contas de cada papel, com dados falsos.
- [ ] O código-fonte, se possível. O teste rende o dobro.

A segunda poupa dias. Sem ela, gasta-se a semana contornando proteções que o próprio time colocou.

## Dois jeitos de olhar

**Estático**: lê sem rodar. Permissões, configurações, bibliotecas, textos.

**Dinâmico**: usa o aplicativo e observa. Arquivos criados, registros do sistema, tráfego, telas.

**Uma ordem que funciona**

```fluxo
Usar o app como pessoa, com o proxy ligado
Montar o mapa da API
Testar permissões na API
Ler o pacote
Conferir o que ficou no aparelho
Voltar à rede com o que aprendeu
```

## O que procurar, pela lista

O **OWASP Mobile Top 10** de 2024 começa por uso errado de credenciais, cadeia de suprimentos e autenticação. Depois vêm validação de entradas, comunicação, privacidade, proteção do binário, configuração, armazenamento e criptografia.

Para um app de escola, eu ordenaria assim:

1. autorização na API;
2. dados de crianças guardados no aparelho e enviados a terceiros;
3. segredos no pacote;
4. telas e *links* que outros aplicativos conseguem abrir;
5. tela de notificação mostrando a nota na tela bloqueada.

## Permissões, em uma olhada

Um programa compara o que o app **pede** com o que ele **precisa**:

```py permissoes.py
PRECISA = {"INTERNET": "falar com a escola", "POST_NOTIFICATIONS": "avisos", "CAMERA": "foto do bilhete"}
PEDE = ["INTERNET", "POST_NOTIFICATIONS", "CAMERA", "READ_CONTACTS", "ACCESS_FINE_LOCATION"]
for p in PEDE:
    print(f"{p:<22} {PRECISA.get(p, 'SEM MOTIVO: de onde veio?')}")
```

O resultado:

```text saída
INTERNET               falar com a escola
POST_NOTIFICATIONS     avisos
CAMERA                 foto do bilhete
READ_CONTACTS          SEM MOTIVO: de onde veio?
ACCESS_FINE_LOCATION   SEM MOTIVO: de onde veio?
```

Muitas permissões sem motivo chegam **com uma biblioteca** de propaganda ou estatística. Quem instalou talvez nem saiba.

## O que o servidor deve supor

Imagine que o aplicativo do outro lado foi **trocado**. A API ainda se defende? Essa pergunta organiza o teste inteiro. As lojas oferecem formas de atestar que o app é o original (Play Integrity, no Android, e App Attest, na Apple). Ajudam a reduzir abuso, e não substituem a autorização.

## Praticar

Use aplicativos feitos para isso, como os exercícios do próprio [MASTG](https://mas.owasp.org/MASTG/apps/), e trilhas do TryHackMe e do Hack The Box. Aplicativos de outras empresas, baixados da loja, **não** são alvo de treino.

> [!nao] Roteiro
>
> Nenhum aplicativo real foi testado. A lista de permissões é inventada. O MASTG chegou à versão 2 em 2026.

> [!atencao] Comece sem celular
>
> Com o mapa da API e duas contas, dá para achar os problemas mais sérios em uma tarde, do computador. O aparelho entra no segundo dia.

## Fontes

- [OWASP MASTG](https://mas.owasp.org/MASTG/)
- [OWASP Mobile Top 10 de 2024](https://owasp.org/www-project-mobile-top-10/2023-risks/)
